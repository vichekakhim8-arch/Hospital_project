<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AppointmentService
{
    /**
     * Book an appointment, preventing double booking.
     *
     * @throws ValidationException
     */
    public function book(array $data): Appointment
    {
        $doctor = Doctor::findOrFail($data['doctor_id']);
        $date = Carbon::parse($data['appointment_date']);
        $time = Carbon::parse($data['appointment_time']);

        $this->assertDoctorAvailable($doctor, $date, $time);
        $this->assertSlotFree($data['doctor_id'], $date, $time, null);

        $appointment = DB::transaction(function () use ($data, $date, $time) {
            return Appointment::create([
                'patient_id' => $data['patient_id'],
                'doctor_id' => $data['doctor_id'],
                'appointment_date' => $date->toDateString(),
                'appointment_time' => $time->format('H:i'),
                'status' => 'pending',
                'reason' => $data['reason'] ?? null,
                'notes' => $data['notes'] ?? null,
            ]);
        });

        app(NotificationService::class)->appointmentCreated($appointment);

        return $appointment;
    }

    /**
     * Reschedule an appointment, preventing double booking.
     *
     * @throws ValidationException
     */
    public function reschedule(Appointment $appointment, array $data): Appointment
    {
        if ($appointment->status === 'cancelled') {
            throw ValidationException::withMessages([
                'appointment' => ['A cancelled appointment cannot be rescheduled.'],
            ]);
        }

        $doctorId = $data['doctor_id'] ?? $appointment->doctor_id;
        $date = Carbon::parse($data['appointment_date'] ?? $appointment->appointment_date);
        $time = Carbon::parse($data['appointment_time'] ?? $appointment->appointment_time);

        $doctor = Doctor::findOrFail($doctorId);

        $this->assertDoctorAvailable($doctor, $date, $time);
        $this->assertSlotFree($doctorId, $date, $time, $appointment->id);

        $appointment->update([
            'doctor_id' => $doctorId,
            'appointment_date' => $date->toDateString(),
            'appointment_time' => $time->format('H:i'),
            'status' => $data['status'] ?? $appointment->status,
            'reason' => $data['reason'] ?? $appointment->reason,
            'notes' => $data['notes'] ?? $appointment->notes,
        ]);

        return $appointment;
    }

    /**
     * Cancel an appointment.
     */
    public function cancel(Appointment $appointment, string $reason, ?string $notes = null): Appointment
    {
        $appointment->update([
            'status' => 'cancelled',
            'cancellation_reason' => $reason,
            'notes' => $notes ?? $appointment->notes,
            'cancelled_at' => now(),
        ]);

        $appointment->queue()?->update(['status' => 'cancelled']);

        app(NotificationService::class)->appointmentCancelled($appointment);

        return $appointment;
    }

    /**
     * Generate the list of available time slots for a doctor on a given date.
     *
     * @return array<int, string>
     */
    public function availableSlots(int $doctorId, string $date): array
    {
        $dateObj = Carbon::parse($date);
        $schedule = DoctorSchedule::where('doctor_id', $doctorId)
            ->where('day_of_week', $dateObj->dayOfWeek)
            ->where('status', 'available')
            ->first();

        if (! $schedule) {
            return [];
        }

        $start = Carbon::parse($schedule->start_time);
        $end = Carbon::parse($schedule->end_time);
        $maxPatients = $schedule->max_patients ?: 20;

        $bookedTimes = Appointment::where('doctor_id', $doctorId)
            ->where('appointment_date', $dateObj->toDateString())
            ->whereIn('status', ['pending', 'confirmed'])
            ->pluck('appointment_time')
            ->map(fn ($t) => Carbon::parse($t)->format('H:i'))
            ->flip();

        $slots = [];
        $cursor = $start->copy();

        while ($cursor->lt($end)) {
            $slot = $cursor->format('H:i');
            $slotCount = 0;

            for ($i = 0; $i < 2 && $cursor->lt($end); $i++) {
                $cursor->addMinutes(30);
                $slotCount++;
            }

            if (! isset($bookedTimes[$slot]) && $slotCount <= $maxPatients) {
                $slots[] = $slot;
            }
        }

        return $slots;
    }

    /**
     * Assert that the doctor works on the given date/time.
     *
     * @throws ValidationException
     */
    protected function assertDoctorAvailable(Doctor $doctor, Carbon $date, Carbon $time): void
    {
        $schedule = DoctorSchedule::where('doctor_id', $doctor->id)
            ->where('day_of_week', $date->dayOfWeek)
            ->where('status', 'available')
            ->first();

        if (! $schedule) {
            throw ValidationException::withMessages([
                'appointment_date' => ['The doctor is not available on the selected date.'],
            ]);
        }

        if ($time->lt(Carbon::parse($schedule->start_time)) || $time->gte(Carbon::parse($schedule->end_time))) {
            throw ValidationException::withMessages([
                'appointment_time' => ['The selected time is outside the doctor\'s working hours.'],
            ]);
        }
    }

    /**
     * Assert that the time slot is not already booked.
     *
     * @throws ValidationException
     */
    protected function assertSlotFree(int $doctorId, Carbon $date, Carbon $time, ?int $ignoreAppointmentId): void
    {
        $exists = Appointment::where('doctor_id', $doctorId)
            ->where('appointment_date', $date->toDateString())
            ->where('appointment_time', $time->format('H:i'))
            ->whereIn('status', ['pending', 'confirmed'])
            ->when($ignoreAppointmentId, fn ($q) => $q->where('id', '!=', $ignoreAppointmentId))
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages([
                'appointment_time' => ['The selected time slot is already booked.'],
            ]);
        }
    }
}