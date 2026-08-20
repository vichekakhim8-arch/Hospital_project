<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\DoctorResource;
use App\Models\Doctor;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $doctors = Doctor::with('department')
            ->where('status', 'active')
            ->when($request->department_id, fn ($q, $id) => $q->where('department_id', $id))
            ->when($request->search, fn ($q, $search) => $q->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('specialization', 'like', "%{$search}%");
            }))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 12));

        return $this->success(DoctorResource::collection($doctors), 'Doctors retrieved successfully');
    }

    public function show(Doctor $doctor): JsonResponse
    {
        return $this->success(
            new DoctorResource($doctor->load('department', 'schedules')),
            'Doctor retrieved successfully'
        );
    }
}