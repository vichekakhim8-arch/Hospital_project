<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Models\StockTransaction;
use App\Services\PharmacyService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StockController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected PharmacyService $pharmacyService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $transactions = StockTransaction::with(['medicine', 'creator'])
            ->when($request->medicine_id, fn ($q, $id) => $q->where('medicine_id', $id))
            ->when($request->type, fn ($q, $type) => $q->where('type', $type))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success($transactions, 'Stock transactions retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'medicine_id' => ['required', 'integer', 'exists:medicines,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'unit_price' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $medicine = $this->pharmacyService->addStock(
            $data['medicine_id'],
            $data['quantity'],
            $data['unit_price'] ?? null,
            $data['notes'] ?? null
        );

        return $this->success([
            'medicine' => $medicine,
            'stock_quantity' => $medicine->stock_quantity,
        ], 'Stock added successfully', 201);
    }
}