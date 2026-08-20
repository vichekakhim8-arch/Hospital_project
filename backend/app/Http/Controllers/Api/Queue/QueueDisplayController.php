<?php

namespace App\Http\Controllers\Api\Queue;

use App\Http\Controllers\Controller;
use App\Models\Queue;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class QueueDisplayController extends Controller
{
    use ApiResponseTrait;

    public function display(Request $request): JsonResponse
    {
        $now = now()->toDateString();

        $queues = Queue::with('patient')
            ->whereDate('created_at', $now)
            ->whereIn('status', ['waiting', 'called', 'in_service'])
            ->orderBy('id')
            ->get();

        return $this->success([
            'now_serving' => $queues->where('status', 'in_service')->values(),
            'calling' => $queues->where('status', 'called')->values(),
            'waiting' => $queues->where('status', 'waiting')->values(),
        ], 'Queue display retrieved successfully');
    }
}