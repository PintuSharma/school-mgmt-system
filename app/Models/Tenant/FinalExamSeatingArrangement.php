<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class FinalExamSeatingArrangement extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'school_name',
        'exam_name',
        'skipped_roll_numbers',
        'rooms',
        'generated_layout',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'skipped_roll_numbers' => 'array',
        'rooms' => 'array',
        'generated_layout' => 'array',
    ];
}
