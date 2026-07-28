<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! in_array($user->role, $roles, true)) {
            abort(403, 'لا تملك صلاحية تنفيذ هذا الإجراء بالحساب الحالي.');
        }

        if ($user->status !== 'active') {
            abort(403, 'الحساب الحالي غير فعال.');
        }

        return $next($request);
    }
}
