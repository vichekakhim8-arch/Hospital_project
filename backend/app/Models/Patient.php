<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Patient extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'patient_number',
        'name',
        'email',
        'phone',
        'date_of_birth',
        'gender',
        'blood_type',
        'address',
        'emergency_contact',
        'weight',
        'height',
        'allergies',
        'insurance_number',
        'notes',
        'profile_image',
        'status',
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'weight' => 'float',
        'height' => 'float',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    public function medicalRecords()
    {
        return $this->hasMany(MedicalRecord::class);
    }

    public function prescriptions()
    {
        return $this->hasMany(Prescription::class);
    }

    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    public function queues()
    {
        return $this->hasMany(Queue::class);
    }

    public function vitalSigns()
    {
        return $this->hasMany(VitalSign::class);
    }

    public function labResults()
    {
        return $this->hasMany(LabResult::class);
    }
}