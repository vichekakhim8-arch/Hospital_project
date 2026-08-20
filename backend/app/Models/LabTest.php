<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LabTest extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'category',
        'description',
        'price',
        'turnaround_time',
        'status',
    ];

    protected $casts = [
        'price' => 'float',
    ];

    public function labRequests()
    {
        return $this->hasMany(LabRequest::class);
    }
}