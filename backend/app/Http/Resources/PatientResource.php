<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PatientResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'patient_number' => $this->patient_number,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'date_of_birth' => $this->date_of_birth?->toDateString(),
            'gender' => $this->gender,
            'blood_type' => $this->blood_type,
            'address' => $this->address,
            'emergency_contact' => $this->emergency_contact,
            'weight' => $this->weight,
            'height' => $this->height,
            'allergies' => $this->allergies,
            'insurance_number' => $this->insurance_number,
            'notes' => $this->notes,
            'profile_image' => $this->profile_image ? asset('storage/' . $this->profile_image) : null,
            'status' => $this->status,
            'appointments_count' => $this->whenCounted('appointments'),
            'created_at' => $this->created_at,
        ];
    }
}