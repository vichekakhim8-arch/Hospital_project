<?php

namespace App\Http\Controllers\Api\Queue;

use App\Http\Controllers\Controller;
use App\Models\Queue;
use App\Services\QueueService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QueueController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected QueueService $queueService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Queue::with(['patient', 'doctor']);

        if ($request->user()->role === 'doctor') {
            $query->where('doctor_id', $request->user()->doctor?->id);
        } elseif ($request->user()->role === 'patient') {
            $query->where('patient_id', $request->user()->patient?->id);
        }

        $queues = $query
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->date, fn ($q, $date) => $q->whereDate('created_at', $date))
            ->orderByRaw("FIELD(status, 'waiting', 'called', 'in_service', 'completed', 'cancelled')")
            ->orderBy('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success($queues, 'Queue retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'doctor_id' => ['nullable', 'integer', 'exists:doctors,id'],
            'appointment_id' => ['nullable', 'integer', 'exists:appointments,id'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $queue = $this->queueService->createQueue($data);

        return $this->success($queue->load('patient'), 'Queue entry created successfully', 201);
    }

    public function updateStatus(Request $request, Queue $queue): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'string', 'in:waiting,called,in_service,completed,cancelled'],
        ]);

        $queue = $this->queueService->updateStatus($queue, $data['status']);

        return $this->success($queue->load('patient'), 'Queue status updated successfully');
    }

    public function next(Request $request): JsonResponse
    {
        $doctorId = $request->user()->doctor?->id;

        $next = Queue::with('patient')
            ->where('status', 'waiting')
            ->when($doctorId, fn ($q) => $q->where('doctor_id', $doctorId))
            ->orderBy('id')
            ->first();

        if (! $next) {
            return $this->success(null, 'No patients waiting in the queue');
        }

        return $this->success($next, 'Next patient retrieved successfully');
    }
}