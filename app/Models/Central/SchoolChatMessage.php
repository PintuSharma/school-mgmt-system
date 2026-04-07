<?php

namespace App\Models\Central;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SchoolChatMessage extends Model
{
    use HasFactory;

    protected $connection = 'central';

    protected $fillable = [
        'school_chat_id',
        'tenant_id',
        'sender_type',
        'superadmin_user_id',
        'tenant_user_id',
        'sender_name',
        'body',
        'read_at',
    ];

    protected $casts = [
        'read_at' => 'datetime',
    ];

    public function chat(): BelongsTo
    {
        return $this->belongsTo(SchoolChat::class, 'school_chat_id');
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function superadmin(): BelongsTo
    {
        return $this->belongsTo(User::class, 'superadmin_user_id');
    }
}
