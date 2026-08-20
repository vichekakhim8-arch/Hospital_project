<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['name' => 'super-admin', 'description' => 'Full system access'],
            ['name' => 'admin', 'description' => 'Hospital administration'],
            ['name' => 'doctor', 'description' => 'Medical doctors'],
            ['name' => 'nurse', 'description' => 'Nursing staff'],
            ['name' => 'pharmacy', 'description' => 'Pharmacy staff'],
            ['name' => 'receptionist', 'description' => 'Front desk staff'],
            ['name' => 'lab-technician', 'description' => 'Laboratory staff'],
            ['name' => 'billing', 'description' => 'Billing staff'],
            ['name' => 'patient', 'description' => 'Registered patients'],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(['name' => $role['name']], $role);
        }
    }
}