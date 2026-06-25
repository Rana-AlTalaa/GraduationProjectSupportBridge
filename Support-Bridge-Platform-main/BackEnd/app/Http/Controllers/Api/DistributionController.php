<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AidDistribution;
use App\Models\AidProject;
use App\Models\DistributionAttempt;
use App\Models\Notification;
use App\Models\QrCode;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DistributionController extends Controller
{
    public function validateQr(Request $request)
    {
        $validated = $request->validate($this->distributionRules(validateOnly: true));

        $result = $this->validateScan(
            $request,
            $validated['project_id'],
            $validated['qr_token'],
            $validated['device_session'] ?? null,
            false,
            $validated['beneficiary_id'] ?? null,
        );

        return response()->json(
            $result['valid'] ? $this->successfulScanPayload($result) : $result,
            $result['valid'] ? 200 : 422,
        );
    }

    public function confirm(Request $request)
    {
        $validated = $request->validate($this->distributionRules());

        return DB::transaction(function () use ($request, $validated) {
            $scan = $this->validateScan(
                $request,
                $validated['project_id'],
                $validated['qr_token'],
                $validated['device_session'] ?? null,
                true,
                $validated['beneficiary_id'] ?? null,
            );

            if (! $scan['valid']) {
                return response()->json($scan, 422);
            }

            $distribution = $this->createConfirmedDistribution($request, $validated, $scan);

            return response()->json([
                ...$this->successfulScanPayload($scan),
                'confirmed' => true,
                'distribution' => $distribution->loadMissing(['beneficiary', 'project']),
            ], 201);
        });
    }

    private function distributionRules(bool $validateOnly = false): array
    {
        $rules = [
            'project_id' => ['required', 'exists:aid_projects,id'],
            'qr_token' => ['required', 'uuid'],
            'beneficiary_id' => ['nullable', 'exists:beneficiaries,id'],
            'device_session' => ['nullable', 'string'],
        ];

        if ($validateOnly) {
            return $rules;
        }

        return [
            ...$rules,
            'proof_photo' => ['nullable', 'image', 'max:5120'],
            'proof_photo_path' => ['nullable', 'string'],
            'signature_path' => ['nullable', 'string'],
            'gps_latitude' => ['nullable', 'numeric'],
            'gps_longitude' => ['nullable', 'numeric'],
        ];
    }

    private function successfulScanPayload(array $scan): array
    {
        return [
            'valid' => true,
            'beneficiary' => $scan['beneficiary']->fresh(),
            'project' => $scan['project']->fresh(),
        ];
    }

    private function createConfirmedDistribution(Request $request, array $validated, array $scan): AidDistribution
    {
        $proofPhotoPath = $request->file('proof_photo')
            ? Storage::url($request->file('proof_photo')->store('distribution-proofs', 'public'))
            : ($validated['proof_photo_path'] ?? null);

        $distribution = AidDistribution::create([
            'aid_project_id' => $validated['project_id'],
            'beneficiary_id' => $scan['beneficiary']['id'],
            'representative_id' => $request->user()->representative->id,
            'status' => 'confirmed',
            'proof_photo_path' => $proofPhotoPath,
            'signature_path' => $validated['signature_path'] ?? null,
            'gps_latitude' => $validated['gps_latitude'] ?? null,
            'gps_longitude' => $validated['gps_longitude'] ?? null,
            'delivered_at' => now(),
        ]);

        DistributionAttempt::create([
            'aid_project_id' => $validated['project_id'],
            'beneficiary_id' => $scan['beneficiary']['id'],
            'representative_id' => $request->user()->representative->id,
            'qr_token' => $validated['qr_token'],
            'result' => 'success',
            'device_session' => $validated['device_session'] ?? null,
        ]);

        if ($scan['beneficiary']->user_id) {
            Notification::create([
                'user_id' => $scan['beneficiary']->user_id,
                'type' => 'distribution_confirmation',
                'title' => 'Distribution confirmed',
                'body' => "Your aid receipt was confirmed for project {$scan['project']->name}.",
            ]);
        }

        $this->markProjectAsCompletedIfFulfilled($request, $scan['project']);
        Audit::record($request, 'distribution.confirmed', $distribution);

        return $distribution;
    }

    private function markProjectAsCompletedIfFulfilled(Request $request, AidProject $project): void
    {
        $assignmentCount = $project->assignments()->count();
        $distributionCount = $project->distributions()->count();

        if ($assignmentCount === 0 || $distributionCount < $assignmentCount || $project->status === 'completed') {
            return;
        }

        $project->update(['status' => 'completed']);

        Audit::record($request, 'aid_project.completed', $project, [
            'assignment_count' => $assignmentCount,
            'distribution_count' => $distributionCount,
        ]);
    }

    private function validateScan(
        Request $request,
        int $projectId,
        string $qrToken,
        ?string $deviceSession,
        bool $lock = false,
        ?int $expectedBeneficiaryId = null,
    ): array
    {
        $qrQuery = QrCode::query()->with('beneficiary');

        if ($lock) {
            $qrQuery->lockForUpdate();
        }

        $qrCode = $qrQuery->where('token', $qrToken)->first();
        $project = AidProject::findOrFail($projectId);
        $representative = $request->user()->representative;

        $failure = function (string $reason, ?int $beneficiaryId = null) use ($projectId, $qrToken, $deviceSession, $representative) {
            DistributionAttempt::create([
                'aid_project_id' => $projectId,
                'beneficiary_id' => $beneficiaryId,
                'representative_id' => $representative?->id,
                'qr_token' => $qrToken,
                'result' => 'failed',
                'reason' => $reason,
                'device_session' => $deviceSession,
            ]);

            return ['valid' => false, 'reason' => $reason];
        };

        if (! $representative || $project->representative_id !== $representative->id) {
            return $failure('representative_not_assigned_to_project');
        }

        if (! $qrCode || ! $qrCode->active || ($qrCode->expires_at && $qrCode->expires_at->isPast())) {
            return $failure('invalid_or_expired_qr');
        }

        $beneficiary = $qrCode->beneficiary;

        if ($expectedBeneficiaryId && $beneficiary->id !== $expectedBeneficiaryId) {
            return $failure('beneficiary_mismatch', $beneficiary->id);
        }

        if ($beneficiary->status === 'suspended') {
            return $failure('beneficiary_suspended', $beneficiary->id);
        }

        if ($beneficiary->status !== 'platform_verified') {
            return $failure('beneficiary_not_platform_verified', $beneficiary->id);
        }

        $isAssigned = $project->assignments()
            ->where('beneficiary_id', $beneficiary->id)
            ->exists();

        if (! $isAssigned) {
            return $failure('beneficiary_not_eligible_for_project', $beneficiary->id);
        }

        $alreadyDistributed = AidDistribution::where('aid_project_id', $project->id)
            ->where('beneficiary_id', $beneficiary->id)
            ->exists();

        if ($alreadyDistributed) {
            return $failure('duplicate_distribution', $beneficiary->id);
        }

        return [
            'valid' => true,
            'beneficiary' => $beneficiary,
            'project' => $project,
        ];
    }
}
