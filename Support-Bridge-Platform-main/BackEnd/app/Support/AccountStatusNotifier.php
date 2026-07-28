<?php

namespace App\Support;

use App\Mail\AccountStatusChangedMail;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Throwable;

class AccountStatusNotifier
{
    private const STATUS_LABELS = [
        'ngo_verified' => 'موثق من المؤسسة',
        'platform_verified' => 'معتمد',
        'rejected' => 'مرفوض',
        'suspended' => 'موقوف',
        'pending' => 'قيد المراجعة',
        'active' => 'معتمد',
        'available' => 'متاح',
        'busy' => 'مشغول',
    ];

    private const EMAIL_STATUSES = [
        'ngo_verified',
        'platform_verified',
        'rejected',
        'suspended',
        'active',
    ];

    public static function notify(?User $user, string $entityLabel, string $status): void
    {
        if (! $user) {
            return;
        }

        $statusLabel = self::STATUS_LABELS[$status] ?? $status;
        $isWarning = in_array($status, ['rejected', 'suspended'], true);

        Notification::create([
            'user_id' => $user->id,
            'type' => $isWarning ? 'warning' : 'success',
            'title' => 'تحديث حالة '.$entityLabel,
            'body' => 'تم تحديث حالة '.$entityLabel.' إلى: '.$statusLabel,
        ]);

        if (! in_array($status, self::EMAIL_STATUSES, true) || ! filled($user->email)) {
            return;
        }

        try {
            Mail::to($user->email)->send(new AccountStatusChangedMail(
                $user->name,
                $entityLabel,
                $statusLabel,
            ));
        } catch (Throwable $exception) {
            report($exception);
        }
    }
}