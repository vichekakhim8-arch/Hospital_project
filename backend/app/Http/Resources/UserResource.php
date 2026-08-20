<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'doctor_id' => $this->whenLoaded('doctor', fn () => $this->doctor?->id),
            'patient_id' => $this->whenLoaded('patient', fn () => $this->patient?->id),
            'created_at' => $this->created_at,
        ];
    }
}