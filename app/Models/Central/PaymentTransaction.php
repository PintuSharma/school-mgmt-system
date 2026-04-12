<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class PaymentTransaction extends Model
{
    use HasFactory;

    public const PURPOSE_TENANT_PRODUCT = 'tenant-product';
    public const PURPOSE_SCHOOL_PLAN = 'school-plan';
    public const PURPOSE_STUDENT_FEE = 'student-fee';

    protected $connection = 'central';

    protected $fillable = [
        'uuid',
        'tenant_id',
        'plan_id',
        'payment_product_id',
        'school_website_request_id',
        'purpose_type',
        'purpose_reference',
        'subject_name',
        'purchaser_name',
        'purchaser_email',
        'purchaser_phone',
        'amount',
        'currency',
        'gateway',
        'status',
        'fulfillment_status',
        'gateway_order_id',
        'gateway_payment_id',
        'gateway_signature',
        'gateway_payload',
        'meta',
        'redirect_url',
        'paid_at',
        'fulfilled_at',
        'fulfillment_error',
        'refund_status',
        'refund_amount',
        'refund_reference',
        'refund_payload',
        'refund_reason',
        'refund_error',
        'refunded_by',
        'refunded_at',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'gateway_payload' => 'array',
        'meta' => 'array',
        'paid_at' => 'datetime',
        'fulfilled_at' => 'datetime',
        'refund_amount' => 'decimal:2',
        'refund_payload' => 'array',
        'refunded_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $transaction): void {
            if (blank($transaction->uuid)) {
                $transaction->uuid = (string) Str::uuid();
            }
        });
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }

    public function plan(): BelongsTo
    {
        return $this->belongsTo(Plan::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(PaymentProduct::class, 'payment_product_id');
    }

    public function schoolWebsiteRequest(): BelongsTo
    {
        return $this->belongsTo(SchoolWebsiteRequest::class);
    }
}
