<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SchoolWebsiteRequest extends Model
{
    use HasFactory;

    protected $connection = 'central';

    protected $fillable = [
        'requester_name',
        'requester_email',
        'requester_phone',
        'school_name',
        'school_email',
        'school_phone',
        'board',
        'location',
        'desired_domain',
        'plan_id',
        'theme_key',
        'message',
        'status',
        'payment_status',
        'approved_at',
        'approved_by',
        'approved_tenant_id',
        'approval_payload',
    ];

    protected $casts = [
        'approved_at' => 'datetime',
        'approval_payload' => 'array',
    ];

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'approved_by');
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class, 'approved_tenant_id');
    }

    public function paymentTransactions(): HasMany
    {
        return $this->hasMany(PaymentTransaction::class);
    }
}
