<?php

namespace App\Http\Controllers\Api\Laboratory;

use App\Http\Controllers\Controller;
use App\Http\Requests\Laboratory\SubmitLabResultRequest;
use App\Models\LabResult;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class LabResultController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $query = LabResult::with(['patient', 'doctor', 'labTest', 'labRequest']);

        if ($request->user()->role === 'doctor') {
            $query->where('doctor_id', $request->user()->doctor?->id);
        } elseif ($request->user()->role === 'patient') {
            $query->where('patient_id', $request->user()->patient?->id);
        }

        $results = $query
            ->when($request->patient_id, fn ($q, $id) => $q->where('patient_id', $id))
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->search, fn ($q, $search) => $q->whereHas('patient', fn ($p) => $p->where('name', 'like', "%{$search}%")))
            ->orderByDesc('result_date')
            ->paginate($request->integer('per_page', 20));

        return $this->success($results, 'Lab results retrieved successfully');
    }

    public function submit(SubmitLabResultRequest $request, int $labRequestId): JsonResponse
    {
        $labRequest = \App\Models\LabRequest::with('patient')->findOrFail($labRequestId);

        $data = $request->validated();

        if ($request->hasFile('attachment')) {
            $data['attachment_path'] = $request->file('attachment')->store('lab-results', 'public');
        }

        $result = LabResult::updateOrCreate(
            ['lab_request_id' => $labRequest->id],
            [
                'patient_id' => $labRequest->patient_id,
                'doctor_id' => $labRequest->doctor_id,
                'lab_test_id' => $labRequest->lab_test_id,
                'result_data' => $data['result_data'],
                'result_date' => $data['result_date'],
                'status' => $data['status'] ?? 'completed',
                'notes' => $data['notes'] ?? null,
                'attachment_path' => $data['attachment_path'] ?? null,
            ]
        );

        $labRequest->update(['status' => 'completed']);

        return $this->success($result->load('patient', 'labTest'), 'Lab result submitted successfully', 201);
    }

    public function show(LabResult $result): JsonResponse
    {
        return $this->success($result->load('patient', 'doctor', 'labTest', 'labRequest'), 'Lab result retrieved successfully');
    }

    public function update(SubmitLabResultRequest $request, LabResult $result): JsonResponse
    {
        $data = $request->validated();

        if ($request->hasFile('attachment')) {
            if ($result->attachment_path) {
                Storage::disk('public')->delete($result->attachment_path);
            }
            $data['attachment_path'] = $request->file('attachment')->store('lab-results', 'public');
        }

        $result->update($data);

        return $this->success($result->load('patient', 'labTest'), 'Lab result updated successfully');
    }

    public function destroy(Request $request, LabResult $result): JsonResponse
    {
        if (! $request->user()->hasRole('admin', 'super-admin')) {
            return $this->forbidden();
        }

        $result->delete();

        return $this->success(null, 'Lab result deleted successfully');
    }
}