<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $logs = AuditLog::with('user')
            ->when($request->search, fn ($q, $search) => $q->where(function ($q) use ($search) {
                $q->where('action', 'like', "%{$search}%")
                    ->orWhere('model_type', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
            }))
            ->when($request->action, fn ($q, $action) => $q->where('action', $action))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success($logs, 'Audit logs retrieved successfully');
    }
}