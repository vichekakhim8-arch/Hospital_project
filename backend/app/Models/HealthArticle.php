<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HealthArticle extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'content',
        'author',
        'image',
        'category',
        'status',
        'published_at',
    ];

    protected $casts = [
        'published_at' => 'date',
    ];

    public function scopePublished($query)
    {
        return $query->where('status', 'published');
    }
}