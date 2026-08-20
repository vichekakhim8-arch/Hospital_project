<?php

namespace App\Http\Controllers\Api\Queue;

use App\Http\Controllers\Controller;
use App\Models\HospitalSetting;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QueueSettingController extends Controller
{
    use ApiResponseTrait;

    public function index(): JsonResponse
    {
        $settings = HospitalSetting::where('group', 'queue')->get()->pluck('value', 'key');

        return $this->success($settings, 'Queue settings retrieved successfully');
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'prefix' => ['sometimes', 'string', 'max:10'],
            'interval_minutes' => ['sometimes', 'integer', 'min:1', 'max:120'],
        ]);

        foreach ($data as $key => $value) {
            HospitalSetting::set($key, (string) $value, 'queue');
        }

        return $this->success(HospitalSetting::where('group', 'queue')->get()->pluck('value', 'key'), 'Queue settings updated successfully');
    }
}