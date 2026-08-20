<?php

namespace App\Http\Controllers\Api\Doctor;

use App\Http\Controllers\Controller;
use App\Http\Requests\Doctor\CreateDoctorRequest;
use App\Http\Requests\Doctor\UpdateDoctorRequest;
use App\Http\Resources\DoctorResource;
use App\Models\Doctor;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class DoctorController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        $doctors = Doctor::with('department')
            ->when($request->search, fn ($q) => $q->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('specialization', 'like', "%{$request->search}%");
            }))
            ->when($request->department_id, fn ($q, $id) => $q->where('department_id', $id))
            ->when($request->status, fn ($q, $status) => $q->where('status', $status))
            ->when($request->sort_by, fn ($q, $sort) => $q->orderBy($sort, $request->sort_order ?? 'asc'), fn ($q) => $q->orderBy('name'))
            ->paginate($request->integer('per_page', 20));

        return $this->success(DoctorResource::collection($doctors), 'Doctors retrieved successfully');
    }

    public function store(CreateDoctorRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'role' => 'doctor',
        ]);

        $doctor = Doctor::create(array_merge($data, [
            'user_id' => $user->id,
        ]));

        if ($request->hasFile('profile_image')) {
            $doctor->update([
                'profile_image' => $request->file('profile_image')->store('doctors', 'public'),
            ]);
        }

        return $this->success(new DoctorResource($doctor->load('department')), 'Doctor created successfully', 201);
    }

    public function show(Doctor $doctor): JsonResponse
    {
        return $this->success(
            new DoctorResource($doctor->load(['department', 'schedules'])),
            'Doctor retrieved successfully'
        );
    }

    public function update(UpdateDoctorRequest $request, Doctor $doctor): JsonResponse
    {
        $data = $request->validated();

        if (! empty($data['password'])) {
            $doctor->user?->update(['password' => Hash::make($data['password'])]);
        }

        unset($data['password'], $data['email']);

        if ($request->hasFile('profile_image')) {
            if ($doctor->profile_image) {
                Storage::disk('public')->delete($doctor->profile_image);
            }
            $data['profile_image'] = $request->file('profile_image')->store('doctors', 'public');
        }

        $doctor->update($data);

        return $this->success(new DoctorResource($doctor->load('department')), 'Doctor updated successfully');
    }

    public function destroy(Doctor $doctor): JsonResponse
    {
        if ($doctor->appointments()->exists()) {
            return $this->error('Cannot delete a doctor who has appointments.', 422);
        }

        $doctor->user?->delete();
        $doctor->delete();

        return $this->success(null, 'Doctor deleted successfully');
    }
}