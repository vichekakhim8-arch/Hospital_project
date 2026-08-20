<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Http\Requests\Pharmacy\CreateMedicineRequest;
use App\Http\Requests\Pharmacy\UpdateMedicineRequest;
use App\Http\Resources\MedicineResource;
use App\Models\Medicine;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicineController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $medicines = Medicine::with(['category', 'supplier'])
            ->when($request->search, fn ($q, $search) => $q->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('generic_name', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%");
            }))
            ->when($request->category_id, fn ($q, $id) => $q->where('category_id', $id))
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->low_stock, fn ($q) => $q->whereColumn('stock_quantity', '<=', 'reorder_level'))
            ->when($request->sort_by, fn ($q, $sort) => $q->orderBy($sort, $request->sort_order ?? 'asc'), fn ($q) => $q->orderBy('name'))
            ->paginate($request->integer('per_page', 20));

        return $this->success(MedicineResource::collection($medicines), 'Medicines retrieved successfully');
    }

    public function store(CreateMedicineRequest $request): JsonResponse
    {
        $medicine = Medicine::create($request->validated());

        return $this->success(new MedicineResource($medicine->load('category')), 'Medicine created successfully', 201);
    }

    public function show(Medicine $medicine): JsonResponse
    {
        return $this->success(new MedicineResource($medicine->load('category', 'supplier')), 'Medicine retrieved successfully');
    }

    public function update(UpdateMedicineRequest $request, Medicine $medicine): JsonResponse
    {
        $medicine->update($request->validated());

        return $this->success(new MedicineResource($medicine->load('category')), 'Medicine updated successfully');
    }

    public function destroy(Medicine $medicine): JsonResponse
    {
        if ($medicine->pharmacySaleItems()->exists()) {
            return $this->error('Cannot delete a medicine that has sales.', 422);
        }

        $medicine->delete();

        return $this->success(null, 'Medicine deleted successfully');
    }
}