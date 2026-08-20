<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\DoctorResource;
use App\Models\Department;
use App\Models\Doctor;
use App\Models\HealthArticle;
use App\Models\HospitalService;
use App\Models\HospitalSetting;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    use ApiResponseTrait;

    public function index(): JsonResponse
    {
        $keys = [
            'hospital_name', 'hospital_tagline', 'hospital_logo', 'hospital_phone',
            'hospital_email', 'hospital_address', 'hospital_hours', 'about_text',
        ];

        $settings = HospitalSetting::whereIn('key', $keys)->get()->pluck('value', 'key');

        return $this->success([
            'hospital' => $settings,
            'stats' => [
                'doctors' => Doctor::where('status', 'active')->count(),
                'departments' => Department::where('status', 'active')->count(),
                'services' => HospitalService::where('status', 'active')->count(),
                'articles' => HealthArticle::published()->count(),
            ],
            'departments' => Department::where('status', 'active')->orderBy('name')->limit(6)->get(),
            'doctors' => DoctorResource::collection(Doctor::with('department')->where('status', 'active')->orderBy('name')->limit(6)->get()),
            'services' => HospitalService::where('status', 'active')->orderBy('name')->get(),
            'articles' => HealthArticle::published()->orderByDesc('published_at')->limit(3)->get(),
        ], 'Home data retrieved successfully');
    }
}