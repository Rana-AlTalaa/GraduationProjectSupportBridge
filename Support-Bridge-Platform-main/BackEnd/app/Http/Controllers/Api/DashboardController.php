<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AidAssignment;
use App\Models\AidFeedback;
use App\Models\AidDistribution;
use App\Models\AidProject;
use App\Models\Beneficiary;
use App\Models\Document;
use App\Models\Institution;
use App\Models\Notification;
use App\Models\PlatformSetting;
use App\Models\Representative;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DashboardController extends Controller
{
    public function beneficiary(Request $request)
    {
        $beneficiary = Beneficiary::with([
            'user',
            'household',
            'qrCode',
            'assignments.project.institution',
            'assignments.project.representative.user',
            'distributions.project.institution',
            'distributions.project.representative.user',
            'appointments.project.institution',
            'appointments.project.representative.user',
        ])->where('user_id', $request->user()->id)->firstOrFail();

        $latestAssignment = $beneficiary->assignments->sortByDesc('created_at')->first();
        $appointment = $beneficiary->appointments
            ->where('status', 'scheduled')
            ->where('scheduled_at', '>=', now())
            ->sortBy('scheduled_at')
            ->first();
        $aidItems = $this->beneficiaryAidItems($beneficiary);
        $receivedAidCount = $aidItems->where('is_verified', true)->count();
        $pendingAidCount = $aidItems->where('is_verified', false)->count();
        $delegateProject = $appointment?->project
            ?? $latestAssignment?->project
            ?? $beneficiary->assignments
                ->sortByDesc('created_at')
                ->pluck('project')
                ->filter()
                ->first(fn ($project): bool => $project->representative !== null)
            ?? $beneficiary->distributions
                ->sortByDesc('delivered_at')
                ->pluck('project')
                ->filter()
                ->first(fn ($project): bool => $project->representative !== null);
        $delegate = $delegateProject?->representative;
        $upcomingProject = $appointment?->project ?? $delegateProject;
        $upcomingLocation = $appointment?->location
            ?: $upcomingProject?->target_region
            ?: $beneficiary->geographic_location
            ?: $beneficiary->address;

        return response()->json([
            'full_name' => $beneficiary->full_name,
            'account_status' => [
                'status' => $this->statusLabel($beneficiary->status),
                'raw_status' => $beneficiary->status,
                'qr_token' => $beneficiary->qrCode?->token,
                'qr_active' => $beneficiary->qrCode?->active ?? false,
            ],
            'latest_request' => [
                'type' => $latestAssignment?->project?->type
                    ? $this->aidTypeLabel($latestAssignment->project->type)
                    : 'لا يوجد',
                'date' => optional($latestAssignment?->created_at)->toDateString(),
            ],
            'upcoming_appointment' => [
                'is_scheduled' => $appointment !== null,
                'in_next_list' => $appointment !== null,
                'date' => optional($appointment?->scheduled_at)->toDateString(),
                'time' => optional($appointment?->scheduled_at)->format('h:i A'),
                'location' => $upcomingLocation,
                'project_name' => $upcomingProject?->name,
                'delegate_name' => $upcomingProject?->representative?->user?->name,
                'institution_name' => $upcomingProject?->institution?->name,
            ],
            'delegate' => [
                'id' => $delegate?->id,
                'name' => $delegate?->user?->name,
                'phone' => $delegate?->user?->phone,
                'email' => $delegate?->user?->email,
                'region' => $delegate?->region,
                'avatar_url' => $delegate?->user?->avatar_url,
                'institution_name' => $delegateProject?->institution?->name,
            ],
            'delivery_summary' => [
                'received_count' => $receivedAidCount,
                'pending_count' => $pendingAidCount,
            ],
            'family_summary' => $this->familySummaryPayload($beneficiary),
            'aid_history' => $aidItems->take(5)->map(
                fn (array $item): array => [
                    'id' => $item['id'],
                    'date' => $item['date'],
                    'type' => $item['type'],
                    'raw_type' => $item['raw_type'],
                    'delivery_status' => $item['delivery_status'],
                    'delivery_label' => $item['delivery_label'],
                    'project_name' => $item['title'],
                    'status' => $item['status'],
                ]
            ),
            'latest_news' => $this->latestNewsFor($beneficiary, $request->user()->id),
            'notifications' => $this->notificationsFor($request->user()->id)->take(5)->values(),
            'family_members' => $this->buildFamilyMembers($beneficiary),
        ]);
    }

    public function beneficiaryProfile(Request $request)
    {
        $beneficiary = Beneficiary::with('user', 'household')->where('user_id', $request->user()->id)->firstOrFail();

        return response()->json([
            'profile' => $this->beneficiaryProfilePayload($beneficiary),
            'family_summary' => $this->familySummaryPayload($beneficiary),
            'family_members' => $this->buildFamilyMembers($beneficiary),
        ]);
    }

    public function updateBeneficiaryProfile(Request $request)
    {
        $beneficiary = Beneficiary::where('user_id', $request->user()->id)->firstOrFail();

        $validated = $request->validate([
            'full_name' => ['sometimes', 'string', 'max:255'],
            'phone' => ['sometimes', 'string', 'max:30'],
            'email' => ['sometimes', 'email', 'max:255'],
            'address' => ['sometimes', 'string', 'max:1000'],
        ]);

        $beneficiary->fill(collect($validated)->only(['full_name', 'phone', 'address'])->all())->save();

        if (isset($validated['email'])) {
            $request->user()->update(['email' => $validated['email']]);
        }

        return response()->json([
            'profile' => $this->beneficiaryProfilePayload($beneficiary->fresh('user', 'household')),
            'family_summary' => $this->familySummaryPayload($beneficiary->fresh('user', 'household')),
            'family_members' => $this->buildFamilyMembers($beneficiary),
        ]);
    }

    public function familyMembers(Request $request)
    {
        $beneficiary = Beneficiary::where('user_id', $request->user()->id)->firstOrFail();
        $members = $this->buildFamilyMembers($beneficiary);

        return response()->json([
            'profile' => [
                'full_name' => $beneficiary->full_name,
                'is_verified' => $beneficiary->status === 'platform_verified',
            ],
            'statistics' => [
                'total_members' => $members->count(),
                'special_cases' => $members->where('has_special_case', true)->count(),
            ],
            'members' => $members,
        ]);
    }

    public function aidHistory(Request $request)
    {
        $beneficiary = Beneficiary::with([
            'assignments.project.institution',
            'assignments.project.representative.user',
            'distributions.project.institution',
            'distributions.project.representative.user',
        ])->where('user_id', $request->user()->id)->firstOrFail();

        $aidItems = $this->beneficiaryAidItems($beneficiary);
        $distributions = $beneficiary->distributions->sortByDesc('delivered_at')->values();
        $total = max($aidItems->count(), 1);
        $grouped = $aidItems->groupBy(fn (array $item): string => $this->categoryKey($item['raw_type']));

        return response()->json([
            'stats' => [
                'total_aids' => $aidItems->count(),
                'categories_stats' => [
                    'food' => round(($grouped->get('food', collect())->count() / $total) * 100),
                    'health' => round(($grouped->get('health', collect())->count() / $total) * 100),
                    'education' => round(($grouped->get('education', collect())->count() / $total) * 100),
                    'housing' => round(($grouped->get('housing', collect())->count() / $total) * 100),
                ],
                'last_delivery' => $distributions->first() ? [
                    'date' => $distributions->first()->delivered_at?->format('d-m-Y'),
                    'time' => $distributions->first()->delivered_at?->format('h:i A'),
                    'location' => $distributions->first()->project?->target_region,
                ] : null,
            ],
            'campaigns' => $aidItems,
        ]);
    }

    public function aidHistoryDetails(Request $request, string $itemId)
    {
        $beneficiary = Beneficiary::with([
            'assignments.project.institution',
            'assignments.project.representative.user',
            'distributions.project.institution',
            'distributions.project.representative.user',
            'aidFeedback',
        ])->where('user_id', $request->user()->id)->firstOrFail();

        return response()->json(
            $this->beneficiaryAidItemById($beneficiary, $itemId)
        );
    }

    public function submitAidFeedback(Request $request, string $itemId)
    {
        $beneficiary = Beneficiary::with([
            'assignments.project.institution',
            'assignments.project.representative.user',
            'distributions.project.institution',
            'distributions.project.representative.user',
            'aidFeedback',
        ])->where('user_id', $request->user()->id)->firstOrFail();

        $validated = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'features' => ['nullable', 'array'],
            'features.*' => ['string', 'max:100'],
            'comment' => ['nullable', 'string', 'max:2000'],
        ]);

        $item = $this->beneficiaryAidItemById($beneficiary, $itemId);

        if (! ($item['feedback_allowed'] ?? false)) {
            return response()->json([
                'message' => 'يمكن إرسال التقييم بعد استلام المساعدة فقط.',
            ], 422);
        }

        $feedback = AidFeedback::updateOrCreate(
            [
                'aid_project_id' => $item['aid_project_id'],
                'beneficiary_id' => $beneficiary->id,
            ],
            [
                'representative_id' => $item['delegate']['id'] ?? null,
                'institution_id' => $item['institution_id'] ?? null,
                'aid_distribution_id' => $item['distribution_id'] ?? null,
                'rating' => $validated['rating'],
                'features' => $validated['features'] ?? [],
                'comment' => $validated['comment'] ?? null,
            ]
        );

        return response()->json([
            'message' => 'تم إرسال التقييم بنجاح.',
            'feedback' => $this->aidFeedbackPayload($feedback->fresh()),
        ]);
    }

    public function representativeDashboard(Request $request)
    {
        $representative = Representative::with('user', 'institution')->where('user_id', $request->user()->id)->firstOrFail();
        $projects = AidProject::with('assignments.beneficiary', 'distributions', 'institution')
            ->where('representative_id', $representative->id)
            ->get();
        $beneficiaries = $projects->flatMap->assignments->pluck('beneficiary')->filter()->unique('id')->values();
        $distributionsByBeneficiary = $projects
            ->flatMap->distributions
            ->filter(fn (AidDistribution $distribution): bool => $distribution->status === 'confirmed' && $distribution->beneficiary_id !== null)
            ->sortByDesc('delivered_at')
            ->unique('beneficiary_id')
            ->keyBy('beneficiary_id');
        $completedAid = AidDistribution::where('representative_id', $representative->id)->count();
        $totalAssignments = max($projects->sum(fn (AidProject $project): int => $project->assignments->count()), 1);

        return response()->json([
            'representative' => [
                'name' => $representative->user->name,
                'region' => $representative->region,
                'institution' => $representative->institution?->name,
                'map' => $this->mapForRegion($representative->region),
            ],
            'stats' => [
                'totalBeneficiaries' => $beneficiaries->count(),
                'monthlyGrowth' => 0,
                'completedAid' => $completedAid,
                'completedPercentage' => round(($completedAid / $totalAssignments) * 100),
                'pendingAid' => max($totalAssignments - $completedAid, 0),
            ],
            'beneficiaries' => $beneficiaries->map(function (Beneficiary $beneficiary) use ($projects, $distributionsByBeneficiary): array {
                /** @var AidDistribution|null $distribution */
                $distribution = $distributionsByBeneficiary->get($beneficiary->id);

                return [
                    'id' => $beneficiary->id,
                    'name' => $beneficiary->full_name,
                    'idNumber' => $beneficiary->national_id,
                    'familyCount' => $beneficiary->family_size,
                    'area' => $beneficiary->geographic_location,
                    'received' => $distribution !== null,
                    'delivery_status' => $distribution ? 'received' : 'not_received',
                    'deliveredAt' => $distribution?->delivered_at?->toIso8601String(),
                    'projects' => $projects
                        ->filter(fn (AidProject $project): bool => $project->assignments->contains('beneficiary_id', $beneficiary->id))
                        ->map(function (AidProject $project) use ($beneficiary): array {
                            $projectDistribution = $project->distributions
                                ->first(fn (AidDistribution $item): bool =>
                                    $item->beneficiary_id === $beneficiary->id && $item->status === 'confirmed'
                                );

                            return [
                                'id' => $project->id,
                                'name' => $project->name,
                                'code' => $project->code,
                                'status' => $project->status,
                                'received' => $projectDistribution !== null,
                                'deliveredAt' => $projectDistribution?->delivered_at?->toIso8601String(),
                                'label' => trim(($project->institution?->name ? $project->institution->name.' - ' : '').$project->code),
                            ];
                        })
                        ->values(),
                ];
            }),
            'assistance' => $projects->map(fn (AidProject $project): array => [
                'id' => $project->id,
                'provider' => $project->institution?->name,
                'code' => $project->code,
                'date' => optional($project->ends_at)->format('d/m/Y'),
                'status' => $project->status === 'active' ? 'جاري' : 'تم',
                'statusColor' => $project->status === 'active' ? 'text-orange-500' : 'text-green-600',
            ]),
        ]);
    }

    public function representativeProfile(Request $request)
    {
        $representative = Representative::with('user', 'institution')->where('user_id', $request->user()->id)->firstOrFail();

        return response()->json([
            'fullName' => $representative->user->name,
            'nationalId' => 'غير متوفر',
            'birthDate' => 'غير متوفر',
            'phone' => $representative->user->phone,
            'email' => $representative->user->email,
            'avatarUrl' => $representative->user->avatar_url,
            'institution' => [
                'name' => $representative->institution?->name,
            ],
        ]);
    }

    public function representativeInstitution(Request $request)
    {
        $representative = Representative::with('user', 'institution.projects', 'institution.documents')->where('user_id', $request->user()->id)->firstOrFail();
        $institution = $representative->institution;
        $projects = $institution->projects()->where('representative_id', $representative->id)->withCount(['assignments', 'distributions'])->get();

        return response()->json([
            'delegateName' => $representative->user->name,
            'approved' => $representative->status === 'available',
            'institution' => [
                'name' => $institution->name,
                'status' => $this->statusLabel($institution->status),
                'location' => $institution->address,
                'approvedAt' => optional($institution->approved_at)->toDateString(),
                'logo' => $this->institutionLogoUrl($request, $institution),
                'contacts' => [
                    ['id' => 1, 'title' => 'البريد الإلكتروني', 'detail' => $institution->email, 'type' => 'mail'],
                    ['id' => 2, 'title' => 'رقم التواصل', 'detail' => $institution->phone, 'type' => 'phone'],
                    ['id' => 3, 'title' => 'العنوان', 'detail' => $institution->city, 'type' => 'globe'],
                ],
            ],
            'projects' => $projects->map(fn (AidProject $project): array => [
                'id' => $project->id,
                'title' => $project->name,
                'date' => 'تاريخ البدء : '.optional($project->starts_at)->toDateString(),
                'status' => $project->status === 'active' ? 'جاري العمل' : $this->statusLabel($project->status),
                'progress' => $project->assignments_count > 0
                    ? round(($project->distributions_count / $project->assignments_count) * 100)
                    : 0,
            ]),
            'stats' => [
                ['id' => 1, 'title' => 'تقييم الأداء', 'value' => '%4.9', 'borderColor' => 'border-orange-400'],
                ['id' => 2, 'title' => 'المشاريع الحالية', 'value' => $projects->count().' قيد التنفيذ', 'borderColor' => 'border-green-600'],
                ['id' => 3, 'title' => 'ساعات العمل', 'value' => '0 ساعة', 'borderColor' => 'border-[#8b7e5e]'],
            ],
        ]);
    }

    public function notifications(Request $request)
    {
        $user = $request->user();
        $representative = Representative::with(['user', 'institution.documents'])->where('user_id', $user->id)->first();
        $institution = $user->institution_id ? Institution::find($user->institution_id) : $representative?->institution;
        $selectedRepresentative = null;
        $contacts = collect();

        $institution?->loadMissing('documents');

        if ($user->role === User::ROLE_INSTITUTION_ADMIN && $institution) {
            $contacts = $this->chatContactsForInstitution($user, $institution);
            $selectedRepresentative = $this->selectedRepresentativeForInstitution($request, $user, $institution, $contacts);
        }

        if ($user->role === User::ROLE_REPRESENTATIVE) {
            $selectedRepresentative = $representative;
        }

        if ($institution && $selectedRepresentative) {
            $this->markThreadMessagesRead($user, $institution, $selectedRepresentative);
        }

        return response()->json([
            'association' => $institution ? [
                'name' => $institution->name,
                'license_number' => $institution->license_number,
                'established_at' => optional($institution->created_at)->format('d/m/Y'),
                'city' => $institution->city,
                'status' => $this->statusLabel($institution->status),
                'logo' => $this->institutionLogoUrl($request, $institution),
            ] : null,
            'organization' => $institution ? [
                'id' => $institution->id,
                'name' => $institution->name,
                'logo' => $this->institutionLogoUrl($request, $institution),
                'online' => true,
            ] : null,
            'chat_target' => $this->chatTargetPayload($user, $institution, $selectedRepresentative, $request),
            'contacts' => $contacts->values(),
            'notifications' => $this->notificationsFor($user->id),
            'messages' => $institution && $selectedRepresentative
                ? $this->messagesFor($user, $institution, $selectedRepresentative)
                : collect(),
        ]);
    }

    public function unreadMessageCount(Request $request)
    {
        $unreadQuery = Notification::query()
            ->where('user_id', $request->user()->id)
            ->whereNull('read_at');

        $unreadCount = (clone $unreadQuery)->count();
        $unreadMessages = (clone $unreadQuery)->where('type', 'message')->count();

        return response()->json([
            'unread_count' => $unreadCount,
            'unread_notifications' => $unreadCount,
            'unread_messages' => $unreadMessages,
            'has_unread_messages' => $unreadMessages > 0,
            'has_unread_notifications' => $unreadCount > 0,
        ]);
    }

    public function markNotificationsRead(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
            ->where('type', '!=', 'message')
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['message' => 'تم تحديد الإشعارات كمقروءة.']);
    }

    public function adminSearch(Request $request)
    {
        $query = trim((string) $request->query('q', ''));

        if ($query === '') {
            return response()->json([
                'beneficiaries' => [],
                'institutions' => [],
                'representatives' => [],
            ]);
        }

        return response()->json([
            'beneficiaries' => Beneficiary::query()
                ->where('full_name', 'like', "%{$query}%")
                ->orWhere('national_id', 'like', "%{$query}%")
                ->limit(5)
                ->get(['id', 'full_name', 'national_id'])
                ->map(fn (Beneficiary $beneficiary): array => [
                    'id' => $beneficiary->id,
                    'label' => $beneficiary->full_name,
                    'subtitle' => $beneficiary->national_id,
                    'url' => "/admin/beneficiaries/{$beneficiary->id}",
                ]),
            'institutions' => Institution::query()
                ->where('name', 'like', "%{$query}%")
                ->orWhere('license_number', 'like', "%{$query}%")
                ->limit(5)
                ->get(['id', 'name', 'license_number'])
                ->map(fn (Institution $institution): array => [
                    'id' => $institution->id,
                    'label' => $institution->name,
                    'subtitle' => $institution->license_number,
                    'url' => "/admin/associations/{$institution->id}",
                ]),
            'representatives' => Representative::query()
                ->with('user')
                ->whereHas('user', fn ($builder) => $builder
                    ->where('name', 'like', "%{$query}%")
                    ->orWhere('email', 'like', "%{$query}%"))
                ->limit(5)
                ->get()
                ->map(fn (Representative $representative): array => [
                    'id' => $representative->id,
                    'label' => $representative->user->name,
                    'subtitle' => $representative->user->email,
                    'url' => "/admin/delegates/{$representative->id}",
                ]),
        ]);
    }

    public function adminPermissions(string $scope)
    {
        return response()->json([
            'scope' => $scope,
            'permissions' => $this->permissionsForScope($scope),
        ]);
    }

    public function updateAdminPermission(Request $request, string $scope, string $permissionId)
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        $permissions = collect($this->permissionsForScope($scope))
            ->map(fn (array $permission): array => (string) $permission['id'] === (string) $permissionId
                ? [...$permission, 'enabled' => $validated['enabled']]
                : $permission)
            ->values()
            ->all();

        PlatformSetting::putValue(PlatformSetting::adminPermissionsKey($scope), $permissions);

        return response()->json([
            'scope' => $scope,
            'permissions' => $permissions,
        ]);
    }

    public function sendMessageLegacy(Request $request)
    {
        $validated = $request->validate([
            'message' => ['nullable', 'string', 'max:2000'],
        ]);

        Notification::create([
            'user_id' => $request->user()->id,
            'type' => 'message',
            'title' => 'رسالة جديدة',
            'body' => $validated['message'] ?? 'تم إرسال ملف',
        ]);

        return response()->json(['message' => 'تمت إضافة الرسالة إلى قائمة الإرسال.']);
    }

    public function sendMessage(Request $request)
    {
        $validated = $request->validate([
            'message' => ['nullable', 'string', 'max:2000'],
            'representative_id' => [$request->user()->role === User::ROLE_INSTITUTION_ADMIN ? 'required' : 'nullable', 'integer', 'exists:representatives,id'],
            'file' => ['nullable', 'file', 'max:10240', 'mimes:jpg,jpeg,png,webp,gif,bmp,pdf,doc,docx,xls,xlsx,txt'],
        ]);

        $user = $request->user();
        $content = trim((string) ($validated['message'] ?? ''));

        if ($content === '' && $request->hasFile('file')) {
            $content = $request->file('file')->getClientOriginalName();
        }

        if ($content === '') {
            return response()->json([
                'message' => 'محتوى الرسالة مطلوب.',
            ], 422);
        }

        if ($user->role === User::ROLE_REPRESENTATIVE) {
            $threadRepresentative = Representative::with('institution')->where('user_id', $user->id)->firstOrFail();
            $institution = $threadRepresentative->institution;

            abort_if(! $institution, 422, 'المندوب غير مرتبط بمؤسسة.');

            $recipient = $this->resolveInstitutionChatUser($institution, $user);

            abort_if(! $recipient, 422, 'لا تملك المؤسسة حساب محادثة فعالًا.');
        } elseif ($user->role === User::ROLE_INSTITUTION_ADMIN) {
            $institution = Institution::findOrFail($user->institution_id);
            $threadRepresentative = Representative::with('user')
                ->where('institution_id', $institution->id)
                ->findOrFail($validated['representative_id']);

            $recipient = $threadRepresentative->user;

            abort_if(! $recipient, 422, 'لا يملك المندوب حساب مستخدم فعالًا.');
        } else {
            abort(403);
        }

        $attachmentPath = null;
        $attachmentName = null;
        $attachmentMime = null;

        if ($request->hasFile('file')) {
            $storedPath = $request->file('file')->store(
                "chat-attachments/{$institution->id}/{$threadRepresentative->id}",
                'public'
            );

            $attachmentPath = Storage::url($storedPath);
            $attachmentName = $request->file('file')->getClientOriginalName();
            $attachmentMime = $request->file('file')->getMimeType();
        }

        $message = Notification::create([
            'user_id' => $recipient->id,
            'sender_user_id' => $user->id,
            'institution_id' => $institution->id,
            'representative_id' => $threadRepresentative->id,
            'type' => 'message',
            'title' => 'رسالة جديدة',
            'body' => $content !== '' ? $content : null,
            'attachment_name' => $attachmentName,
            'attachment_path' => $attachmentPath,
            'attachment_mime' => $attachmentMime,
        ]);

        return response()->json([
            'message' => 'تم إرسال الرسالة بنجاح.',
            'chat_message' => $this->messagePayload($message->fresh('senderUser'), $user),
        ], 201);
    }

    public function aidManagement(Request $request, ?AidProject $aidProject = null)
    {
        $user = $request->user();
        $project = $aidProject ?? AidProject::where('institution_id', $user->institution_id)->latest()->firstOrFail();
        if ($project->institution_id !== $user->institution_id) {
            abort(403);
        }

        $project->load('representative.user', 'assignments.beneficiary', 'distributions', 'feedback');
        $distributionsByBeneficiary = $project->distributions->keyBy('beneficiary_id');
        $feedbackByBeneficiary = $project->feedback->keyBy('beneficiary_id');
        $totalBeneficiaries = $project->assignments->count();
        $deliveredBeneficiaries = $project->distributions->count();

        return response()->json([
            'project' => [
                'id' => $project->id,
                'title' => $project->name,
                'status' => $this->statusLabel($project->status),
                'raw_status' => $project->status,
                'description' => $project->description,
                'aid_type' => $this->aidTypeLabel($project->type),
                'region' => $project->target_region,
                'sub_region' => $project->target_region,
                'budget' => 'غير محدد',
                'stats' => [
                    'total_beneficiaries' => $totalBeneficiaries,
                    'delivered_beneficiaries' => $deliveredBeneficiaries,
                    'pending_beneficiaries' => max($totalBeneficiaries - $deliveredBeneficiaries, 0),
                    'feedback_count' => $project->feedback->count(),
                    'average_rating' => round($project->feedback->avg('rating') ?? 0, 1),
                    'average_family_size' => round($project->assignments->pluck('beneficiary.family_size')->filter()->avg() ?? 0, 1),
                    'duration_days' => $project->starts_at && $project->ends_at ? $project->starts_at->diffInDays($project->ends_at) : 0,
                ],
                'delegate' => [
                    'id' => $project->representative?->id,
                    'name' => $project->representative?->user?->name,
                ],
                'distribution_point' => $project->target_region,
                'execution_date' => optional($project->ends_at)->format('d.m.Y'),
                'survey_status' => $project->status === 'active' ? 'قيد التنفيذ' : $this->statusLabel($project->status),
            ],
            'beneficiaries' => $project->assignments
                ->filter(fn ($assignment) => $assignment->beneficiary !== null)
                ->map(function ($assignment) use ($distributionsByBeneficiary, $feedbackByBeneficiary): array {
                    $beneficiary = $assignment->beneficiary;
                    $distribution = $distributionsByBeneficiary->get($beneficiary->id);
                    $feedback = $feedbackByBeneficiary->get($beneficiary->id);

                    return [
                        'id' => $beneficiary->id,
                        'first_name' => str($beneficiary->full_name)->before(' ')->toString(),
                        'last_name' => str($beneficiary->full_name)->after(' ')->toString(),
                        'family_members' => $beneficiary->family_size,
                        'health_status' => $this->conditionLabel($beneficiary->humanitarian_condition),
                        'location' => $beneficiary->address,
                        'selected' => $assignment->status === 'eligible',
                        'received' => $distribution !== null,
                        'delivery_status' => $distribution ? 'received' : 'not_received',
                        'delivered_at' => $distribution?->delivered_at?->toIso8601String(),
                        'feedback_submitted' => $feedback !== null,
                        'feedback' => $this->aidFeedbackPayload($feedback),
                    ];
                })
                ->values(),
            'pagination' => ['current_page' => 1],
        ]);
    }

    public function adminDashboard()
    {
        $beneficiaryRequests = Beneficiary::latest()
            ->take(5)
            ->get()
            ->map(fn (Beneficiary $beneficiary): array => [
                'id' => 'BEN'.$beneficiary->id,
                'entity_id' => $beneficiary->id,
                'entity_type' => 'beneficiary',
                'name' => $beneficiary->full_name,
                'type' => 'مستفيد',
                'date' => $beneficiary->created_at->format('d/m/y'),
                'sort_key' => $beneficiary->created_at->timestamp,
                'status' => $this->statusLabel($beneficiary->status),
                'raw_status' => $beneficiary->status,
                'statusColor' => $this->statusColor($beneficiary->status),
                'dot' => $this->statusDot($beneficiary->status),
                'showActions' => true,
            ]);

        $institutionRequests = Institution::latest()
            ->take(5)
            ->get()
            ->map(fn (Institution $institution): array => [
                'id' => 'ORG'.$institution->id,
                'entity_id' => $institution->id,
                'entity_type' => 'institution',
                'name' => $institution->name,
                'type' => 'مؤسسة',
                'date' => $institution->created_at->format('d/m/y'),
                'sort_key' => $institution->created_at->timestamp,
                'status' => $this->statusLabel($institution->status),
                'raw_status' => $institution->status,
                'statusColor' => $this->statusColor($institution->status),
                'dot' => $this->statusDot($institution->status),
                'showActions' => true,
            ]);

        return response()->json([
            'stats' => [
                'beneficiaries' => Beneficiary::count(),
                'organizations' => Institution::where('status', 'active')->count(),
                'deliveries' => AidDistribution::count(),
            ],
            'barChart' => $this->monthlyCounts(Beneficiary::query()),
            'lineChart' => $this->monthlyCounts(AidDistribution::query()),
            'activities' => [
                ['id' => 1, 'type' => 'beneficiary', 'text' => 'طلبات المستفيدين', 'bg' => 'bg-teal-100'],
                ['id' => 2, 'type' => 'report', 'text' => 'تسليمات جديدة', 'bg' => 'bg-blue-100'],
                ['id' => 3, 'type' => 'organization', 'text' => 'طلبات المؤسسات', 'bg' => 'bg-yellow-100'],
                ['id' => 4, 'type' => 'alert', 'text' => 'تنبيهات النظام', 'bg' => 'bg-red-100'],
            ],
            'requests' => $beneficiaryRequests
                ->merge($institutionRequests)
                ->sortByDesc('sort_key')
                ->take(10)
                ->values(),
        ]);
    }

    public function adminBeneficiaries()
    {
        return response()->json([
            'data' => Beneficiary::latest()->get()->map(fn (Beneficiary $beneficiary): array => $this->adminBeneficiaryRow($beneficiary)),
            'stats' => [
                'join_requests' => Beneficiary::whereIn('status', ['draft', 'submitted'])->count(),
                'widows' => 0,
                'orphans' => 0,
                'special_needs' => Beneficiary::where('humanitarian_condition', 'medical_need')->count(),
            ],
        ]);
    }

    public function adminInstitutions()
    {
        return response()->json([
            'data' => Institution::withCount(['representatives', 'projects'])->latest()->get()->map(fn (Institution $institution): array => [
                'id' => $institution->id,
                'name' => $institution->name,
                'delegates' => $institution->representatives_count,
                'region' => $institution->city,
                'date' => $institution->created_at->format('d/m/Y'),
                'projects' => $institution->projects_count,
                'status' => $this->statusLabel($institution->status),
                'raw_status' => $institution->status,
                'statusColor' => $this->statusColor($institution->status),
                'dot' => $this->statusDot($institution->status),
                'showActions' => true,
            ]),
        ]);
    }

    public function adminRepresentatives()
    {
        $representatives = Representative::with('user', 'institution')->withCount('projects')->get();

        return response()->json([
            'totalDelegates' => $representatives->count(),
            'growthRate' => 0,
            'averageResponseTime' => 0,
            'responseImprovement' => 0,
            'organizationsFollowUp' => Institution::withCount('representatives')->get()->map(fn (Institution $institution): array => [
                'name' => $institution->name,
                'val' => min(100, $institution->representatives_count * 25),
            ]),
            'chartData' => $representatives->groupBy('region')->map(fn ($items, $region): array => [
                'name' => $region ?: 'غير محدد',
                'value' => $items->count(),
            ])->values(),
            'performers' => $representatives->values()->map(fn (Representative $representative, int $index): array => [
                'id' => $representative->id,
                'name' => $representative->user->name,
                'area' => $representative->region,
                'score' => $representative->projects_count,
                'rank' => $index + 1,
                'avatar_url' => $representative->user?->avatar_url,
            ]),
        ]);
    }

    public function adminBeneficiaryDetails(Request $request, Beneficiary $beneficiary)
    {
        $beneficiary->load('user', 'documents.familyMember', 'distributions.project.institution');

        return response()->json([
            'beneficiary' => [
                'id' => $beneficiary->id,
                'name' => $beneficiary->full_name,
                'type' => 'مستفيد (رب أسرة)',
                'address' => $beneficiary->address,
                'image' => $beneficiary->user?->avatar_url,
                'avatar_url' => $beneficiary->user?->avatar_url,
                'status' => $this->statusLabel($beneficiary->status),
                'raw_status' => $beneficiary->status,
            ],
            'familyMembers' => $this->buildFamilyMembers($beneficiary)->map(fn ($member): array => [
                'id' => $member['id'],
                'role' => $member['relation'],
                'subRole' => 'فرد أسرة',
                'name' => $member['full_name'],
                'nationalId' => $member['identity_number'],
                'birthDate' => '',
                'healthStatus' => $member['health_status'],
            ]),
            'assistanceHistory' => $this->distributionHistory($beneficiary->distributions),
            'documents' => $beneficiary->documents
                ->sortByDesc('created_at')
                ->values()
                ->map(fn (Document $document): array => $this->documentPayload($request, $document)),
        ]);
    }

    public function adminInstitutionDetails(Request $request, Institution $institution)
    {
        $institution->load('representatives.user', 'projects.distributions', 'documents');

        return response()->json([
            'id' => $institution->id,
            'name' => $institution->name,
            'type' => 'مؤسسة',
            'logo' => $this->institutionLogoUrl($request, $institution),
            'commercial_register_image_url' => $this->publicUrl($request, $institution->commercial_register_image_path),
            'logo_image_url' => $this->publicUrl($request, $institution->logo_image_path),
            'work_license_image_url' => $this->publicUrl($request, $institution->work_license_image_path),
            'registrationImages' => [
                [
                    'id' => 'commercial_register',
                    'label' => 'صورة السجل التجاري',
                    'url' => $this->publicUrl($request, $institution->commercial_register_image_path),
                ],
                [
                    'id' => 'logo',
                    'label' => 'شعار المؤسسة',
                    'url' => $this->publicUrl($request, $institution->logo_image_path),
                ],
                [
                    'id' => 'work_license',
                    'label' => 'صورة رخصة العمل',
                    'url' => $this->publicUrl($request, $institution->work_license_image_path),
                ],
            ],
            'address' => $institution->address,
            'phone' => $institution->phone,
            'email' => $institution->email,
            'status' => $this->statusLabel($institution->status),
            'raw_status' => $institution->status,
            'documents' => $institution->documents
                ->sortByDesc('created_at')
                ->values()
                ->map(fn (Document $document): array => $this->documentPayload($request, $document)),
            'assistanceHistory' => $institution->projects->map(fn (AidProject $project): array => [
                'id' => $project->id,
                'title' => $project->name,
                'org' => $institution->name,
                'status' => $project->status === 'active' ? 'جاري' : $this->statusLabel($project->status),
                'date' => optional($project->created_at)->format('d/m/Y'),
                'type' => $project->status === 'active' ? 'pending' : 'success',
            ]),
            'delegates' => $institution->representatives->map(fn (Representative $representative): array => [
                'id' => $representative->id,
                'name' => $representative->user->name,
                'region' => $representative->region,
                'date' => $representative->created_at->format('d/m/y'),
                'img' => $representative->user?->avatar_url,
            ]),
        ]);
    }

    public function adminRepresentativeDetails(Representative $representative)
    {
        $representative->load('user', 'institution', 'projects.distributions');

        return response()->json([
            'delegate' => [
                'id' => $representative->id,
                'name' => $representative->user->name,
                'role' => 'مندوب',
                'organization' => $representative->institution?->name,
                'region' => $representative->region,
                'email' => $representative->user->email,
                'phone' => $representative->user->phone,
                'image' => $representative->user?->avatar_url,
                'avatar_url' => $representative->user?->avatar_url,
                'status' => $this->statusLabel($representative->status),
                'raw_status' => $representative->status,
            ],
            'historyItems' => $representative->projects->map(fn (AidProject $project): array => [
                'id' => $project->id,
                'title' => $project->name,
                'org' => $project->institution?->name,
                'status' => $project->distributions->count() > 0 ? 'تم التسليم' : 'جاري',
                'date' => optional($project->created_at)->format('d/m/Y'),
                'type' => $project->distributions->count() > 0 ? 'success' : 'pending',
            ]),
        ]);
    }

    private function beneficiaryProfilePayload(Beneficiary $beneficiary): array
    {
        return [
            'id' => $beneficiary->id,
            'full_name' => $beneficiary->full_name,
            'national_id' => $beneficiary->national_id,
            'birth_date' => optional($beneficiary->date_of_birth)->toDateString(),
            'phone' => $beneficiary->phone,
            'email' => $beneficiary->user?->email,
            'avatar_url' => $beneficiary->user?->avatar_url,
            'address' => $beneficiary->address,
            'status' => $this->statusLabel($beneficiary->status),
        ];
    }

    private function buildFamilyMembers(Beneficiary $beneficiary)
    {
        return $beneficiary->familyMembers()
            ->oldest()
            ->get()
            ->map(fn ($member): array => [
                'id' => $member->id,
                'full_name' => $member->full_name,
                'relation' => $member->relation,
                'identity_number' => $member->national_id,
                'national_id' => $member->national_id,
                'email' => $member->email,
                'gender' => $member->gender,
                'date_of_birth' => optional($member->date_of_birth)->toDateString(),
                'birth_date' => optional($member->date_of_birth)->toDateString(),
                'phone' => $member->phone,
                'alternative_phone' => $member->alternative_phone,
                'age' => $member->date_of_birth?->age,
                'health_status' => $this->familyMemberHealthStatus($member),
                'status' => $member->status === 'complete' ? 'مكتمل البيانات' : 'غير مكتمل',
                'raw_status' => $member->status,
                'has_chronic_disease' => (bool) $member->has_chronic_disease,
                'disease_type' => $member->disease_type,
                'has_disability' => (bool) $member->has_disability,
                'disability_type' => $member->disability_type,
                'has_special_case' => (bool) ($member->has_chronic_disease || $member->has_disability),
            ]);
    }

    private function familySummaryPayload(Beneficiary $beneficiary): array
    {
        return [
            'declared_family_size' => (int) $beneficiary->family_size,
            'registered_family_members_count' => $beneficiary->registeredFamilyMembersCount(),
            'registered_household_size' => $beneficiary->registeredHouseholdSize(),
            'allowed_additional_members' => $beneficiary->additionalFamilyMembersLimit(),
            'remaining_member_slots' => $beneficiary->remainingFamilyMemberSlots(),
            'can_add_more_members' => $beneficiary->canAddFamilyMembers(),
        ];
    }

    private function beneficiaryAidItems(Beneficiary $beneficiary)
    {
        $beneficiary->loadMissing([
            'assignments.project.institution',
            'assignments.project.representative.user',
            'distributions.project.institution',
            'distributions.project.representative.user',
            'aidFeedback',
        ]);

        $distributionsByProject = $beneficiary->distributions
            ->keyBy('aid_project_id');
        $feedbackByProject = $beneficiary->aidFeedback
            ->keyBy('aid_project_id');

        return $beneficiary->assignments
            ->filter(fn (AidAssignment $assignment): bool => $assignment->project !== null)
            ->map(function (AidAssignment $assignment) use ($distributionsByProject, $feedbackByProject): array {
                /** @var AidDistribution|null $distribution */
                $distribution = $distributionsByProject->get($assignment->aid_project_id);
                /** @var AidFeedback|null $feedback */
                $feedback = $feedbackByProject->get($assignment->aid_project_id);
                $project = $assignment->project;
                $date = $distribution?->delivered_at ?? $assignment->created_at;
                $delegate = $project?->representative;
                $isVerified = $distribution?->status === 'confirmed';

                return [
                    'id' => $distribution ? 'distribution-'.$distribution->id : 'assignment-'.$assignment->id,
                    'assignment_id' => $assignment->id,
                    'distribution_id' => $distribution?->id,
                    'aid_project_id' => $project?->id,
                    'title' => $project?->name,
                    'project_code' => $project?->code,
                    'description' => $project?->description,
                    'type' => $this->aidTypeLabel($project?->type),
                    'raw_type' => $project?->type,
                    'icon' => str_contains((string) $project?->type, 'medical') ? 'plus' : 'utensils',
                    'quantity' => $project?->distribution_quantity ?? 1,
                    'date' => optional($date)->format('d-m-Y'),
                    'delivered_at' => $distribution?->delivered_at?->toIso8601String(),
                    'organization' => $project?->institution?->name,
                    'institution_id' => $project?->institution?->id,
                    'target_region' => $project?->target_region,
                    'status' => $isVerified ? 'مكتمل' : 'جاري',
                    'is_verified' => $isVerified,
                    'delivery_status' => $isVerified ? 'received' : 'not_received',
                    'delivery_label' => $isVerified ? 'مستلم' : 'لم يستلم',
                    'proof_url' => $distribution?->proof_photo_path,
                    'is_favorite' => false,
                    'reference_number' => $project?->code ?: ($distribution ? 'DIST-'.$distribution->id : 'ASSIGN-'.$assignment->id),
                    'feedback_allowed' => $isVerified,
                    'feedback_submitted' => $feedback !== null,
                    'feedback' => $this->aidFeedbackPayload($feedback),
                    'delegate' => [
                        'id' => $delegate?->id,
                        'name' => $delegate?->user?->name,
                        'phone' => $delegate?->user?->phone,
                        'email' => $delegate?->user?->email,
                        'region' => $delegate?->region,
                        'avatar_url' => $delegate?->user?->avatar_url,
                        'institution_name' => $project?->institution?->name,
                    ],
                    'sort_date' => $date,
                ];
            })
            ->sortByDesc('sort_date')
            ->values()
            ->map(fn (array $item): array => collect($item)->except('sort_date')->all());
    }

    private function beneficiaryAidItemById(Beneficiary $beneficiary, string $itemId): array
    {
        $item = $this->beneficiaryAidItems($beneficiary)
            ->firstWhere('id', $itemId);

        abort_if($item === null, 404);

        return $item;
    }

    private function aidFeedbackPayload(?AidFeedback $feedback): ?array
    {
        if ($feedback === null) {
            return null;
        }

        return [
            'id' => $feedback->id,
            'rating' => $feedback->rating,
            'comment' => $feedback->comment,
            'features' => $feedback->features ?? [],
            'submitted_at' => optional($feedback->created_at)->toIso8601String(),
        ];
    }

    private function familyMemberHealthStatus($member): string
    {
        if ($member->has_chronic_disease && $member->has_disability) {
            return trim($member->disease_type.' / '.$member->disability_type);
        }

        if ($member->has_chronic_disease) {
            return $member->disease_type ?: 'مرض مزمن';
        }

        if ($member->has_disability) {
            return $member->disability_type ?: 'إعاقة';
        }

        return 'سليم';
    }

    private function notificationsFor(int $userId)
    {
        return Notification::where('user_id', $userId)
            ->where('type', '!=', 'message')
            ->latest()
            ->get()
            ->map(fn (Notification $notification): array => [
            'id' => $notification->id,
            'type' => $notification->type === 'message' ? 'message' : 'success',
            'title' => $notification->title,
            'text' => $notification->body,
            'message' => $notification->body ?: $notification->title,
            'time' => $notification->created_at->diffForHumans(),
            'is_read' => $notification->read_at !== null,
            'read' => $notification->read_at !== null,
            'important' => $notification->type === 'warning',
            'subtitle' => $notification->body,
        ]);
    }

    private function latestNewsFor(Beneficiary $beneficiary, int $userId)
    {
        $news = $this->notificationsFor($userId)
            ->take(5)
            ->values()
            ->map(fn (array $notification): array => [
                'id' => $notification['id'],
                'type' => 'news',
                'title' => $this->arabicNewsTitle($notification),
                'message' => $this->arabicNewsMessage($notification),
                'time' => $notification['time'],
                'important' => $notification['important'] ?? false,
            ]);

        if ($news->isNotEmpty()) {
            return $news;
        }

        return collect([
            [
                'id' => 'account-status',
                'type' => 'news',
                'title' => 'حالة الحساب',
                'message' => 'حالة حسابك الحالية: '.$this->statusLabel($beneficiary->status).'.',
                'time' => 'الآن',
                'important' => false,
            ],
            [
                'id' => 'privacy',
                'type' => 'news',
                'title' => 'حماية البيانات',
                'message' => 'تأكد من تحديث بيانات التواصل لضمان وصول إشعارات الدعم إليك.',
                'time' => 'الآن',
                'important' => false,
            ],
        ]);
    }

    private function arabicNewsTitle(array $notification): string
    {
        $title = (string) ($notification['title'] ?? '');

        if ($this->containsArabic($title)) {
            return $title;
        }

        return match ($notification['type'] ?? '') {
            'message' => 'رسالة جديدة',
            default => 'تحديث جديد',
        };
    }

    private function arabicNewsMessage(array $notification): string
    {
        $message = (string) ($notification['message'] ?? $notification['text'] ?? '');

        if ($this->containsArabic($message)) {
            return $message;
        }

        return match ($notification['type'] ?? '') {
            'message' => 'وصلتك رسالة جديدة من فريق جسر الدعم.',
            default => 'تم تحديث بيانات حسابك على منصة جسر الدعم.',
        };
    }

    private function containsArabic(string $value): bool
    {
        return preg_match('/\p{Arabic}/u', $value) === 1;
    }

    private function permissionsForScope(string $scope): array
    {
        $defaults = [
            'beneficiaries' => [
                ['id' => 1, 'label' => 'تعديل البيانات', 'enabled' => true],
                ['id' => 2, 'label' => 'حذف طلب', 'enabled' => true],
                ['id' => 3, 'label' => 'تذكير كلمة مرور', 'enabled' => true],
                ['id' => 4, 'label' => 'التواصل مع المندوب', 'enabled' => false],
                ['id' => 5, 'label' => 'التواصل مع المؤسسة', 'enabled' => false],
                ['id' => 6, 'label' => 'إنشاء طلب إضافة', 'enabled' => true],
                ['id' => 7, 'label' => 'مراجعة الطلب', 'enabled' => true],
                ['id' => 8, 'label' => 'إنشاء qr code', 'enabled' => false],
                ['id' => 9, 'label' => 'تصدير تقرير', 'enabled' => false],
                ['id' => 10, 'label' => 'مشاهدة تقرير الاستلام', 'enabled' => false],
            ],
            'institutions' => [
                ['id' => 1, 'label' => 'تعديل البيانات الخاصة بها', 'enabled' => true],
                ['id' => 2, 'label' => 'حذف طلب', 'enabled' => true],
                ['id' => 3, 'label' => 'تذكير كلمة مرور', 'enabled' => true],
                ['id' => 4, 'label' => 'التواصل مع المندوب', 'enabled' => true],
                ['id' => 5, 'label' => 'التواصل مع المؤسسة', 'enabled' => false],
                ['id' => 6, 'label' => 'إنشاء طلب إضافة', 'enabled' => true],
                ['id' => 7, 'label' => 'تعديل طلب المستفيد', 'enabled' => false],
                ['id' => 8, 'label' => 'إنشاء qr code', 'enabled' => false],
                ['id' => 9, 'label' => 'تصدير تقرير', 'enabled' => true],
                ['id' => 10, 'label' => 'مشاهدة تقرير الاستلام', 'enabled' => true],
            ],
            'delegates' => [
                ['id' => 1, 'label' => 'مشاهدة المستفيدين', 'enabled' => true],
                ['id' => 2, 'label' => 'مسح QR', 'enabled' => true],
                ['id' => 3, 'label' => 'تأكيد التسليم', 'enabled' => true],
                ['id' => 4, 'label' => 'إصدار تقرير', 'enabled' => true],
            ],
        ];

        return PlatformSetting::getValue(
            PlatformSetting::adminPermissionsKey($scope),
            $defaults[$scope] ?? []
        );
    }

    private function mapForRegion(?string $region): array
    {
        $region = trim((string) $region);

        $knownRegions = [
            'Gaza' => ['bbox' => '34.2,31.2,34.6,31.7', 'label' => 'Gaza'],
            'Rafah' => ['bbox' => '34.15,31.18,34.35,31.35', 'label' => 'Rafah'],
        ];

        $map = $knownRegions[$region] ?? [
            'bbox' => '-180,-85,180,85',
            'label' => $region ?: 'منطقة التغطية',
        ];

        return [
            ...$map,
            'url' => "https://www.openstreetmap.org/export/embed.html?bbox={$map['bbox']}&layer=mapnik",
        ];
    }

    private function messagesForLegacy(User $user)
    {
        return Notification::where('user_id', $user->id)->latest()->take(10)->get()->reverse()->values()->map(fn (Notification $notification): array => [
            'id' => $notification->id,
            'sender_type' => $user->role === User::ROLE_REPRESENTATIVE ? 'organization' : 'delegate',
            'sender' => $user->role === User::ROLE_INSTITUTION_ADMIN ? 'delegate' : 'association',
            'title' => $notification->title,
            'text' => $notification->title,
            'file' => null,
            'file_url' => null,
            'time' => $notification->created_at->format('h:i A'),
            'created_at' => $notification->created_at->toDateString(),
        ]);
    }

    private function messagesFor(User $user, Institution $institution, Representative $representative)
    {
        return Notification::with('senderUser')
            ->where('type', 'message')
            ->where('institution_id', $institution->id)
            ->where('representative_id', $representative->id)
            ->where(function ($query) use ($user) {
                $query->where('user_id', $user->id)
                    ->orWhere('sender_user_id', $user->id);
            })
            ->orderBy('created_at')
            ->get()
            ->map(fn (Notification $notification): array => $this->messagePayload($notification, $user))
            ->values();
    }

    private function messagePayload(Notification $notification, User $viewer): array
    {
        $sender = $notification->senderUser;
        $senderRole = $sender?->role;
        $senderKind = $senderRole === User::ROLE_INSTITUTION_ADMIN ? 'association' : 'delegate';
        $attachmentMime = strtolower((string) $notification->attachment_mime);
        $attachmentName = $notification->attachment_name;
        $fileUrl = $notification->attachment_path
            ? $this->publicUrl(request(), $notification->attachment_path)
            : null;
        $isImage = $attachmentMime !== '' && str_starts_with($attachmentMime, 'image/');
        $isPdf = $attachmentMime === 'application/pdf' || str_ends_with(strtolower((string) $attachmentName), '.pdf');
        $messageText = $notification->body ?: $attachmentName ?: $notification->title;

        return [
            'id' => $notification->id,
            'sender_type' => $senderKind === 'association' ? 'organization' : 'delegate',
            'sender' => $senderKind,
            'is_own' => $sender?->id === $viewer->id,
            'sender_name' => $sender?->name,
            'sender_avatar_url' => $sender?->avatar_url,
            'title' => $notification->title,
            'text' => $messageText,
            'file' => $attachmentName,
            'file_url' => $fileUrl,
            'is_image' => $isImage,
            'is_pdf' => $isPdf,
            'time' => $notification->created_at->format('h:i A'),
            'created_at' => $notification->created_at->toIso8601String(),
        ];
    }

    private function chatContactsForInstitution(User $user, Institution $institution)
    {
        $representatives = Representative::with('user')
            ->where('institution_id', $institution->id)
            ->get();

        $messageGroups = Notification::with('senderUser')
            ->where('type', 'message')
            ->where('institution_id', $institution->id)
            ->whereIn('representative_id', $representatives->pluck('id'))
            ->orderBy('created_at')
            ->get()
            ->groupBy('representative_id');

        return $representatives
            ->map(function (Representative $representative) use ($messageGroups, $user): array {
                $thread = $messageGroups->get($representative->id, collect());
                $lastMessage = $thread->last();

                return [
                    'id' => $representative->id,
                    'name' => $representative->user?->name,
                    'email' => $representative->user?->email,
                    'phone' => $representative->user?->phone,
                    'region' => $representative->region,
                    'avatar_url' => $representative->user?->avatar_url,
                    'status' => $representative->status,
                    'last_message' => $lastMessage?->body,
                    'last_message_time' => $lastMessage?->created_at?->diffForHumans(),
                    'unread_count' => $thread
                        ->where('user_id', $user->id)
                        ->where('read_at', null)
                        ->count(),
                    'sort_at' => $lastMessage?->created_at?->timestamp ?? $representative->created_at?->timestamp ?? 0,
                ];
            })
            ->sortByDesc('sort_at')
            ->values();
    }

    private function selectedRepresentativeForInstitution(Request $request, User $user, Institution $institution, $contacts): ?Representative
    {
        $requestedRepresentativeId = $request->integer('representative_id');

        if ($requestedRepresentativeId > 0) {
            return Representative::with('user')
                ->where('institution_id', $institution->id)
                ->find($requestedRepresentativeId);
        }

        $latestRepresentativeId = Notification::query()
            ->where('type', 'message')
            ->where('institution_id', $institution->id)
            ->where(function ($query) use ($user) {
                $query->where('user_id', $user->id)
                    ->orWhere('sender_user_id', $user->id);
            })
            ->latest()
            ->value('representative_id');

        if ($latestRepresentativeId) {
            $latestRepresentative = Representative::with('user')
                ->where('institution_id', $institution->id)
                ->find($latestRepresentativeId);

            if ($latestRepresentative) {
                return $latestRepresentative;
            }
        }

        $firstContact = $contacts->first();
        $fallbackRepresentativeId = is_array($firstContact) ? ($firstContact['id'] ?? null) : null;

        return $fallbackRepresentativeId
            ? Representative::with('user')
                ->where('institution_id', $institution->id)
                ->find($fallbackRepresentativeId)
            : null;
    }

    private function markThreadMessagesRead(User $user, Institution $institution, Representative $representative): void
    {
        Notification::query()
            ->where('type', 'message')
            ->where('institution_id', $institution->id)
            ->where('representative_id', $representative->id)
            ->where('user_id', $user->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);
    }

    private function chatTargetPayload(User $user, ?Institution $institution, ?Representative $representative, Request $request): ?array
    {
        if ($user->role === User::ROLE_REPRESENTATIVE && $institution) {
            return [
                'type' => 'institution',
                'id' => $institution->id,
                'name' => $institution->name,
                'logo' => $this->institutionLogoUrl($request, $institution),
                'status' => 'متصل الآن',
                'city' => $institution->city,
            ];
        }

        if ($user->role === User::ROLE_INSTITUTION_ADMIN && $representative) {
            return [
                'type' => 'representative',
                'id' => $representative->id,
                'name' => $representative->user?->name,
                'email' => $representative->user?->email,
                'phone' => $representative->user?->phone,
                'region' => $representative->region,
                'status' => $representative->status,
                'avatar_url' => $representative->user?->avatar_url,
            ];
        }

        return null;
    }

    private function resolveInstitutionChatUser(Institution $institution, User $sender): ?User
    {
        if ($institution->owner_user_id && $institution->owner_user_id !== $sender->id) {
            return User::find($institution->owner_user_id);
        }

        return User::query()
            ->where('institution_id', $institution->id)
            ->where('role', User::ROLE_INSTITUTION_ADMIN)
            ->where('id', '!=', $sender->id)
            ->orderByDesc('id')
            ->first();
    }

    private function distributionHistory($distributions)
    {
        return $distributions->map(fn (AidDistribution $distribution): array => [
            'id' => $distribution->id,
            'title' => $distribution->project?->name,
            'provider' => $distribution->project?->institution?->name,
            'org' => $distribution->project?->institution?->name,
            'date' => $distribution->delivered_at?->format('d/m/Y'),
            'status' => $distribution->status === 'confirmed' ? 'تم التسليم' : 'جاري',
            'type' => $distribution->status === 'confirmed' ? 'success' : 'pending',
        ]);
    }

    private function documentPayload(Request $request, Document $document): array
    {
        $document->loadMissing('familyMember');
        $extension = strtolower(pathinfo($document->path, PATHINFO_EXTENSION));

        return [
            'id' => $document->id,
            'type' => $document->type,
            'owner_type' => $document->family_member_id
                ? 'family_member'
                : ($document->institution_id ? 'institution' : 'beneficiary'),
            'family_member_id' => $document->family_member_id,
            'family_member_name' => $document->familyMember?->full_name,
            'name' => basename($document->path),
            'path' => $document->path,
            'file_url' => $this->publicUrl($request, $document->path),
            'status' => $document->status,
            'badge' => $this->documentStatusLabel($document->status),
            'color' => $this->documentStatusColor($document->status),
            'uploaded_at' => optional($document->created_at)->toDateTimeString(),
            'verified_at' => optional($document->verified_at)->toDateTimeString(),
            'is_image' => in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'avif', 'heic', 'heif'], true),
            'is_pdf' => $extension === 'pdf',
        ];
    }

    private function institutionLogoUrl(Request $request, ?Institution $institution): ?string
    {
        if ($institution === null) {
            return null;
        }

        $institution->loadMissing('documents');

        $logoPath = $institution->documents
            ->where('type', 'institution_logo')
            ->sortByDesc('id')
            ->first()?->path;

        return $this->publicUrl($request, $logoPath ?? $institution->logo_image_path);
    }

    private function publicUrl(Request $request, ?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return rtrim($request->getSchemeAndHttpHost(), '/').'/'.ltrim($path, '/');
    }

    private function documentStatusLabel(string $status): string
    {
        return match ($status) {
            'approved' => 'تم الرفع',
            'rejected' => 'مرفوض',
            default => 'جاري المراجعة',
        };
    }

    private function documentStatusColor(string $status): string
    {
        return match ($status) {
            'approved' => 'bg-green-500',
            'rejected' => 'bg-red-500',
            default => 'bg-orange-500',
        };
    }

    private function adminBeneficiaryRow(Beneficiary $beneficiary): array
    {
        return [
            'id' => $beneficiary->id,
            'name' => $beneficiary->full_name,
            'family' => $beneficiary->family_size,
            'region' => $beneficiary->geographic_location,
            'status' => $this->statusLabel($beneficiary->status),
            'raw_status' => $beneficiary->status,
            'statusColor' => $this->statusColor($beneficiary->status),
            'dot' => $this->statusDot($beneficiary->status),
            'showActions' => true,
        ];
    }

    private function monthlyCounts($query): array
    {
        return collect(range(5, 0))->map(function (int $monthsAgo) use ($query): array {
            $month = now()->subMonths($monthsAgo);

            return [
                'name' => strtoupper($month->format('M')),
                'value' => (clone $query)->whereYear('created_at', $month->year)->whereMonth('created_at', $month->month)->count(),
            ];
        })->values()->all();
    }

    private function categoryKey(?string $type): string
    {
        return match (true) {
            str_contains((string) $type, 'medical') || str_contains((string) $type, 'health') => 'health',
            str_contains((string) $type, 'school') || str_contains((string) $type, 'education') => 'education',
            str_contains((string) $type, 'shelter') || str_contains((string) $type, 'housing') => 'housing',
            default => 'food',
        };
    }

    private function aidTypeLabel(?string $type): string
    {
        return match ($this->categoryKey($type)) {
            'health' => 'صحة',
            'education' => 'تعليم',
            'housing' => 'إيواء',
            default => 'غذاء',
        };
    }

    private function conditionLabel(?string $condition): string
    {
        return match ($condition) {
            'medical_need' => 'احتياج طبي',
            'large_family' => 'أسرة كبيرة',
            'displaced_household' => 'نازح',
            default => 'جيدة',
        };
    }

    private function statusLabel(?string $status): string
    {
        return match ($status) {
            'active', 'platform_verified' => 'معتمد',
            'ngo_verified', 'pending', 'submitted', 'draft' => 'جاري',
            'rejected', 'suspended' => 'ملغي',
            default => $status ?? 'غير محدد',
        };
    }

    private function statusColor(?string $status): string
    {
        return match ($status) {
            'active', 'platform_verified' => 'text-emerald-600',
            'rejected', 'suspended' => 'text-gray-400',
            default => 'text-orange-500',
        };
    }

    private function statusDot(?string $status): string
    {
        return match ($status) {
            'active', 'platform_verified' => 'bg-emerald-500',
            'rejected', 'suspended' => 'bg-gray-400',
            default => 'bg-orange-400',
        };
    }
}
