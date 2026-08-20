<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Http\Resources\AppointmentResource;
use App\Models\Patient;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientHistoryController extends Controller
{
    use ApiResponseTrait;

    protected function currentPatient(): ?Patient
    {
        $user = auth()->user();

        if (! $user) {
            return null;
        }

        return $user->patient ?? Patient::where('email', $user->email)->first();
    }

    public function appointments(Request $request): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        $appointments = $patient->appointments()
            ->with('doctor.department')
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->orderByDesc('appointment_date')
            ->paginate($request->integer('per_page', 20));

        return $this->success(AppointmentResource::collection($appointments), 'Appointments retrieved successfully');
    }

    public function medicalHistory(): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        $records = $patient->medicalRecords()
            ->with(['doctor', 'diagnoses'])
            ->orderByDesc('record_date')
            ->get();

        return $this->success($records, 'Medical history retrieved successfully');
    }

    public function prescriptions(): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        $prescriptions = $patient->prescriptions()
            ->with(['doctor', 'items.medicine'])
            ->orderByDesc('prescription_date')
            ->get();

        return $this->success($prescriptions, 'Prescriptions retrieved successfully');
    }

    public function labResults(): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        $results = $patient->labResults()
            ->with(['labTest', 'labRequest'])
            ->orderByDesc('result_date')
            ->get();

        return $this->success($results, 'Lab results retrieved successfully');
    }

    public function billing(): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        $invoices = $patient->invoices()
            ->with('payments')
            ->orderByDesc('invoice_date')
            ->get();

        return $this->success([
            'invoices' => $invoices,
            'total_billed' => $invoices->whereNotIn('status', ['draft', 'cancelled'])->sum('total'),
            'total_paid' => $invoices->whereNotIn('status', ['draft', 'cancelled'])->sum('amount_paid'),
            'outstanding' => max(0, $invoices->whereNotIn('status', ['draft', 'cancelled'])->sum('total') - $invoices->whereNotIn('status', ['draft', 'cancelled'])->sum('amount_paid')),
        ], 'Billing history retrieved successfully');
    }

    public function queue(): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        $queue = $patient->queues()
            ->with('doctor')
            ->whereIn('status', ['waiting', 'called', 'in_service'])
            ->orderByDesc('id')
            ->get();

        return $this->success($queue, 'Queue status retrieved successfully');
    }
}