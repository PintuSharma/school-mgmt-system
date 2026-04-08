<?php

namespace App\Models\Tenant;

use App\Models\Tenant\BaseModel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Models\Tenant\SchoolClass;

class Subject extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'name',
        'name_en',
        'name_hi',
        'code',
        'code_en',
        'code_hi',
        'credits',
        'class_id',
        'stream',
        'pattern_name',
        'pattern_name_en',
        'pattern_name_hi',
        'subject_type',
        'max_marks',
        'pass_marks',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'max_marks' => 'decimal:2',
        'pass_marks' => 'decimal:2',
        'sort_order' => 'integer',
        'is_active' => 'boolean',
    ];

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }
}
