<?php

namespace App\Services;

use App\Models\Medicine;
use App\Models\PharmacySale;
use App\Models\StockTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PharmacyService
{
    /**
     * Create a POS sale, its items, reduce stock and record the payment.
     *
     * @throws ValidationException
     */
    public function createSale(array $data): PharmacySale
    {
        return DB::transaction(function () use ($data) {
            $items = $data['items'];
            $subtotal = 0;

            foreach ($items as $item) {
                $medicine = Medicine::lockForUpdate()->findOrFail($item['medicine_id']);

                if ($medicine->stock_quantity < $item['quantity']) {
                    throw ValidationException::withMessages([
                        'items' => ["Insufficient stock for {$medicine->name}."],
                    ]);
                }
            }

            foreach ($items as $item) {
                $medicine = Medicine::findOrFail($item['medicine_id']);
                $unitPrice = $item['unit_price'] ?? $medicine->price;
                $subtotal += $unitPrice * $item['quantity'];
            }

            $discount = $data['discount'] ?? 0;
            $total = max(0, $subtotal - $discount);
            $paidAmount = $data['paid_amount'] ?? $total;
            $changeAmount = max(0, $paidAmount - $total);

            $sale = PharmacySale::create([
                'invoice_number' => $this->generateInvoiceNumber(),
                'patient_id' => $data['patient_id'] ?? null,
                'subtotal' => round($subtotal, 2),
                'discount' => round($discount, 2),
                'total' => round($total, 2),
                'paid_amount' => round($paidAmount, 2),
                'change_amount' => round($changeAmount, 2),
                'payment_method' => $data['payment_method'],
                'payment_status' => $paidAmount >= $total ? 'paid' : 'partial',
                'cashier_id' => auth()->id(),
                'notes' => $data['notes'] ?? null,
            ]);

            foreach ($items as $item) {
                $medicine = Medicine::findOrFail($item['medicine_id']);
                $unitPrice = $item['unit_price'] ?? $medicine->price;
                $lineTotal = $unitPrice * $item['quantity'];

                $sale->items()->create([
                    'medicine_id' => $medicine->id,
                    'quantity' => $item['quantity'],
                    'unit_price' => round($unitPrice, 2),
                    'total' => round($lineTotal, 2),
                ]);

                $medicine->decrement('stock_quantity', $item['quantity']);

                StockTransaction::create([
                    'medicine_id' => $medicine->id,
                    'type' => 'out',
                    'quantity' => $item['quantity'],
                    'unit_price' => $unitPrice,
                    'transaction_date' => now()->toDateString(),
                    'reference_type' => PharmacySale::class,
                    'reference_id' => $sale->id,
                    'created_by' => auth()->id(),
                ]);
            }

            return $sale->load('items', 'items.medicine');
        });
    }

    /**
     * Record a stock-in transaction and increase the medicine quantity.
     */
    public function addStock(int $medicineId, int $quantity, ?float $unitPrice = null, ?string $notes = null): Medicine
    {
        return DB::transaction(function () use ($medicineId, $quantity, $unitPrice, $notes) {
            $medicine = Medicine::lockForUpdate()->findOrFail($medicineId);
            $medicine->increment('stock_quantity', $quantity);

            StockTransaction::create([
                'medicine_id' => $medicine->id,
                'type' => 'in',
                'quantity' => $quantity,
                'unit_price' => $unitPrice,
                'transaction_date' => now()->toDateString(),
                'notes' => $notes,
                'created_by' => auth()->id(),
            ]);

            return $medicine->fresh();
        });
    }

    protected function generateInvoiceNumber(): string
    {
        return 'PHX-' . now()->format('ymd') . '-' . strtoupper(uniqid());
    }
}