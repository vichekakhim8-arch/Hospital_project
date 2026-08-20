<?php

namespace App\Http\Controllers\Api\Department;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DepartmentController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $departments = Department::withCount('doctors')
            ->when($request->search, fn ($q) => $q->where('name', 'like', "%{$request->search}%"))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 20));

        return $this->success($departments, 'Departments retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:20', 'unique:departments,code'],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string', 'max:100'],
            'color' => ['nullable', 'string', 'max:20'],
            'status' => ['sometimes', 'string', 'in:active,inactive'],
        ]);

        $department = Department::create($data);

        return $this->success($department, 'Department created successfully', 201);
    }

    public function show(Department $department): JsonResponse
    {
        return $this->success($department->load(['doctors' => fn ($q) => $q->where('status', 'active')]), 'Department retrieved successfully');
    }

    public function update(Request $request, Department $department): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'code' => ['sometimes', 'string', 'max:20', Rule::unique('departments', 'code')->ignore($department->id)],
            'description' => ['nullable', 'string'],
            'icon' => ['nullable', 'string', 'max:100'],
            'color' => ['nullable', 'string', 'max:20'],
            'status' => ['sometimes', 'string', 'in:active,inactive'],
        ]);

        $department->update($data);

        return $this->success($department, 'Department updated successfully');
    }

    public function destroy(Department $department): JsonResponse
    {
        if ($department->doctors()->exists()) {
            return $this->error('Cannot delete a department that has doctors assigned.', 422);
        }

        $department->delete();

        return $this->success(null, 'Department deleted successfully');
    }
}