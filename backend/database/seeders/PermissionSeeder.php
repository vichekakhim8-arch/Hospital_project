<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            ['name' => 'manage-users', 'group' => 'users', 'description' => 'Create, update and delete users'],
            ['name' => 'manage-roles', 'group' => 'users', 'description' => 'Create, update and delete roles'],
            ['name' => 'manage-permissions', 'group' => 'users', 'description' => 'Create, update and delete permissions'],
            ['name' => 'manage-departments', 'group' => 'hospital', 'description' => 'Manage departments'],
            ['name' => 'manage-doctors', 'group' => 'hospital', 'description' => 'Manage doctors'],
            ['name' => 'manage-patients', 'group' => 'hospital', 'description' => 'Manage patients'],
            ['name' => 'manage-appointments', 'group' => 'appointments', 'description' => 'Manage appointments'],
            ['name' => 'manage-medical-records', 'group' => 'medical', 'description' => 'Manage medical records'],
            ['name' => 'manage-pharmacy', 'group' => 'pharmacy', 'description' => 'Manage pharmacy operations'],
            ['name' => 'manage-laboratory', 'group' => 'laboratory', 'description' => 'Manage laboratory operations'],
            ['name' => 'manage-billing', 'group' => 'billing', 'description' => 'Manage billing and payments'],
            ['name' => 'view-reports', 'group' => 'reports', 'description' => 'View system reports'],
            ['name' => 'view-audit-logs', 'group' => 'system', 'description' => 'View audit logs'],
            ['name' => 'manage-hospitals', 'group' => 'system', 'description' => 'Manage hospital settings'],
            ['name' => 'manage-backups', 'group' => 'system', 'description' => 'Manage system backups'],
        ];

        foreach ($permissions as $permission) {
            Permission::firstOrCreate(['name' => $permission['name']], $permission);
        }

        $all = Permission::pluck('id')->all();
        $admin = Role::where('name', 'admin')->first();
        $admin?->permissions()->syncWithoutDetaching($all);

        $doctor = Role::where('name', 'doctor')->first();
        $doctor?->permissions()->syncWithoutDetaching(
            Permission::whereIn('name', ['manage-appointments', 'manage-medical-records'])->pluck('id')->all()
        );
    }
}