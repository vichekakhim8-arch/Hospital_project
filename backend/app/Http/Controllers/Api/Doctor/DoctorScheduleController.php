<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Doctor\UpdateScheduleRequest;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DoctorScheduleController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request, ?Doctor $doctor = null): JsonResponse
    {
        $doctorId = $doctor?->id ?? $request->user()->doctor?->id;

        if (! $doctorId) {
            return $this->error('No doctor profile found for this account.', 404);
        }

        $schedules = DoctorSchedule::where('doctor_id', $doctorId)->orderBy('day_of_week')->get();

        return $this->success($schedules, 'Doctor schedules retrieved successfully');
    }

    public function store(UpdateScheduleRequest $request): JsonResponse
    {
        $doctorId = $request->user()->doctor?->id;

        if (! $doctorId) {
            return $this->error('No doctor profile found for this account.', 404);
        }

        $data = $request->validated();

        $schedule = DoctorSchedule::updateOrCreate(
            ['doctor_id' => $doctorId, 'day_of_week' => $data['day_of_week']],
            $data
        );

        return $this->success($schedule, 'Schedule saved successfully', 201);
    }

    public function update(UpdateScheduleRequest $request, DoctorSchedule $schedule): JsonResponse
    {
        if ($request->user()->doctor?->id !== $schedule->doctor_id && ! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $schedule->update($request->validated());

        return $this->success($schedule, 'Schedule updated successfully');
    }

    public function destroy(Request $request, DoctorSchedule $schedule): JsonResponse
    {
        if ($request->user()->doctor?->id !== $schedule->doctor_id && ! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $schedule->delete();

        return $this->success(null, 'Schedule deleted successfully');
    }
}