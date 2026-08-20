<?php

namespace App\Http\Controllers\Api\Billing;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Services\PaymentService;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class InvoiceController extends Controller
{
    use ApiResponseTrait;

    public function __construct(protected PaymentService $paymentService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $query = Invoice::with(['patient', 'appointment', 'payments']);

        if ($request->user()->role === 'patient') {
            $query->where('patient_id', $request->user()->patient?->id);
        }

        $invoices = $query
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->search, fn ($q, $search) => $q->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                    ->orWhereHas('patient', fn ($p) => $p->where('name', 'like', "%{$search}%"));
            }))
            ->orderByDesc('invoice_date')
            ->paginate($request->integer('per_page', 20));

        return $this->success($invoices, 'Invoices retrieved successfully');
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'patient_id' => ['required', 'integer', 'exists:patients,id'],
            'appointment_id' => ['nullable', 'integer', 'exists:appointments,id'],
            'invoice_date' => ['sometimes', 'date'],
            'subtotal' => ['required', 'numeric', 'min:0'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'tax_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $totals = $this->paymentService->computeInvoiceTotals(
            (float) $data['subtotal'],
            (float) ($data['discount'] ?? 0),
            (float) ($data['tax_percent'] ?? 0)
        );

        $invoice = Invoice::create([
            'invoice_number' => 'INV-' . now()->format('ymd') . '-' . strtoupper(uniqid()),
            'patient_id' => $data['patient_id'],
            'appointment_id' => $data['appointment_id'] ?? null,
            'invoice_date' => $data['invoice_date'] ?? now()->toDateString(),
            'subtotal' => $totals['subtotal'],
            'discount' => $totals['discount'],
            'tax' => $totals['tax'],
            'total' => $totals['total'],
            'amount_paid' => 0,
            'status' => 'issued',
            'due_date' => $data['due_date'] ?? null,
            'notes' => $data['notes'] ?? null,
        ]);

        return $this->success($invoice->load('patient'), 'Invoice created successfully', 201);
    }

    public function show(Invoice $invoice): JsonResponse
    {
        return $this->success($invoice->load('patient', 'appointment', 'payments'), 'Invoice retrieved successfully');
    }

    public function update(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate([
            'status' => ['sometimes', 'string', Rule::in(Invoice::STATUSES)],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $invoice->update($data);

        return $this->success($invoice, 'Invoice updated successfully');
    }

    public function destroy(Invoice $invoice): JsonResponse
    {
        $invoice->delete();

        return $this->success(null, 'Invoice deleted successfully');
    }
}