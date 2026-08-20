<?php

namespace App\Http\Controllers\Api\Medical;

use App\Http\Controllers\Controller;
use App\Models\MedicalRecord;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicalRecordController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $query = MedicalRecord::with(['patient', 'doctor']);

        if ($request->user()->role === 'doctor') {
            $query->where('doctor_id', $request->user()->doctor?->id);
        }

        $records = $query
            ->when($request->patient_id, fn ($q, $id) => $q->where('patient_id', $id))
            ->when($request->search, fn ($q, $search) => $q->whereHas('patient', fn ($p) => $p->where('name', 'like', "%{$search}%")))
            ->orderByDesc('record_date')
            ->paginate($request->integer('per_page', 20));

        return $this->success($records, 'Medical records retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'doctor_id' => ['nullable', 'integer', 'exists:doctors,id'],
            'appointment_id' => ['nullable', 'integer', 'exists:appointments,id'],
            'record_date' => ['sometimes', 'date'],
            'title' => ['required', 'string', 'max:255'],
            'diagnosis_summary' => ['nullable', 'string'],
            'symptoms' => ['nullable', 'string'],
            'treatment_plan' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $data['doctor_id'] = $data['doctor_id'] ?? $request->user()->doctor?->id;
        $data['record_date'] = $data['record_date'] ?? now()->toDateString();

        $record = MedicalRecord::create($data);

        return $this->success($record->load('patient', 'doctor'), 'Medical record created successfully', 201);
    }

    public function show(MedicalRecord $record): JsonResponse
    {
        $this->authorizeAccess($record);

        return $this->success($record->load(['patient', 'doctor', 'diagnoses', 'prescriptions']), 'Medical record retrieved successfully');
    }

    public function update(Request $request, MedicalRecord $record): JsonResponse
    {
        $this->authorizeAccess($record);

        $data = $request->validate([
            'doctor_id' => ['nullable', 'integer', 'exists:doctors,id'],
            'appointment_id' => ['nullable', 'integer', 'exists:appointments,id'],
            'record_date' => ['sometimes', 'date'],
            'title' => ['sometimes', 'string', 'max:255'],
            'diagnosis_summary' => ['nullable', 'string'],
            'symptoms' => ['nullable', 'string'],
            'treatment_plan' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
        ]);

        $record->update($data);

        return $this->success($record->load('patient', 'doctor'), 'Medical record updated successfully');
    }

    public function destroy(Request $request, MedicalRecord $record): JsonResponse
    {
        if (! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $record->delete();

        return $this->success(null, 'Medical record deleted successfully');
    }

    protected function authorizeAccess(MedicalRecord $record): void
    {
        $user = auth()->user();

        if ($user->hasRole('admin', 'super-admin', 'nurse')) {
            return;
        }

        if ($user->role === 'doctor' && $record->doctor_id === $user->doctor?->id) {
            return;
        }

        if ($user->role === 'patient' && $record->patient_id === $user->patient?->id) {
            return;
        }

        abort(403, 'Forbidden');
    }
}