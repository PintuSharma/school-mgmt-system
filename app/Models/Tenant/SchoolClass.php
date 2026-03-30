<?php

namespace App\Models\Tenant;

use App\Models\Tenant\Student;
use App\Models\Tenant\Subject;
use App\Models\Tenant\BaseModel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SchoolClass extends BaseModel
{
    use HasFactory;

    protected $table = 'classes';

    protected $fillable = [
        'name',
        'name_en',
        'name_hi',
        'section',
        'section_en',
        'section_hi',
        'grade',
        'grade_en',
        'grade_hi',
        'teacher_id',
    ];

    public function students(): HasMany
    {
        return $this->hasMany(Student::class, 'class_id');
    }

    public function subjects(): HasMany
    {
        return $this->hasMany(Subject::class, 'class_id');
    }
}
