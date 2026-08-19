<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * Roles a normal Admin may assign to users.
     * The Super Admin role is intentionally absent.
     */
    protected const ASSIGNABLE_ROLES = [
        'admin',
        'doctor',
        'nurse',
        'pharmacy',
        'receptionist',
        'lab-technician',
        'patient',
    ];

    public function index(Request $request): JsonResponse
    {
        $query = User::query();

        if (! $request->user()->isSuperAdmin()) {
            $query->whereNotIn('role', User::SUPER_ADMIN_ROLES);
        }

        return response()->json($query->orderBy('id')->get(['id', 'name', 'email', 'role', 'created_at']));
    }

    public function show(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminUser($user)) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        return response()->json($user->only(['id', 'name', 'email', 'role', 'created_at']));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);

        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminRole($data['role'])) {
            return response()->json(['message' => 'Forbidden: the Super Admin role cannot be assigned.'], 403);
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
        ]);

        return response()->json($user->only(['id', 'name', 'email', 'role', 'created_at']), 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminUser($user)) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        $data = $this->validated($request, $user);

        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminRole($data['role'])) {
            return response()->json(['message' => 'Forbidden: the Super Admin role cannot be assigned.'], 403);
        }

        if ($user->isSuperAdmin() && $request->user()->id === $user->id && ! $this->isSuperAdminRole($data['role'])) {
            return response()->json(['message' => 'Forbidden: you cannot demote your own Super Admin account.'], 403);
        }

        $user->name = $data['name'];
        $user->email = $data['email'];
        $user->role = $data['role'];

        if (! empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }

        $user->save();

        return response()->json($user->only(['id', 'name', 'email', 'role', 'created_at']));
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminUser($user)) {
            return response()->json(['message' => 'Not found.'], 404);
        }

        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Forbidden: you cannot delete your own account.'], 403);
        }

        $user->delete();

        return response()->json(['message' => 'User deleted.']);
    }

    protected function validated(Request $request, ?User $user = null): array
    {
        $allowedRoles = self::ASSIGNABLE_ROLES;

        if ($request->user()->isSuperAdmin()) {
            $allowedRoles = array_merge($allowedRoles, User::SUPER_ADMIN_ROLES);
        }

        return $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user?->id),
            ],
            'password' => [$user ? 'nullable' : 'required', 'string', 'min:6'],
            'role' => ['required', 'string', Rule::in($allowedRoles)],
        ]);
    }

    protected function isSuperAdminRole(string $role): bool
    {
        return in_array(strtolower($role), User::SUPER_ADMIN_ROLES, true);
    }

    protected function isSuperAdminUser(User $user): bool
    {
        return $user->isSuperAdmin();
    }
}