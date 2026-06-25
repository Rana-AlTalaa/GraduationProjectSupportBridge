<?php

namespace App\Support;

use App\Models\Representative;
use App\Models\User;

class OtpCodeResolver
{
    public static function forUserEmail(?string $email): string
    {
        $normalizedEmail = self::normalizeEmail($email);

        if ($normalizedEmail === '') {
            return self::defaultCode();
        }

        $user = User::query()
            ->select(['id', 'email'])
            ->whereRaw('LOWER(email) = ?', [$normalizedEmail])
            ->with('representative:id,user_id,otp_code')
            ->first();

        if (filled($user?->representative?->otp_code)) {
            return $user->representative->otp_code;
        }

        return self::fallbackForEmail($normalizedEmail);
    }

    public static function forRepresentative(?Representative $representative): string
    {
        if (! $representative) {
            return self::defaultCode();
        }

        if (filled($representative->otp_code)) {
            return $representative->otp_code;
        }

        $email = $representative->relationLoaded('user')
            ? $representative->user?->email
            : $representative->user()->value('email');

        return self::fallbackForEmail($email);
    }

    private static function fallbackForEmail(?string $email): string
    {
        $normalizedEmail = self::normalizeEmail($email);
        $mappedCodes = config('auth.demo_otp_codes', []);

        if ($normalizedEmail === '') {
            return self::defaultCode();
        }

        return $mappedCodes[$normalizedEmail] ?? self::defaultCode();
    }

    private static function defaultCode(): string
    {
        return config('auth.demo_otp_code', '12345');
    }

    private static function normalizeEmail(?string $email): string
    {
        return strtolower(trim((string) $email));
    }
}
