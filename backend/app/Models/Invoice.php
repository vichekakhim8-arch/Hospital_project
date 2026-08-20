<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Invoice extends Model
{
    use HasFactory;

    public const STATUSES = ['draft', 'issued', 'partially_paid', 'paid', 'cancelled'];

    protected $fillable = [
        'invoice_number',
        'patient_id',
        'appointment_id',
        'invoice_date',
        'subtotal',
        'discount',
        'tax',
        'total',
        'amount_paid',
        'status',
        'due_date',
        'notes',
    ];

    protected $casts = [
        'invoice_date' => 'date',
        'due_date' => 'date',
        'subtotal' => 'float',
        'discount' => 'float',
        'tax' => 'float',
        'total' => 'float',
        'amount_paid' => 'float',
    ];

    public function patient()
    {
        return $this->belongsTo(Patient::class);
    }

    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }
}