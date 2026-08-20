<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MedicineResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'generic_name' => $this->generic_name,
            'brand' => $this->brand,
            'category_id' => $this->category_id,
            'supplier_id' => $this->supplier_id,
            'dosage' => $this->dosage,
            'unit' => $this->unit,
            'price' => $this->price,
            'stock_quantity' => $this->stock_quantity,
            'reorder_level' => $this->reorder_level,
            'expiry_date' => $this->expiry_date?->toDateString(),
            'description' => $this->description,
            'status' => $this->status,
            'low_stock' => $this->stock_quantity <= $this->reorder_level,
            'category' => $this->whenLoaded('category'),
            'supplier' => $this->whenLoaded('supplier'),
            'created_at' => $this->created_at,
        ];
    }
}