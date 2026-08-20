<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class DoctorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'department_id' => $this->department_id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'specialization' => $this->specialization,
            'license_number' => $this->license_number,
            'experience_years' => $this->experience_years,
            'consultation_fee' => $this->consultation_fee,
            'bio' => $this->bio,
            'profile_image' => $this->profile_image ? asset('storage/' . $this->profile_image) : null,
            'status' => $this->status,
            'department' => $this->whenLoaded('department', fn () => $this->department),
            'schedules' => $this->whenLoaded('schedules'),
            'created_at' => $this->created_at,
        ];
    }
}