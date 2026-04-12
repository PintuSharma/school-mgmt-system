<?php

namespace App\Models\Tenant;

use App\Models\Tenant\BaseModel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Fee extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'fee_structure_id',
        'session_id',
        'student_id',
        'class_id',
        'title',
        'amount',
        'base_amount',
        'exempted_amount',
        'paid_amount',
        'due_date',
        'paid_at',
        'status',
        'payment_method',
        'payment_reference',
        'receipt_number',
        'exemption_reason',
        'collected_by_user_id',
        'assigned_at',
        'notes',
        'meta',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'base_amount' => 'decimal:2',
        'exempted_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
        'due_date' => 'date',
        'paid_at' => 'datetime',
        'assigned_at' => 'datetime',
        'meta' => 'array',
    ];

    public function feeStructure(): BelongsTo
    {
        return $this->belongsTo(FeeStructure::class);
    }

    public function academicSession(): BelongsTo
    {
        return $this->belongsTo(AcademicSession::class, 'session_id');
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    public function collector(): BelongsTo
    {
        return $this->belongsTo(User::class, 'collected_by_user_id');
    }
}
