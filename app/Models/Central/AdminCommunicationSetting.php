<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AdminCommunicationSetting extends Model
{
    use HasFactory;

    protected $connection = 'central';

    protected $fillable = [
        'sender_name',
        'allow_single',
        'allow_bulk',
        'preferred_channel',
        'whatsapp',
        'email',
        'twilio',
        'social_media_ads',
    ];

    protected $casts = [
        'allow_single' => 'boolean',
        'allow_bulk' => 'boolean',
        'whatsapp' => 'array',
        'email' => 'array',
        'twilio' => 'array',
        'social_media_ads' => 'array',
    ];
}
