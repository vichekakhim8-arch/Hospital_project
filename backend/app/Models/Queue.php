<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Queue extends Model
{
    use HasFactory;

    public const STATUSES = ['waiting', 'called', 'in_service', 'completed', 'cancelled'];

    protected $fillable = [
        'patient_id',
        'doctor_id',
        'appointment_id',
        'queue_number',
        'status',
        'called_at',
        'started_at',
        'completed_at',
        'cancelled_at',
        'notes',
    ];

    protected $casts = [
        'called_at' => 'datetime',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'cancelled_at' => 'datetime',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }
}