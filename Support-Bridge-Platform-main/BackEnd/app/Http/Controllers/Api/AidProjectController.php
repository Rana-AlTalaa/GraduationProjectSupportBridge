<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AidProject;
use App\Models\Representative;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;

class AidProjectController extends Controller
{
    public function index(Request $request)
    {
        $query = AidProject::query()
            ->with(['institution', 'representative.user'])
            ->withCount(['assignments', 'distributions']);

        if ($request->user()->role === User::ROLE_INSTITUTION_ADMIN) {
            $query->where('institution_id', $request->user()->institution_id);
        }

        if ($request->user()->role === User::ROLE_REPRESENTATIVE) {
            $query->where('representative_id', $request->user()->representative?->id);
        }

        if ($request->filled('search')) {
            $search = trim($request->string('search')->toString());
            $query->where(function ($condition) use ($search): void {
                $condition
                    ->where('name', 'like', '%'.$search.'%')
                    ->orWhere('code', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%');
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->string('type'));
        }

        if ($request->filled('region')) {
            $query->where('target_region', $request->string('region'));
        }

        if ($request->filled('representative_id')) {
            $query->where('representative_id', $request->integer('representative_id'));
        }

        return response()->json(
            $query->latest()->paginate($request->integer('per_page', 15))->withQueryString()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:100', 'unique:aid_projects,code'],
            'type' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'target_region' => ['nullable', 'string'],
            'eligibility_criteria' => ['nullable', 'array'],
            'distribution_quantity' => ['required', 'integer', 'min:1'],
            'representative_id' => ['nullable', 'exists:representatives,id'],
            'beneficiary_ids' => ['array'],
            'beneficiary_ids.*' => ['integer', 'exists:beneficiaries,id'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
        ]);

        $institutionId = $request->user()->institution_id;

        if (! $institutionId) {
            abort(403, 'حساب مسؤول المؤسسة غير مرتبط بمؤسسة.');
        }

        if (! empty($validated['representative_id'])) {
            Representative::where('institution_id', $institutionId)->findOrFail($validated['representative_id']);
        }

        $project = DB::transaction(function () use ($validated, $institutionId, $request) {
            $projectData = collect($validated)->only([
                'name',
                'code',
                'type',
                'description',
                'target_region',
                'eligibility_criteria',
                'distribution_quantity',
                'representative_id',
                'starts_at',
                'ends_at',
            ])->all();

            $project = AidProject::create([
                ...$projectData,
                'institution_id' => $institutionId,
                'status' => 'active',
            ]);

            foreach ($validated['beneficiary_ids'] ?? [] as $beneficiaryId) {
                $project->assignments()->create([
                    'beneficiary_id' => $beneficiaryId,
                    'status' => 'eligible',
                ]);
            }

            Audit::record($request, 'aid_project.created', $project, [
                'beneficiary_count' => count($validated['beneficiary_ids'] ?? []),
            ]);

            return $project;
        });

        return response()->json($project->load('assignments'), 201);
    }

    public function show(Request $request, AidProject $aidProject)
    {
        $this->authorizeProjectAccess($request, $aidProject);

        return response()->json($aidProject->load([
            'assignments.beneficiary',
            'distributions',
            'feedback',
            'representative.user',
        ]));
    }

    public function update(Request $request, AidProject $aidProject)
    {
        $this->authorizeProjectAccess($request, $aidProject, true);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:100', Rule::unique('aid_projects', 'code')->ignore($aidProject->id)],
            'type' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'target_region' => ['nullable', 'string'],
            'eligibility_criteria' => ['nullable', 'array'],
            'distribution_quantity' => ['required', 'integer', 'min:1'],
            'representative_id' => ['nullable', 'exists:representatives,id'],
            'beneficiary_ids' => ['array'],
            'beneficiary_ids.*' => ['integer', 'exists:beneficiaries,id'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'status' => ['nullable', 'string', 'max:100'],
        ]);

        $institutionId = $request->user()->institution_id;

        if (! empty($validated['representative_id'])) {
            Representative::where('institution_id', $institutionId)->findOrFail($validated['representative_id']);
        }

        $project = DB::transaction(function () use ($aidProject, $validated, $request) {
            $projectData = collect($validated)->only([
                'name',
                'code',
                'type',
                'description',
                'target_region',
                'eligibility_criteria',
                'distribution_quantity',
                'representative_id',
                'starts_at',
                'ends_at',
                'status',
            ])->all();

            $aidProject->update($projectData);

            if (array_key_exists('beneficiary_ids', $validated)) {
                $existingIds = $aidProject->assignments()->pluck('beneficiary_id')->all();
                $requestedIds = array_values(array_unique($validated['beneficiary_ids'] ?? []));

                foreach (array_diff($existingIds, $requestedIds) as $beneficiaryId) {
                    $hasDistribution = $aidProject->distributions()
                        ->where('beneficiary_id', $beneficiaryId)
                        ->exists();

                    if (! $hasDistribution) {
                        $aidProject->assignments()
                            ->where('beneficiary_id', $beneficiaryId)
                            ->delete();
                    }
                }

                foreach (array_diff($requestedIds, $existingIds) as $beneficiaryId) {
                    $aidProject->assignments()->create([
                        'beneficiary_id' => $beneficiaryId,
                        'status' => 'eligible',
                    ]);
                }
            }

            Audit::record($request, 'aid_project.updated', $aidProject, [
                'beneficiary_count' => count($validated['beneficiary_ids'] ?? []),
            ]);

            return $aidProject;
        });

        return response()->json($project->fresh(['assignments.beneficiary', 'distributions', 'feedback', 'representative.user']));
    }

    public function destroy(Request $request, AidProject $aidProject)
    {
        $this->authorizeProjectAccess($request, $aidProject, true);

        if ($aidProject->distributions()->exists()) {
            return response()->json([
                'message' => 'لا يمكن حذف مشروع يحتوي على عمليات توزيع مسجلة.',
            ], 422);
        }

        Audit::record($request, 'aid_project.deleted', $aidProject, [
            'code' => $aidProject->code,
        ]);

        $aidProject->delete();

        return response()->noContent();
    }

    private function authorizeProjectAccess(Request $request, AidProject $aidProject, bool $institutionAdminOnly = false): void
    {
        $user = $request->user();

        if ($institutionAdminOnly && $user->role !== User::ROLE_INSTITUTION_ADMIN) {
            abort(403);
        }

        if ($user->role === User::ROLE_INSTITUTION_ADMIN && $aidProject->institution_id !== $user->institution_id) {
            abort(403);
        }

        if ($user->role === User::ROLE_REPRESENTATIVE && $aidProject->representative_id !== $user->representative?->id) {
            abort(403);
        }
    }
}
