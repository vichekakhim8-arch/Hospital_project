<?php

namespace App\Http\Controllers\Api\Pharmacy;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PharmacyPaymentController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $payments = Payment::with(['patient', 'pharmacySale'])
            ->when($request->pharmacy_sale_id, fn ($q, $id) => $q->where('pharmacy_sale_id', $id))
            ->when($request->payment_method, fn ($q, $method) => $q->where('payment_method', $method))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success($payments, 'Pharmacy payments retrieved successfully');
    }
}