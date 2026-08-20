<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Http\Requests\Pharmacy\CreateSaleRequest;
use App\Http\Resources\SaleResource;
use App\Models\PharmacySale;
use App\Services\PharmacyService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PharmacySaleController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected PharmacyService $pharmacyService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $sales = PharmacySale::with(['items.medicine', 'patient', 'cashier'])
            ->when($request->search, fn ($q, $search) => $q->where('invoice_number', 'like', "%{$search}%"))
            ->when($request->payment_method, fn ($q, $method) => $q->where('payment_method', $method))
            ->when($request->date, fn ($q, $date) => $q->whereDate('created_at', $date))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success(SaleResource::collection($sales), 'Sales retrieved successfully');
    }

    public function store(CreateSaleRequest $request): JsonResponse
    {
        $sale = $this->pharmacyService->createSale($request->validated());

        return $this->success(new SaleResource($sale), 'Sale completed successfully', 201);
    }

    public function show(PharmacySale $sale): JsonResponse
    {
        return $this->success(new SaleResource($sale->load('items.medicine', 'patient', 'cashier')), 'Sale retrieved successfully');
    }
}