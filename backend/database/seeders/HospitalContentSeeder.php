<?php

namespace Database\Seeders;

use App\Models\HealthArticle;
use App\Models\HospitalService;
use App\Models\HospitalSetting;
use Illuminate\Database\Seeder;

class HospitalContentSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['key' => 'hospital_name', 'value' => 'Smart Care Hospital', 'group' => 'general'],
            ['key' => 'hospital_tagline', 'value' => 'Advanced healthcare, personalized for you', 'group' => 'general'],
            ['key' => 'hospital_phone', 'value' => '+855 23 000 000', 'group' => 'contact'],
            ['key' => 'hospital_email', 'value' => 'info@smartcare-hospital.com', 'group' => 'contact'],
            ['key' => 'hospital_address', 'value' => '123 Preah Monivong Blvd, Phnom Penh, Cambodia', 'group' => 'contact'],
            ['key' => 'hospital_hours', 'value' => 'Open 24 hours / 7 days', 'group' => 'contact'],
            ['key' => 'about_text', 'value' => 'Smart Care Hospital is a modern healthcare facility committed to providing world-class medical services to the community.', 'group' => 'general'],
        ];

        foreach ($settings as $setting) {
            HospitalSetting::firstOrCreate(['key' => $setting['key']], $setting);
        }

        $services = [
            ['name' => 'Emergency Care', 'description' => '24/7 emergency medical services with rapid response teams.', 'icon' => 'bi bi-ambulance'],
            ['name' => 'Outpatient Services', 'description' => 'Consultations, diagnostics and treatment without overnight stay.', 'icon' => 'bi bi-clipboard2-pulse'],
            ['name' => 'Inpatient Care', 'description' => 'Comfortable wards with round-the-clock nursing care.', 'icon' => 'bi bi-hospital'],
            ['name' => 'Diagnostic Imaging', 'description' => 'X-Ray, CT, MRI and ultrasound services by certified radiologists.', 'icon' => 'bi bi-heart-pulse'],
            ['name' => 'Laboratory Services', 'description' => 'Full-service lab with quick turnaround for all test types.', 'icon' => 'bi bi-eyedropper'],
            ['name' => 'Pharmacy', 'description' => 'On-site pharmacy stocked with quality medications.', 'icon' => 'bi bi-capsule'],
            ['name' => 'Health Checkup Packages', 'description' => 'Comprehensive preventive health screening programs.', 'icon' => 'bi bi-clipboard-check'],
            ['name' => 'Ambulance Service', 'description' => 'Fully equipped ambulances available around the clock.', 'icon' => 'bi bi-truck'],
        ];

        foreach ($services as $service) {
            HospitalService::firstOrCreate(['name' => $service['name']], $service);
        }

        $articles = [
            [
                'title' => '5 Heart-Healthy Habits to Start Today',
                'slug' => 'heart-healthy-habits',
                'excerpt' => 'Simple lifestyle changes that can dramatically improve your cardiovascular health.',
                'content' => 'Maintaining a healthy heart starts with small daily habits. Regular exercise, a balanced diet low in saturated fats, stress management, adequate sleep, and routine checkups form the foundation of cardiovascular wellness.',
                'author' => 'Dr. Sarah Johnson',
                'image' => '',
                'category' => 'Health Tips',
                'status' => 'published',
                'published_at' => now()->subDays(5),
            ],
            [
                'title' => 'Understanding Your Blood Test Results',
                'slug' => 'understanding-blood-test-results',
                'excerpt' => 'A guide to common blood test markers and what they mean for your health.',
                'content' => 'Blood tests provide vital insights into your health. Key markers include hemoglobin for anemia, glucose for diabetes risk, and cholesterol levels for heart health. Always discuss results with your doctor.',
                'author' => 'Dr. David Kim',
                'image' => '',
                'category' => 'Health Education',
                'status' => 'published',
                'published_at' => now()->subDays(12),
            ],
            [
                'title' => 'Nutrition Guide for Growing Children',
                'slug' => 'nutrition-guide-for-children',
                'excerpt' => 'Essential nutrients every child needs for healthy growth and development.',
                'content' => 'Children need a balanced mix of proteins, carbohydrates, healthy fats, vitamins and minerals. Encourage fruits, vegetables, whole grains and adequate hydration. Limit sugary drinks and processed snacks.',
                'author' => 'Dr. Michael Patel',
                'image' => '',
                'category' => 'Child Health',
                'status' => 'published',
                'published_at' => now()->subDays(20),
            ],
        ];

        foreach ($articles as $article) {
            HealthArticle::firstOrCreate(['slug' => $article['slug']], $article);
        }
    }
}