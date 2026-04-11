<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Staff extends BaseModel
{
    use HasFactory;

    protected $table = 'staff';

    protected $fillable = [
        'user_id',
        'name',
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
}
