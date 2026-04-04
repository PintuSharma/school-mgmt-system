<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AdminAnnouncement extends Model
{
    use HasFactory;

    protected $connection = 'central';

    protected $fillable = [
        'title',
        'message',
        'channel',
        'recipient_scope',
        'school_count',
        'success_count',
        'failed_count',
        'status',
        'delivery_results',
        'created_by',
    ];

    protected $casts = [
        'school_count' => 'integer',
        'success_count' => 'integer',
        'failed_count' => 'integer',
        'delivery_results' => 'array',
    ];
}
