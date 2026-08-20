<?php

namespace App\Http\Controllers\Api\Medical;

use App\Http\Controllers\Controller;
use App\Models\Prescription;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PrescriptionController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $query = Prescription::with(['patient', 'doctor', 'items']);

        if ($request->user()->role === 'doctor') {
            $query->where('doctor_id', $request->user()->doctor?->id);
        }

        $prescriptions = $query
            ->when($request->patient_id, fn ($q, $id) => $q->where('patient_id', $id))
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->orderByDesc('prescription_date')
            ->paginate($request->integer('per_page', 20));

        return $this->success($prescriptions, 'Prescriptions retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'doctor_id' => ['nullable', 'integer', 'exists:doctors,id'],
            'medical_record_id' => ['nullable', 'integer', 'exists:medical_records,id'],
            'prescription_date' => ['sometimes', 'date'],
            'status' => ['sometimes', 'string', 'in:active,completed,cancelled'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.medicine_id' => ['nullable', 'integer', 'exists:medicines,id'],
            'items.*.medicine_name' => ['required_without:items.*.medicine_id', 'string', 'max:255'],
            'items.*.dosage' => ['nullable', 'string', 'max:100'],
            'items.*.frequency' => ['nullable', 'string', 'max:100'],
            'items.*.duration' => ['nullable', 'string', 'max:100'],
            'items.*.instructions' => ['nullable', 'string'],
            'items.*.quantity' => ['sometimes', 'integer', 'min:1'],
        ]);

        $data['doctor_id'] = $data['doctor_id'] ?? $request->user()->doctor?->id;
        $data['prescription_date'] = $data['prescription_date'] ?? now()->toDateString();

        $items = $data['items'];
        unset($data['items']);

        $prescription = Prescription::create($data);
        $prescription->items()->createMany($items);

        return $this->success($prescription->load('patient', 'doctor', 'items'), 'Prescription created successfully', 201);
    }

    public function show(Prescription $prescription): JsonResponse
    {
        $this->authorizeAccess($prescription);

        return $this->success($prescription->load('patient', 'doctor', 'items.medicine'), 'Prescription retrieved successfully');
    }

    public function update(Request $request, Prescription $prescription): JsonResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', 'string', 'in:active,completed,cancelled'],
            'notes' => ['nullable', 'string'],
        ]);

        $prescription->update($data);

        return $this->success($prescription->load('items'), 'Prescription updated successfully');
    }

    public function destroy(Request $request, Prescription $prescription): JsonResponse
    {
        if (! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $prescription->delete();

        return $this->success(null, 'Prescription deleted successfully');
    }

    protected function authorizeAccess(Prescription $prescription): void
    {
        $user = auth()->user();

        if ($user->hasRole('admin', 'super-admin', 'pharmacy')) {
            return;
        }

        if ($user->role === 'doctor' && $prescription->doctor_id === $user->doctor?->id) {
            return;
        }

        if ($user->role === 'patient' && $prescription->patient_id === $user->patient?->id) {
            return;
        }

        abort(403, 'Forbidden');
    }
}