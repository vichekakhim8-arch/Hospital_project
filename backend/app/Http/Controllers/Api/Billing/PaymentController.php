<?php

namespace App\Http\Controllers\Api\Billing;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\Payment;
use App\Services\PaymentService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected PaymentService $paymentService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $payments = Payment::with(['invoice', 'patient'])
            ->when($request->invoice_id, fn ($q, $id) => $q->where('invoice_id', $id))
            ->when($request->payment_method, fn ($q, $method) => $q->where('payment_method', $method))
            ->when($request->search, fn ($q, $search) => $q->whereHas('invoice', fn ($i) => $i->where('invoice_number', 'like', "%{$search}%")))
            ->orderByDesc('id')
            ->paginate($request->integer('per_page', 20));

        return $this->success($payments, 'Payments retrieved successfully');
    }

    public function pay(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_method' => ['required', 'string', 'in:cash,card,mobile,insurance'],
            'payment_date' => ['sometimes', 'date'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        $payment = $this->paymentService->payInvoice($invoice, $data);

        return $this->success($payment, 'Payment recorded successfully', 201);
    }
}