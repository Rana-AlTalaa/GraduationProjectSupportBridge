<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureInitialPasswordChanged
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (
            $user?->must_change_password
            && ! $request->is(
                'api/auth/change-initial-password',
                'api/auth/me',
                'api/auth/logout',
            )
        ) {
            return response()->json([
                'message' => 'يجب تغيير كلمة المرور الأولية قبل متابعة استخدام المنصة.',
                'must_change_password' => true,
            ], 428);
        }

        return $next($request);
    }
}