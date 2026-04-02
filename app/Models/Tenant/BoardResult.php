<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class BoardResult extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'board',
        'result_year',
        'class_name',
        'school_code',
        'school_name',
        'group_name',
        'roll_number',
        'student_name',
        'father_name',
        'mother_name',
        'subject_marks',
        'total_marks',
        'total_marks_numeric',
        'percentage',
        'percentage_numeric',
        'result_status',
        'division',
        'result_meta',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'result_year' => 'integer',
        'subject_marks' => 'array',
        'result_meta' => 'array',
        'total_marks_numeric' => 'decimal:2',
        'percentage_numeric' => 'decimal:2',
    ];
}
