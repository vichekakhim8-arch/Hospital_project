<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\HospitalSetting;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HospitalSettingController extends Controller
{
    use ApiResponseTrait;

    public function index(): JsonResponse
    {
        $settings = HospitalSetting::orderBy('group')->orderBy('key')->get();

        return $this->success($settings, 'Hospital settings retrieved successfully');
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'settings' => ['required', 'array'],
            'settings.*.key' => ['required', 'string', 'max:100'],
            'settings.*.value' => ['nullable', 'string'],
            'settings.*.group' => ['sometimes', 'string', 'max:100'],
        ]);

        foreach ($data['settings'] as $setting) {
            HospitalSetting::set(
                $setting['key'],
                $setting['value'],
                $setting['group'] ?? 'general'
            );
        }

        return $this->success(HospitalSetting::orderBy('group')->orderBy('key')->get(), 'Hospital settings updated successfully');
    }
}