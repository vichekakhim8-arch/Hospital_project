<?php

namespace App\Http\Controllers\Api\Appointment;

use App\Http\Controllers\Controller;
use App\Http\Requests\Appointment\BookAppointmentRequest;
use App\Http\Requests\Appointment\CancelAppointmentRequest;
use App\Http\Requests\Appointment\UpdateAppointmentRequest;
use App\Http\Resources\AppointmentResource;
use App\Models\Appointment;
use App\Services\AppointmentService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected AppointmentService $appointmentService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Appointment::with(['patient', 'doctor.department']);

        if ($request->user()->role === 'doctor') {
            $query->where('doctor_id', $request->user()->doctor?->id);
        } elseif ($request->user()->role === 'patient') {
            $patient = $request->user()->patient;
            $query->where('patient_id', $patient?->id);
        }

        $appointments = $query
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->doctor_id, fn ($q, $id) => $q->where('doctor_id', $id))
            ->when($request->patient_id, fn ($q, $id) => $q->where('patient_id', $id))
            ->when($request->date, fn ($q, $date) => $q->whereDate('appointment_date', $date))
            ->when($request->search, fn ($q, $search) => $q->whereHas('patient', fn ($p) => $p->where('name', 'like', "%{$search}%")))
            ->orderByDesc('appointment_date')
            ->orderByDesc('appointment_time')
            ->paginate($request->integer('per_page', 20));

        return $this->success(AppointmentResource::collection($appointments), 'Appointments retrieved successfully');
    }

    public function store(BookAppointmentRequest $request): JsonResponse
    {
        $data = $request->validated();

        if ($request->user()->role === 'patient') {
            $data['patient_id'] = $request->user()->patient?->id;
        }

        $appointment = $this->appointmentService->book($data);

        return $this->success(
            new AppointmentResource($appointment->load('patient', 'doctor')),
            'Appointment booked successfully',
            201
        );
    }

    public function show(Appointment $appointment): JsonResponse
    {
        $this->authorizeAccess($appointment);

        return $this->success(
            new AppointmentResource($appointment->load('patient', 'doctor.department')),
            'Appointment retrieved successfully'
        );
    }

    public function update(UpdateAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $this->authorizeAccess($appointment);

        $appointment = $this->appointmentService->reschedule($appointment, $request->validated());

        return $this->success(
            new AppointmentResource($appointment->load('patient', 'doctor')),
            'Appointment updated successfully'
        );
    }

    public function cancel(CancelAppointmentRequest $request, Appointment $appointment): JsonResponse
    {
        $this->authorizeAccess($appointment);

        $appointment = $this->appointmentService->cancel(
            $appointment,
            $request->validated()['reason'],
            $request->validated()['notes'] ?? null
        );

        return $this->success(
            new AppointmentResource($appointment->load('patient', 'doctor')),
            'Appointment cancelled successfully'
        );
    }

    public function destroy(Request $request, Appointment $appointment): JsonResponse
    {
        if (! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $appointment->delete();

        return $this->success(null, 'Appointment deleted successfully');
    }

    protected function authorizeAccess(Appointment $appointment): void
    {
        $user = auth()->user();

        if ($user->hasRole('admin', 'super-admin', 'receptionist')) {
            return;
        }

        if ($user->role === 'doctor' && $appointment->doctor_id === $user->doctor?->id) {
            return;
        }

        if ($user->role === 'patient' && $appointment->patient_id === $user->patient?->id) {
            return;
        }

        abort(403, 'Forbidden');
    }
}