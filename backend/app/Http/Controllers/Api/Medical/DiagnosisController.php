<?php

namespace App\Http\Controllers\Api\Medical;

use App\Http\Controllers\Controller;
use App\Models\Diagnosis;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DiagnosisController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $query = Diagnosis::with(['patient', 'doctor']);

        if ($request->user()->role === 'doctor') {
            $query->where('doctor_id', $request->user()->doctor?->id);
        }

        $diagnoses = $query
            ->when($request->patient_id, fn ($q, $id) => $q->where('patient_id', $id))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success($diagnoses, 'Diagnoses retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'medical_record_id' => ['nullable', 'integer', 'exists:medical_records,id'],
            'doctor_id' => ['nullable', 'integer', 'exists:doctors,id'],
            'diagnosis_code' => ['nullable', 'string', 'max:50'],
            'diagnosis_name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'severity' => ['sometimes', 'string', 'in:mild,moderate,severe,critical'],
            'status' => ['sometimes', 'string', 'in:active,resolved'],
        ]);

        $data['doctor_id'] = $data['doctor_id'] ?? $request->user()->doctor?->id;

        $diagnosis = Diagnosis::create($data);

        return $this->success($diagnosis->load('patient', 'doctor'), 'Diagnosis created successfully', 201);
    }

    public function update(Request $request, Diagnosis $diagnosis): JsonResponse
    {
        $data = $request->validate([
            'diagnosis_code' => ['nullable', 'string', 'max:50'],
            'diagnosis_name' => ['sometimes', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'severity' => ['sometimes', 'string', 'in:mild,moderate,severe,critical'],
            'status' => ['sometimes', 'string', 'in:active,resolved'],
        ]);

        $diagnosis->update($data);

        return $this->success($diagnosis, 'Diagnosis updated successfully');
    }

    public function destroy(Request $request, Diagnosis $diagnosis): JsonResponse
    {
        if (! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $diagnosis->delete();

        return $this->success(null, 'Diagnosis deleted successfully');
    }
}