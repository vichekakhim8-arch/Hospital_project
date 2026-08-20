<?php

namespace App\Http\Controllers\Api\Laboratory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Laboratory\CreateLabRequestRequest;
use App\Http\Requests\Laboratory\UpdateLabRequestRequest;
use App\Models\LabRequest;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LabRequestController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $query = LabRequest::with(['patient', 'doctor', 'labTest', 'result']);

        if ($request->user()->role === 'doctor') {
            $query->where('doctor_id', $request->user()->doctor?->id);
        } elseif ($request->user()->role === 'patient') {
            $query->where('patient_id', $request->user()->patient?->id);
        }

        $requests = $query
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->priority, fn ($q, $priority) => $q->where('priority', $priority))
            ->when($request->patient_id, fn ($q, $id) => $q->where('patient_id', $id))
            ->when($request->search, fn ($q, $search) => $q->whereHas('patient', fn ($p) => $p->where('name', 'like', "%{$search}%")))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success($requests, 'Lab requests retrieved successfully');
    }

    public function store(CreateLabRequestRequest $request): JsonResponse
    {
        $data = $request->validated();

        $data['request_number'] = 'LRQ-' . strtoupper(uniqid());
        $data['doctor_id'] = $data['doctor_id'] ?? $request->user()->doctor?->id;
        $data['requested_date'] = $data['requested_date'] ?? now()->toDateString();

        $labRequest = LabRequest::create($data);

        return $this->success($labRequest->load('patient', 'labTest'), 'Lab request created successfully', 201);
    }

    public function show(LabRequest $labRequest): JsonResponse
    {
        $this->authorizeAccess($labRequest);

        return $this->success($labRequest->load('patient', 'doctor', 'labTest', 'result'), 'Lab request retrieved successfully');
    }

    public function update(UpdateLabRequestRequest $request, LabRequest $labRequest): JsonResponse
    {
        $labRequest->update($request->validated());

        return $this->success($labRequest->load('patient', 'labTest'), 'Lab request updated successfully');
    }

    public function destroy(Request $request, LabRequest $labRequest): JsonResponse
    {
        if (! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $labRequest->delete();

        return $this->success(null, 'Lab request deleted successfully');
    }

    protected function authorizeAccess(LabRequest $labRequest): void
    {
        $user = auth()->user();

        if ($user->hasRole('admin', 'super-admin', 'receptionist')) {
            return;
        }

        if ($user->role === 'doctor' && $labRequest->doctor_id === $user->doctor?->id) {
            return;
        }

        if ($user->role === 'patient' && $labRequest->patient_id === $user->patient?->id) {
            return;
        }

        abort(403, 'Forbidden');
    }
}