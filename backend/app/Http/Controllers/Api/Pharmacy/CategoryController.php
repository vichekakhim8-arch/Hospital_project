<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Models\MedicineCategory;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CategoryController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $categories = MedicineCategory::withCount('medicines')
            ->when($request->search, fn ($q, $search) => $q->where('name', 'like', "%{$search}%"))
            ->orderBy('name')
            ->paginate($request->integer('per_page', 20));

        return $this->success($categories, 'Categories retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:medicine_categories,name'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', 'string', 'in:active,inactive'],
        ]);

        $category = MedicineCategory::create($data);

        return $this->success($category, 'Category created successfully', 201);
    }

    public function update(Request $request, MedicineCategory $category): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255', Rule::unique('medicine_categories', 'name')->ignore($category->id)],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', 'string', 'in:active,inactive'],
        ]);

        $category->update($data);

        return $this->success($category, 'Category updated successfully');
    }

    public function destroy(MedicineCategory $category): JsonResponse
    {
        if ($category->medicines()->exists()) {
            return $this->error('Cannot delete a category that has medicines.', 422);
        }

        $category->delete();

        return $this->success(null, 'Category deleted successfully');
    }
}