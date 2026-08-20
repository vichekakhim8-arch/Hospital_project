<?php

namespace App\Http\Controllers\Api\Patient;

use App\Http\Controllers\Controller;
use App\Http\Requests\Patient\CreatePatientRequest;
use App\Http\Requests\Patient\UpdatePatientRequest;
use App\Http\Resources\PatientResource;
use App\Models\Patient;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class PatientController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $patients = Patient::query()
            ->when($request->search, fn ($q) => $q->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('phone', 'like', "%{$request->search}%")
                    ->orWhere('patient_number', 'like', "%{$request->search}%");
            }))
            ->when($request->gender, fn ($q, $gender) => $q->where('gender', $gender))
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->sort_by, fn ($q, $sort) => $q->orderBy($sort, $request->sort_order ?? 'asc'), fn ($q) => $q->orderByDesc('id'))
            ->paginate($request->integer('per_page', 20));

        return $this->success(PatientResource::collection($patients), 'Patients retrieved successfully');
    }

    public function store(CreatePatientRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = null;

        if (! empty($data['email'])) {
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['name'],
                    'password' => Hash::make('password123'),
                    'role' => 'patient',
                ]
            );
        }

        $patient = Patient::create(array_merge($data, [
            'user_id' => $user?->id,
            'patient_number' => $this->generatePatientNumber(),
        ]));

        if ($request->hasFile('profile_image')) {
            $patient->update([
                'profile_image' => $request->file('profile_image')->store('patients', 'public'),
            ]);
        }

        return $this->success(new PatientResource($patient), 'Patient created successfully', 201);
    }

    public function show(Patient $patient): JsonResponse
    {
        return $this->success(new PatientResource($patient), 'Patient retrieved successfully');
    }

    public function update(UpdatePatientRequest $request, Patient $patient): JsonResponse
    {
        $data = $request->validated();

        if (! empty($data['email']) && $patient->user) {
            $patient->user->update(['email' => $data['email']]);
        }

        unset($data['email']);

        if ($request->hasFile('profile_image')) {
            if ($patient->profile_image) {
                Storage::disk('public')->delete($patient->profile_image);
            }
            $data['profile_image'] = $request->file('profile_image')->store('patients', 'public');
        }

        $patient->update($data);

        return $this->success(new PatientResource($patient), 'Patient updated successfully');
    }

    public function destroy(Patient $patient): JsonResponse
    {
        if ($patient->appointments()->exists()) {
            return $this->error('Cannot delete a patient who has appointments.', 422);
        }

        $patient->user?->delete();
        $patient->delete();

        return $this->success(null, 'Patient deleted successfully');
    }

    protected function generatePatientNumber(): string
    {
        return 'PTN-' . strtoupper(uniqid());
    }
}