<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    use ApiResponseTrait;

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

        $users = $query
            ->when($request->search, fn ($q) => $q->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('email', 'like', "%{$request->search}%");
            }))
            ->when($request->role, fn ($q, $role) => $q->where('role', $role))
            ->orderBy('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success(UserResource::collection($users), 'Users retrieved successfully');
    }

    public function show(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminUser($user)) {
            return $this->notFound();
        }

        return $this->success(new UserResource($user->load('doctor', 'patient')), 'User retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);

        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminRole($data['role'])) {
            return $this->forbidden('The Super Admin role cannot be assigned.');
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => $data['role'],
        ]);

        return $this->success(new UserResource($user), 'User created successfully', 201);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminUser($user)) {
            return $this->notFound();
        }

        $data = $this->validated($request, $user);

        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminRole($data['role'])) {
            return $this->forbidden('The Super Admin role cannot be assigned.');
        }

        if ($user->isSuperAdmin() && $request->user()->id === $user->id && ! $this->isSuperAdminRole($data['role'])) {
            return $this->forbidden('You cannot demote your own Super Admin account.');
        }

        $user->name = $data['name'];
        $user->email = $data['email'];
        $user->role = $data['role'];

        if (! empty($data['password'])) {
            $user->password = Hash::make($data['password']);
        }

        $user->save();

        return $this->success(new UserResource($user), 'User updated successfully');
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        if (! $request->user()->isSuperAdmin() && $this->isSuperAdminUser($user)) {
            return $this->notFound();
        }

        if ($user->id === $request->user()->id) {
            return $this->forbidden('You cannot delete your own account.');
        }

        $user->delete();

        return $this->success(null, 'User deleted successfully');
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