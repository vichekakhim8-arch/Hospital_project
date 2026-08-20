<?php

namespace App\Http\Controllers\Api\Medical;

use App\Http\Controllers\Controller;
use App\Models\VitalSign;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VitalSignController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $vitals = VitalSign::with('patient')
            ->when($request->patient_id, fn ($q, $id) => $q->where('patient_id', $id))
            ->orderByDesc('recorded_at')
            ->paginate($request->integer('per_page', 20));

        return $this->success($vitals, 'Vital signs retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'blood_pressure' => ['nullable', 'string', 'max:20'],
            'heart_rate' => ['nullable', 'string', 'max:20'],
            'temperature' => ['nullable', 'numeric', 'min:20', 'max:50'],
            'respiratory_rate' => ['nullable', 'string', 'max:20'],
            'oxygen_saturation' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'weight' => ['nullable', 'numeric', 'min:0', 'max:500'],
            'height' => ['nullable', 'numeric', 'min:0', 'max:300'],
            'notes' => ['nullable', 'string'],
        ]);

        $data['doctor_id'] = $request->user()->doctor?->id;
        $data['recorded_at'] = now();

        $vital = VitalSign::create($data);

        return $this->success($vital->load('patient'), 'Vital signs recorded successfully', 201);
    }

    public function update(Request $request, VitalSign $vital): JsonResponse
    {
        $data = $request->validate([
            'blood_pressure' => ['nullable', 'string', 'max:20'],
            'heart_rate' => ['nullable', 'string', 'max:20'],
            'temperature' => ['nullable', 'numeric', 'min:20', 'max:50'],
            'respiratory_rate' => ['nullable', 'string', 'max:20'],
            'oxygen_saturation' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'weight' => ['nullable', 'numeric', 'min:0', 'max:500'],
            'height' => ['nullable', 'numeric', 'min:0', 'max:300'],
            'notes' => ['nullable', 'string'],
        ]);

        $vital->update($data);

        return $this->success($vital, 'Vital signs updated successfully');
    }

    public function destroy(Request $request, VitalSign $vital): JsonResponse
    {
        if (! $request->user()->hasRole('admin', 'super-admin', 'nurse')) {
            return $this->forbidden();
        }

        $vital->delete();

        return $this->success(null, 'Vital signs deleted successfully');
    }
}