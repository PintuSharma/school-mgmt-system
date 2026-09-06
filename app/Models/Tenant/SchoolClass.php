<?php

namespace App\Models\Tenant;

use App\Models\Tenant\Student;
use App\Models\Tenant\Subject;
use App\Models\Tenant\BaseModel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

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
        'merge_group_id',
    ];

    public function students(): HasMany
    {
        return $this->hasMany(Student::class, 'class_id');
    }

    public function subjects(): BelongsToMany
    {
        return $this->belongsToMany(Subject::class, 'class_subject', 'class_id', 'subject_id')
            ->withTimestamps();
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(Attendance::class, 'class_id');
    }

    public function teacher(): BelongsTo
    {
        return $this->belongsTo(Staff::class, 'teacher_id');
    }

    public function classTeacherAssignment(): HasOne
    {
        return $this->hasOne(ClassTeacherAssignment::class, 'class_id');
    }

    public function classTeacher(): HasOne
    {
        return $this->hasOne(ClassTeacherAssignment::class, 'class_id')->with('staff');
    }

}
