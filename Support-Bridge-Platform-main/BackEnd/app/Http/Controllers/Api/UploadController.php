<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Beneficiary;
use App\Models\Document;
use App\Models\FamilyMember;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class UploadController extends Controller
{
    public function profileImage(Request $request)
    {
        if ($request->filled('image_data')) {
            return $this->profileImageFromDataUrl($request);
        }

        $validated = $request->validate([
            'image' => ['required', 'file', 'mimetypes:image/jpeg,image/png,image/webp', 'max:5120'],
        ], [
            'image.required' => 'يرجى اختيار صورة شخصية.',
            'image.file' => 'الملف المرفوع غير صالح.',
            'image.mimetypes' => 'الصورة يجب أن تكون بصيغة JPG أو PNG أو WEBP.',
            'image.max' => 'حجم الصورة يجب ألا يتجاوز 5MB.',
        ]);

        $path = $validated['image']->store('profile-images', 'public');
        $absoluteUrl = $this->publicUrl($request, Storage::url($path));

        $request->user()->update(['avatar_url' => $absoluteUrl]);

        Audit::record($request, 'user.profile_image_uploaded', $request->user(), [
            'path' => $path,
        ]);

        return response()->json([
            'image' => $absoluteUrl,
            'avatar_url' => $absoluteUrl,
            'user' => $request->user()->fresh(),
        ]);
    }

    private function profileImageFromDataUrl(Request $request)
    {
        $validated = $request->validate([
            'image_data' => ['required', 'string'],
            'image_name' => ['nullable', 'string', 'max:255'],
        ]);

        if (! preg_match('/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/', $validated['image_data'], $matches)) {
            return response()->json([
                'message' => 'الصورة يجب أن تكون بصيغة JPG أو PNG أو WEBP.',
                'errors' => [
                    'image_data' => ['الصورة يجب أن تكون بصيغة JPG أو PNG أو WEBP.'],
                ],
            ], 422);
        }

        $binary = base64_decode($matches[2], true);

        if ($binary === false) {
            return response()->json([
                'message' => 'ملف الصورة غير صالح.',
                'errors' => [
                    'image_data' => ['ملف الصورة غير صالح.'],
                ],
            ], 422);
        }

        if (strlen($binary) > 5 * 1024 * 1024) {
            return response()->json([
                'message' => 'حجم الصورة يجب ألا يتجاوز 5MB.',
                'errors' => [
                    'image_data' => ['حجم الصورة يجب ألا يتجاوز 5MB.'],
                ],
            ], 422);
        }

        $extension = match ($matches[1]) {
            'image/png' => 'png',
            'image/webp' => 'webp',
            default => 'jpg',
        };

        $path = 'profile-images/'.Str::uuid().'.'.$extension;
        Storage::disk('public')->put($path, $binary);

        $absoluteUrl = $this->publicUrl($request, Storage::url($path));

        $request->user()->update(['avatar_url' => $absoluteUrl]);

        Audit::record($request, 'user.profile_image_uploaded', $request->user(), [
            'path' => $path,
            'source' => 'data_url',
            'original_name' => $validated['image_name'] ?? null,
        ]);

        return response()->json([
            'image' => $absoluteUrl,
            'avatar_url' => $absoluteUrl,
            'user' => $request->user()->fresh(),
        ]);
    }

    public function beneficiaryDocuments(Request $request)
    {
        $beneficiary = $this->beneficiaryFor($request);

        return response()->json([
            'documents' => $beneficiary->documents()
                ->latest()
                ->get()
                ->map(fn (Document $document): array => $this->documentPayload($request, $document)),
        ]);
    }

    public function beneficiaryDocument(Request $request)
    {
        if ($request->filled('file_data')) {
            return $this->beneficiaryDocumentFromDataUrl($request);
        }

        $validated = $request->validate([
            'file' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,gif,bmp,tif,tiff,avif,heic,heif,pdf', 'max:20480'],
            'type' => ['nullable', 'string', 'max:100'],
            'family_member_id' => ['nullable', 'integer', 'exists:family_members,id'],
        ], [
            'file.required' => 'يرجى اختيار ملف للرفع.',
            'file.file' => 'الملف المرفوع غير صالح.',
            'file.mimes' => 'الملف يجب أن يكون صورة أو PDF.',
            'file.max' => 'حجم الملف يجب ألا يتجاوز 20MB.',
        ]);

        $beneficiary = $this->beneficiaryFor($request);
        $familyMember = $this->familyMemberFor($beneficiary, $validated['family_member_id'] ?? null);
        $folder = $familyMember
            ? "beneficiary-documents/{$beneficiary->id}/family-members/{$familyMember->id}"
            : "beneficiary-documents/{$beneficiary->id}";
        $path = $validated['file']->store($folder, 'public');

        $document = $beneficiary->documents()->create([
            'type' => $validated['type'] ?? 'supporting_document',
            'family_member_id' => $familyMember?->id,
            'path' => Storage::url($path),
            'status' => 'pending',
        ]);

        Audit::record($request, 'beneficiary.document_uploaded', $document, [
            'beneficiary_id' => $beneficiary->id,
            'family_member_id' => $familyMember?->id,
            'path' => $path,
        ]);

        return response()->json($this->documentPayload($request, $document), 201);
    }

    private function beneficiaryDocumentFromDataUrl(Request $request)
    {
        $validated = $request->validate([
            'file_data' => ['required', 'string'],
            'file_name' => ['nullable', 'string', 'max:255'],
            'type' => ['nullable', 'string', 'max:100'],
            'family_member_id' => ['nullable', 'integer', 'exists:family_members,id'],
        ]);

        if (! preg_match('/^data:(image\/(?:jpeg|png|webp|gif|bmp|tiff|avif|heic|heif));base64,(.+)$/', $validated['file_data'], $matches)) {
            return response()->json([
                'message' => 'الملف يجب أن يكون صورة مدعومة.',
                'errors' => [
                    'file_data' => ['الملف يجب أن يكون صورة مدعومة.'],
                ],
            ], 422);
        }

        $binary = base64_decode($matches[2], true);

        if ($binary === false) {
            return response()->json([
                'message' => 'ملف الصورة غير صالح.',
                'errors' => [
                    'file_data' => ['ملف الصورة غير صالح.'],
                ],
            ], 422);
        }

        if (strlen($binary) > 20 * 1024 * 1024) {
            return response()->json([
                'message' => 'حجم الملف يجب ألا يتجاوز 20MB.',
                'errors' => [
                    'file_data' => ['حجم الملف يجب ألا يتجاوز 20MB.'],
                ],
            ], 422);
        }

        $extension = match ($matches[1]) {
            'image/png' => 'png',
            'image/webp' => 'webp',
            'image/gif' => 'gif',
            'image/bmp' => 'bmp',
            'image/tiff' => 'tiff',
            'image/avif' => 'avif',
            'image/heic' => 'heic',
            'image/heif' => 'heif',
            default => 'jpg',
        };

        $beneficiary = $this->beneficiaryFor($request);
        $familyMember = $this->familyMemberFor($beneficiary, $validated['family_member_id'] ?? null);
        $folder = $familyMember
            ? "beneficiary-documents/{$beneficiary->id}/family-members/{$familyMember->id}"
            : "beneficiary-documents/{$beneficiary->id}";
        $path = "{$folder}/".Str::uuid().'.'.$extension;

        Storage::disk('public')->put($path, $binary);

        $document = $beneficiary->documents()->create([
            'type' => $validated['type'] ?? 'supporting_document',
            'family_member_id' => $familyMember?->id,
            'path' => Storage::url($path),
            'status' => 'pending',
        ]);

        Audit::record($request, 'beneficiary.document_uploaded', $document, [
            'beneficiary_id' => $beneficiary->id,
            'family_member_id' => $familyMember?->id,
            'path' => $path,
            'source' => 'data_url',
            'original_name' => $validated['file_name'] ?? null,
        ]);

        return response()->json($this->documentPayload($request, $document), 201);
    }

    public function updateDocumentStatus(Request $request, Document $document)
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,approved,rejected'],
        ]);

        $document->forceFill([
            'status' => $validated['status'],
            'verified_by' => $validated['status'] === 'pending' ? null : $request->user()->id,
            'verified_at' => $validated['status'] === 'pending' ? null : now(),
        ])->save();

        Audit::record($request, 'document.status_updated', $document, [
            'status' => $document->status,
            'beneficiary_id' => $document->beneficiary_id,
            'family_member_id' => $document->family_member_id,
        ]);

        return response()->json($this->documentPayload($request, $document->fresh('familyMember')));
    }

    public function destroyBeneficiaryDocument(Request $request, Document $document)
    {
        $beneficiary = $this->beneficiaryFor($request);

        abort_unless($document->beneficiary_id === $beneficiary->id, 403);

        $storagePath = $this->storagePathFromPublicPath($document->path);

        Audit::record($request, 'beneficiary.document_deleted', $document, [
            'beneficiary_id' => $document->beneficiary_id,
            'family_member_id' => $document->family_member_id,
            'path' => $document->path,
        ]);

        $document->delete();

        if ($storagePath) {
            Storage::disk('public')->delete($storagePath);
        }

        return response()->noContent();
    }

    public function updateBeneficiaryDocument(Request $request, Document $document)
    {
        $beneficiary = $this->beneficiaryFor($request);

        abort_unless($document->beneficiary_id === $beneficiary->id, 403);

        $validated = $request->validate([
            'family_member_id' => ['nullable', 'integer', 'exists:family_members,id'],
            'type' => ['nullable', 'string', 'max:100'],
        ]);

        $familyMember = $this->familyMemberFor($beneficiary, $validated['family_member_id'] ?? null);

        $document->forceFill([
            'family_member_id' => $familyMember?->id,
            'type' => $validated['type'] ?? $document->type,
            'status' => 'pending',
            'verified_by' => null,
            'verified_at' => null,
        ])->save();

        Audit::record($request, 'beneficiary.document_updated', $document, [
            'beneficiary_id' => $document->beneficiary_id,
            'family_member_id' => $document->family_member_id,
            'type' => $document->type,
        ]);

        return response()->json($this->documentPayload($request, $document->fresh('familyMember')));
    }

    private function beneficiaryFor(Request $request): Beneficiary
    {
        if ($request->user()->role === User::ROLE_BENEFICIARY) {
            return Beneficiary::where('user_id', $request->user()->id)->firstOrFail();
        }

        return Beneficiary::findOrFail($request->integer('beneficiary_id'));
    }

    private function familyMemberFor(Beneficiary $beneficiary, ?int $familyMemberId): ?FamilyMember
    {
        if (! $familyMemberId) {
            return null;
        }

        return $beneficiary->familyMembers()->findOrFail($familyMemberId);
    }

    private function documentPayload(Request $request, Document $document): array
    {
        $document->loadMissing('familyMember');
        $extension = strtolower(pathinfo($document->path, PATHINFO_EXTENSION));

        return [
            'id' => $document->id,
            'type' => $document->type,
            'owner_type' => $document->family_member_id ? 'family_member' : 'beneficiary',
            'family_member_id' => $document->family_member_id,
            'family_member_name' => $document->familyMember?->full_name,
            'name' => basename($document->path),
            'path' => $document->path,
            'file_url' => $this->publicUrl($request, $document->path),
            'status' => $document->status,
            'badge' => $this->statusLabel($document->status),
            'color' => $this->statusColor($document->status),
            'uploaded_at' => optional($document->created_at)->toDateTimeString(),
            'verified_at' => optional($document->verified_at)->toDateTimeString(),
            'is_image' => in_array($extension, ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'avif', 'heic', 'heif'], true),
            'is_pdf' => $extension === 'pdf',
        ];
    }

    private function publicUrl(Request $request, string $path): string
    {
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return rtrim($request->getSchemeAndHttpHost(), '/').'/'.ltrim($path, '/');
    }

    private function storagePathFromPublicPath(?string $path): ?string
    {
        if (! $path) {
            return null;
        }

        $parsedPath = parse_url($path, PHP_URL_PATH) ?: $path;

        if (! str_starts_with($parsedPath, '/storage/')) {
            return null;
        }

        return ltrim(substr($parsedPath, strlen('/storage/')), '/');
    }

    private function statusLabel(string $status): string
    {
        return match ($status) {
            'approved' => 'تم الرفع',
            'rejected' => 'مرفوض',
            default => 'جاري المراجعة',
        };
    }

    private function statusColor(string $status): string
    {
        return match ($status) {
            'approved' => 'bg-green-500',
            'rejected' => 'bg-red-500',
            default => 'bg-orange-500',
        };
    }
}
