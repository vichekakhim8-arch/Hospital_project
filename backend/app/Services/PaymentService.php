<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PaymentService
{
    /**
     * Record a payment against an invoice and recompute invoice totals/status.
     *
     * @throws ValidationException
     */
    public function payInvoice(Invoice $invoice, array $data): Payment
    {
        if ($invoice->status === 'cancelled') {
            throw ValidationException::withMessages([
                'invoice' => ['A cancelled invoice cannot receive payments.'],
            ]);
        }

        return DB::transaction(function () use ($invoice, $data) {
            $payment = Payment::create([
                'invoice_id' => $invoice->id,
                'patient_id' => $invoice->patient_id,
                'amount' => $data['amount'],
                'payment_method' => $data['payment_method'],
                'payment_date' => $data['payment_date'] ?? now()->toDateString(),
                'reference_number' => $data['reference_number'] ?? null,
                'status' => 'completed',
                'notes' => $data['notes'] ?? null,
            ]);

            $invoice->increment('amount_paid', $data['amount']);

            if ($invoice->amount_paid >= $invoice->total) {
                $invoice->update(['status' => 'paid']);
            } elseif ($invoice->amount_paid > 0) {
                $invoice->update(['status' => 'partially_paid']);
            }

            app(NotificationService::class)->paymentReceived($invoice, $payment);

            return $payment->load('invoice');
        });
    }

    /**
     * Compute invoice financial totals on the server.
     */
    public function computeInvoiceTotals(float $subtotal, float $discount = 0, float $taxPercent = 0): array
    {
        $discount = max(0, $discount);
        $afterDiscount = max(0, $subtotal - $discount);
        $tax = round($afterDiscount * ($taxPercent / 100), 2);
        $total = round($afterDiscount + $tax, 2);

        return [
            'subtotal' => round($subtotal, 2),
            'discount' => round($discount, 2),
            'tax' => $tax,
            'total' => $total,
        ];
    }
}