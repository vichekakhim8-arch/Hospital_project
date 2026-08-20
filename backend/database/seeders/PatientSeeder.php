<?php

namespace Database\Seeders;

use App\Models\Patient;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PatientSeeder extends Seeder
{
    public function run(): void
    {
        $patientUser = User::where('email', 'patient@smart-hospital.com')->first();

        Patient::firstOrCreate(
            ['email' => 'patient@smart-hospital.com'],
            [
                'user_id' => $patientUser?->id,
                'patient_number' => 'PTN-00001',
                'name' => 'David Patient',
                'phone' => '012 999 888',
                'date_of_birth' => '1990-05-15',
                'gender' => 'male',
                'blood_type' => 'O+',
                'address' => '123 Street, Phnom Penh',
                'emergency_contact' => '012 111 222',
                'weight' => 72.5,
                'height' => 175,
                'allergies' => 'Penicillin',
                'status' => 'active',
            ]
        );

        $extraPatients = [
            ['name' => 'Sophia Martinez', 'email' => 'sophia.martinez@example.com', 'phone' => '012 111 001', 'date_of_birth' => '1985-02-10', 'gender' => 'female', 'blood_type' => 'A+', 'address' => '456 Street, Phnom Penh'],
            ['name' => 'Liam Anderson', 'email' => 'liam.anderson@example.com', 'phone' => '012 111 002', 'date_of_birth' => '1978-11-23', 'gender' => 'male', 'blood_type' => 'B+', 'address' => '789 Street, Phnom Penh'],
            ['name' => 'Olivia Brown', 'email' => 'olivia.brown@example.com', 'phone' => '012 111 003', 'date_of_birth' => '1995-07-30', 'gender' => 'female', 'blood_type' => 'O-', 'address' => '321 Street, Phnom Penh'],
            ['name' => 'Noah Garcia', 'email' => 'noah.garcia@example.com', 'phone' => '012 111 004', 'date_of_birth' => '2000-01-05', 'gender' => 'male', 'blood_type' => 'AB+', 'address' => '654 Street, Phnom Penh'],
        ];

        foreach ($extraPatients as $index => $patient) {
            Patient::firstOrCreate(
                ['email' => $patient['email']],
                array_merge($patient, [
                    'patient_number' => 'PTN-000' . str_pad((string) ($index + 2), 2, '0', STR_PAD_LEFT),
                    'status' => 'active',
                ])
            );
        }
    }
}