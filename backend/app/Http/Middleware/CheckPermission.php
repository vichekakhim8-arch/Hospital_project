<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    /**
     * Permissions resolved to the roles that are allowed to perform them.
     * Unknown permissions default to Super Admin only (fail closed).
     *
     * @var array<string, array<int, string>>
     */
    protected const ROLE_BY_PERMISSION = [
        'super-admin' => ['super-admin'],
        'manage-users' => ['admin', 'super-admin'],
        'manage-roles' => ['admin', 'super-admin'],
        'manage-permissions' => ['admin', 'super-admin'],
        'manage-hospitals' => ['super-admin'],
        'manage-backups' => ['super-admin'],
        'view-audit-logs' => ['super-admin'],
    ];

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  ...$permissions
     */
    public function handle(Request $request, Closure $next, string ...$permissions): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Unauthenticated.'], 401);
        }

        foreach ($permissions as $permission) {
            $roles = self::ROLE_BY_PERMISSION[$permission] ?? ['super-admin'];

            if ($user->hasRole($roles)) {
                return $next($request);
            }
        }

        return response()->json(['message' => 'Forbidden: you do not have the required permission.'], 403);
    }
}