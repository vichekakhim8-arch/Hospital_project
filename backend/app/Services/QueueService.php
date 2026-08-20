<?php

namespace App\Services;

use App\Models\Queue;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class QueueService
{
    /**
     * Create a queue entry with a generated queue number.
     */
    public function createQueue(array $data): Queue
    {
        return DB::transaction(function () use ($data) {
            $queueNumber = $this->generateQueueNumber(Carbon::today());

            $queue = Queue::create([
                'patient_id' => $data['patient_id'],
                'doctor_id' => $data['doctor_id'] ?? null,
                'appointment_id' => $data['appointment_id'] ?? null,
                'queue_number' => $queueNumber,
                'status' => 'waiting',
                'notes' => $data['notes'] ?? null,
            ]);

            app(NotificationService::class)->queueCreated($queue);

            return $queue;
        });
    }

    /**
     * Move a queue entry through its status lifecycle.
     */
    public function updateStatus(Queue $queue, string $status): Queue
    {
        if (! in_array($status, Queue::STATUSES, true)) {
            throw ValidationException::withMessages([
                'status' => ['The selected status is invalid.'],
            ]);
        }

        $now = now();

        $updates = ['status' => $status];

        switch ($status) {
            case 'called':
                $updates['called_at'] = $queue->called_at ?? $now;
                break;
            case 'in_service':
                $updates['started_at'] = $queue->started_at ?? $now;
                break;
            case 'completed':
                $updates['completed_at'] = $now;
                break;
            case 'cancelled':
                $updates['cancelled_at'] = $now;
                break;
        }

        $queue->update($updates);

        if ($status === 'called') {
            app(NotificationService::class)->queueCalled($queue);
        }

        return $queue;
    }

    /**
     * Generate the next queue number for a given day.
     */
    protected function generateQueueNumber(Carbon $date): string
    {
        $last = Queue::whereDate('created_at', $date->toDateString())
            ->orderByDesc('id')
            ->first();

        $next = $last ? ((int) substr($last->queue_number, -3)) + 1 : 1;

        return 'Q' . $date->format('ymd') . '-' . str_pad((string) $next, 3, '0', STR_PAD_LEFT);
    }
}