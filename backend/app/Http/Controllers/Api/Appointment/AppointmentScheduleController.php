<?php

namespace App\Http\Controllers\Api\Appointment;

use App\Http\Controllers\Controller;
use App\Http\Resources\DoctorResource;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use App\Services\AppointmentService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppointmentScheduleController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected AppointmentService $appointmentService)
    {
    }

    public function doctorSchedules(Request $request): JsonResponse
    {
        $doctorId = $request->integer('doctor_id');

        if (! $doctorId) {
            return $this->error('doctor_id is required.', 422);
        }

        $schedules = DoctorSchedule::where('doctor_id', $doctorId)->orderBy('day_of_week')->get();

        return $this->success($schedules, 'Doctor schedules retrieved successfully');
    }

    public function availableSlots(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'doctor_id' => ['required', 'integer', 'exists:doctors,id'],
            'date' => ['required', 'date'],
        ]);

        $slots = $this->appointmentService->availableSlots($validated['doctor_id'], $validated['date']);

        return $this->success($slots, 'Available time slots retrieved successfully');
    }

    public function doctorsByDepartment(Request $request): JsonResponse
    {
        $doctors = Doctor::with('department')
            ->where('status', 'active')
            ->when($request->department_id, fn ($q, $id) => $q->where('department_id', $id))
            ->orderBy('name')
            ->get();

        return $this->success(DoctorResource::collection($doctors), 'Doctors retrieved successfully');
    }
}