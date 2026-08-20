<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DoctorSeeder extends Seeder
{
    public function run(): void
    {
        $departments = Department::all()->keyBy('code');

        $doctors = [
            [
                'name' => 'Dr. Sarah Johnson', 'email' => 'doctor@smart-hospital.com', 'phone' => '012 345 678',
                'specialization' => 'Cardiologist', 'department' => 'CARD', 'license_number' => 'LIC-1001',
                'experience_years' => 15, 'consultation_fee' => 50, 'bio' => 'Senior cardiologist specializing in heart failure and preventive cardiology.',
            ],
            [
                'name' => 'Dr. Michael Patel', 'email' => 'michael.patel@smart-hospital.com', 'phone' => '012 345 679',
                'specialization' => 'Pediatrician', 'department' => 'PED', 'license_number' => 'LIC-1002',
                'experience_years' => 10, 'consultation_fee' => 40, 'bio' => 'Pediatrician focused on child development and adolescent health.',
            ],
            [
                'name' => 'Dr. Emily Rodriguez', 'email' => 'emily.rodriguez@smart-hospital.com', 'phone' => '012 345 680',
                'specialization' => 'Orthopedic Surgeon', 'department' => 'ORT', 'license_number' => 'LIC-1003',
                'experience_years' => 12, 'consultation_fee' => 60, 'bio' => 'Orthopedic surgeon specializing in joint replacement and sports injuries.',
            ],
            [
                'name' => 'Dr. David Kim', 'email' => 'david.kim@smart-hospital.com', 'phone' => '012 345 681',
                'specialization' => 'Neurologist', 'department' => 'NEU', 'license_number' => 'LIC-1004',
                'experience_years' => 18, 'consultation_fee' => 70, 'bio' => 'Neurologist with expertise in stroke care and epilepsy management.',
            ],
            [
                'name' => 'Dr. Lisa Nguyen', 'email' => 'lisa.nguyen@smart-hospital.com', 'phone' => '012 345 682',
                'specialization' => 'General Physician', 'department' => 'GEN', 'license_number' => 'LIC-1005',
                'experience_years' => 8, 'consultation_fee' => 30, 'bio' => 'General physician providing comprehensive primary care services.',
            ],
            [
                'name' => 'Dr. James Wilson', 'email' => 'james.wilson@smart-hospital.com', 'phone' => '012 345 683',
                'specialization' => 'Dermatologist', 'department' => 'DERM', 'license_number' => 'LIC-1006',
                'experience_years' => 9, 'consultation_fee' => 45, 'bio' => 'Dermatologist treating skin conditions and performing cosmetic procedures.',
            ],
        ];

        $scheduleData = [
            1 => ['start' => '09:00', 'end' => '17:00'],
            2 => ['start' => '09:00', 'end' => '17:00'],
            3 => ['start' => '10:00', 'end' => '18:00'],
            4 => ['start' => '09:00', 'end' => '16:00'],
            5 => ['start' => '08:00', 'end' => '16:00'],
            6 => ['start' => '10:00', 'end' => '17:00'],
        ];

        foreach ($doctors as $i => $doc) {
            $user = User::where('email', $doc['email'])->first();

            if (! $user) {
                $user = User::create([
                    'name' => $doc['name'],
                    'email' => $doc['email'],
                    'password' => Hash::make('doctor123'),
                    'role' => 'doctor',
                ]);
            }

            $doctor = Doctor::firstOrCreate(
                ['email' => $doc['email']],
                [
                    'user_id' => $user->id,
                    'department_id' => $departments[$doc['department']]->id,
                    'name' => $doc['name'],
                    'phone' => $doc['phone'],
                    'specialization' => $doc['specialization'],
                    'license_number' => $doc['license_number'],
                    'experience_years' => $doc['experience_years'],
                    'consultation_fee' => $doc['consultation_fee'],
                    'bio' => $doc['bio'],
                ]
            );

            $schedule = $scheduleData[$i] ?? ['start' => '09:00', 'end' => '17:00'];

            foreach (range(1, 5) as $day) {
                DoctorSchedule::firstOrCreate(
                    ['doctor_id' => $doctor->id, 'day_of_week' => $day],
                    [
                        'start_time' => $schedule['start'],
                        'end_time' => $schedule['end'],
                        'max_patients' => 20,
                        'status' => 'available',
                    ]
                );
            }
        }
    }
}