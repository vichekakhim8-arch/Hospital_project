<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Http\Requests\Patient\UpdatePatientProfileRequest;
use App\Http\Resources\PatientResource;
use App\Models\Patient;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class PatientProfileController extends Controller
{
    use ApiResponseTrait;

    public function show(): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        return $this->success(new PatientResource($patient), 'Profile retrieved successfully');
    }

    public function update(UpdatePatientProfileRequest $request): JsonResponse
    {
        $patient = $this->currentPatient();

        if (! $patient) {
            return $this->notFound('Patient profile not found');
        }

        $data = $request->validated();

        if ($request->hasFile('profile_image')) {
            if ($patient->profile_image) {
                Storage::disk('public')->delete($patient->profile_image);
            }
            $data['profile_image'] = $request->file('profile_image')->store('patients', 'public');
        }

        $patient->update($data);

        return $this->success(new PatientResource($patient), 'Profile updated successfully');
    }

    protected function currentPatient(): ?Patient
    {
        $user = auth()->user();

        if (! $user) {
            return null;
        }

        return $user->patient ?? Patient::where('email', $user->email)->first();
    }
}