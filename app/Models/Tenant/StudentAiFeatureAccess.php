<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StudentAiFeatureAccess extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'student_id',
        'free_answers_used',
        'paid_unlocked_at',
        'last_answered_at',
        'meta',
    ];

    protected $casts = [
        'free_answers_used' => 'integer',
        'paid_unlocked_at' => 'datetime',
        'last_answered_at' => 'datetime',
        'meta' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
