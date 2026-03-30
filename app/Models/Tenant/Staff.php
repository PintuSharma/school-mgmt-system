<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;

class Staff extends BaseModel
{
    use HasFactory;

    protected $table = 'staff';

    protected $fillable = [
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
}
