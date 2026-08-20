<?php

namespace App\Http\Controllers\Api\Public;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;

class DepartmentController extends Controller
{
    use ApiResponseTrait;

    public function index(): JsonResponse
    {
        $departments = Department::withCount('doctors')
            ->where('status', 'active')
            ->orderBy('name')
            ->get();

        return $this->success($departments, 'Departments retrieved successfully');
    }

    public function show(Department $department): JsonResponse
    {
        return $this->success(
            $department->load(['doctors' => fn ($q) => $q->where('status', 'active')]),
            'Department retrieved successfully'
        );
    }
}