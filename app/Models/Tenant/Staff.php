<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Staff extends BaseModel
{
    use HasFactory;

    protected $table = 'staff';

    protected $fillable = [
        'user_id',
        'name',
        'photo_url',
        'employee_id',
        'father_name',
        'gender',
        'dob',
        'post',
        'subject',
        'date_of_joining',
        'address',
        'aadhar_no',
        'pan_no',
        'mobile_no',
        'blood_group',
        'email',
    ];

    protected $casts = [
        'dob' => 'date',
        'date_of_joining' => 'date',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function assignedClasses(): HasMany
    {
        return $this->hasMany(SchoolClass::class, 'teacher_id');
    }

    public function classTeacherAssignments(): HasMany
    {
        return $this->hasMany(ClassTeacherAssignment::class);
    }

    public function classTeacherClasses(): BelongsToMany
    {
        return $this->belongsToMany(SchoolClass::class, 'class_teacher_assignments', 'staff_id', 'class_id')
            ->withTimestamps()
            ->orderBy('name_en')
            ->orderBy('section_en');
    }

    public function workCharges(): BelongsToMany
    {
        return $this->belongsToMany(WorkCharge::class, 'staff_work_charge', 'staff_id', 'work_charge_id')
            ->withTimestamps();
    }
}
