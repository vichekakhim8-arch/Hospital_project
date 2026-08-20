<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LabRequest extends Model
{
    use HasFactory;

    public const STATUSES = ['pending', 'in_progress', 'completed', 'cancelled'];
    public const PRIORITIES = ['routine', 'urgent', 'stat'];

    protected $fillable = [
        'request_number',
        'patient_id',
        'doctor_id',
        'lab_test_id',
        'priority',
        'status',
        'requested_date',
        'notes',
    ];

    protected $casts = [
        'requested_date' => 'date',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    public function labTest()
    {
        return $this->belongsTo(LabTest::class);
    }

    public function result()
    {
        return $this->hasOne(LabResult::class);
    }
}