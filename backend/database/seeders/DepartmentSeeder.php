<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['name' => 'Cardiology', 'code' => 'CARD', 'description' => 'Diagnosis and treatment of heart conditions.', 'icon' => 'bi bi-heart-pulse', 'color' => '#e11d48'],
            ['name' => 'Pediatrics', 'code' => 'PED', 'description' => 'Medical care for infants, children and adolescents.', 'icon' => 'bi bi-emoji-smile', 'color' => '#f59e0b'],
            ['name' => 'Orthopedics', 'code' => 'ORT', 'description' => 'Treatment of the musculoskeletal system.', 'icon' => 'bi bi-person-walking', 'color' => '#10b981'],
            ['name' => 'Neurology', 'code' => 'NEU', 'description' => 'Diagnosis and treatment of nervous system disorders.', 'icon' => 'bi bi-cpu', 'color' => '#8b5cf6'],
            ['name' => 'General Medicine', 'code' => 'GEN', 'description' => 'Primary care for adults with general health concerns.', 'icon' => 'bi bi-clipboard2-pulse', 'color' => '#2563eb'],
            ['name' => 'Dermatology', 'code' => 'DERM', 'description' => 'Treatment of skin, hair and nail conditions.', 'icon' => 'bi bi-hand-index', 'color' => '#ec4899'],
            ['name' => 'Gynecology', 'code' => 'GYN', 'description' => 'Care for women\'s reproductive health.', 'icon' => 'bi bi-gender-female', 'color' => '#d946ef'],
            ['name' => 'Emergency', 'code' => 'EMG', 'description' => '24/7 emergency medical care.', 'icon' => 'bi bi-ambulance', 'color' => '#ef4444'],
        ];

        foreach ($departments as $department) {
            Department::firstOrCreate(['code' => $department['code']], $department);
        }
    }
}