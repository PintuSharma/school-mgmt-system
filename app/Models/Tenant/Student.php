<?php

namespace App\Models\Tenant;

use App\Models\Tenant\BaseModel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

use App\Models\Tenant\SchoolClass;

class Student extends BaseModel
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'first_name',
        'last_name',
        'email',
        'admission_number',
        'date_of_admission',
        'date_of_birth',
        'gender',
        'late_status',
        'father_name',
        'mother_name',
        'contact_number',
        'student_nic_code',
        'apaar_id',
        'photo_url',
        'class_roll_no',
        'exam_roll_number',
        'academic_stream',
        'subject_pattern',
        'total_working_days',
        'total_attendance',
        'category',
        'religion',
        'previous_school_name',
        'school_udise_code',
        'student_aadhaar_no',
        'permanent_address',
        'annual_parent_income',
        'cwsn_status',
        'bpl_status',
        'minority_status',
        'udise_progression_status',
        'udise_marks_percentage',
        'udise_days_attended',
        'udise_schooling_status',
        'import_meta',
        'is_active',
        'class_id',
    ];

    protected $casts = [
        'date_of_admission' => 'date',
        'date_of_birth' => 'date',
        'deleted_at' => 'datetime',
        'total_working_days' => 'integer',
        'total_attendance' => 'integer',
        'udise_progression_status' => 'integer',
        'udise_marks_percentage' => 'integer',
        'udise_days_attended' => 'integer',
        'udise_schooling_status' => 'integer',
        'import_meta' => 'array',
        'is_active' => 'boolean',
    ];

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }

    public function attendanceNotifications(): HasMany
    {
        return $this->hasMany(AttendanceNotification::class);
    }

    public function portalUser(): HasOne
    {
        return $this->hasOne(User::class);
    }

    public function vocabularyAttempts(): HasMany
    {
        return $this->hasMany(StudentVocabularyAttempt::class);
    }

    public function vocabularyProgressRecords(): HasMany
    {
        return $this->hasMany(StudentVocabularyProgress::class);
    }

    public function vocabularyFavorites(): HasMany
    {
        return $this->hasMany(StudentVocabularyFavorite::class);
    }
}
