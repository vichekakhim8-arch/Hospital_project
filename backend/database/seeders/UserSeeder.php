<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            ['name' => 'Super Admin', 'email' => 'superadmin@smart-hospital.com', 'password' => 'superadmin123', 'role' => 'super-admin'],
            ['name' => 'Administrator', 'email' => 'admin@smart-hospital.com', 'password' => 'admin123', 'role' => 'admin'],
            ['name' => 'Dr. Sarah Johnson', 'email' => 'doctor@smart-hospital.com', 'password' => 'doctor123', 'role' => 'doctor'],
            ['name' => 'Nurse Emily Davis', 'email' => 'nurse@smart-hospital.com', 'password' => 'nurse123', 'role' => 'nurse'],
            ['name' => 'Pharmacist Alex Chen', 'email' => 'pharmacy@smart-hospital.com', 'password' => 'pharmacy123', 'role' => 'pharmacy'],
            ['name' => 'Receptionist Mia Torres', 'email' => 'receptionist@smart-hospital.com', 'password' => 'reception123', 'role' => 'receptionist'],
            ['name' => 'Lab Technician John Kim', 'email' => 'lab@smart-hospital.com', 'password' => 'lab123', 'role' => 'lab-technician'],
            ['name' => 'Billing Officer Anna Lee', 'email' => 'billing@smart-hospital.com', 'password' => 'billing123', 'role' => 'billing'],
            ['name' => 'David Patient', 'email' => 'patient@smart-hospital.com', 'password' => 'patient123', 'role' => 'patient'],
        ];

        foreach ($users as $user) {
            User::firstOrCreate(
                ['email' => $user['email']],
                [
                    'name' => $user['name'],
                    'password' => Hash::make($user['password']),
                    'role' => $user['role'],
                ]
            );
        }
    }
}