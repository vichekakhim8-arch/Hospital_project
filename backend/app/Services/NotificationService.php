<?php

namespace App\Services;

use App\Models\Appointment;
use App\Models\Invoice;
use App\Models\Notification;
use App\Models\Payment;
use App\Models\Queue;

class NotificationService
{
    public function create(int $userId, string $title, string $message, string $type = 'info', ?array $data = null): Notification
    {
        return Notification::create([
            'user_id' => $userId,
            'title' => $title,
            'message' => $message,
            'type' => $type,
            'data' => $data,
        ]);
    }

    public function appointmentCreated(Appointment $appointment): void
    {
        $this->create(
            $appointment->patient->user_id,
            'Appointment created',
            "Your appointment with Dr. {$appointment->doctor->name} is booked for {$appointment->appointment_date} at {$appointment->appointment_time}.",
            'success',
            ['appointment_id' => $appointment->id]
        );
    }

    public function appointmentCancelled(Appointment $appointment): void
    {
        if ($appointment->patient->user_id) {
            $this->create(
                $appointment->patient->user_id,
                'Appointment cancelled',
                "Your appointment with Dr. {$appointment->doctor->name} on {$appointment->appointment_date} has been cancelled.",
                'danger',
                ['appointment_id' => $appointment->id]
            );
        }
    }

    public function queueCreated(Queue $queue): void
    {
        if ($queue->patient->user_id) {
            $this->create(
                $queue->patient->user_id,
                'Queue ticket issued',
                "Your queue number is {$queue->queue_number}. Please wait for your turn.",
                'info',
                ['queue_id' => $queue->id]
            );
        }
    }

    public function queueCalled(Queue $queue): void
    {
        if ($queue->patient->user_id) {
            $this->create(
                $queue->patient->user_id,
                'Queue called',
                "Queue number {$queue->queue_number} is now being called. Please proceed.",
                'warning',
                ['queue_id' => $queue->id]
            );
        }
    }

    public function paymentReceived(Invoice $invoice, Payment $payment): void
    {
        if ($invoice->patient->user_id) {
            $this->create(
                $invoice->patient->user_id,
                'Payment received',
                "Payment of {$payment->amount} for invoice {$invoice->invoice_number} was received.",
                'success',
                ['invoice_id' => $invoice->id]
            );
        }
    }
}