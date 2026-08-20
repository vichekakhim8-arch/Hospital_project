<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LabResult extends Model
{
    use HasFactory;

    protected $fillable = [
        'lab_request_id',
        'patient_id',
        'doctor_id',
        'lab_test_id',
        'result_data',
        'result_date',
        'status',
        'notes',
        'attachment_path',
    ];

    protected $casts = [
        'result_data' => 'array',
        'result_date' => 'date',
    ];

    public function labRequest()
    {
        return $this->belongsTo(LabRequest::class);
    }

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
}