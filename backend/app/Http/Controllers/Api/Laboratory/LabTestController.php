<?php

namespace App\Http\Controllers\Api\Laboratory;

use App\Http\Controllers\Controller;
use App\Models\LabTest;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LabTestController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $tests = LabTest::query()
            ->when($request->search, fn ($q, $search) => $q->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%");
            }))
            ->when($request->category, fn ($q, $category) => $q->where('category', $category))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 20));

        return $this->success($tests, 'Lab tests retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:20', 'unique:lab_tests,code'],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'turnaround_time' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'string', 'in:active,inactive'],
        ]);

        $test = LabTest::create($data);

        return $this->success($test, 'Lab test created successfully', 201);
    }

    public function update(Request $request, LabTest $test): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'code' => ['sometimes', 'string', 'max:20', Rule::unique('lab_tests', 'code')->ignore($test->id)],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'price' => ['sometimes', 'numeric', 'min:0'],
            'turnaround_time' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', 'string', 'in:active,inactive'],
        ]);

        $test->update($data);

        return $this->success($test, 'Lab test updated successfully');
    }

    public function destroy(LabTest $test): JsonResponse
    {
        $test->delete();

        return $this->success(null, 'Lab test deleted successfully');
    }
}