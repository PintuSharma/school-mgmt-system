<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AttendanceNotification extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'student_id',
        'session_id',
        'attendance_id',
        'sent_by_user_id',
        'type',
        'channel',
        'recipient_phone',
        'attendance_date',
        'report_month',
        'report_year',
        'absence_streak_days',
        'status',
        'message',
        'response_payload',
    ];

    protected $casts = [
        'attendance_date' => 'date',
        'report_month' => 'integer',
        'report_year' => 'integer',
        'absence_streak_days' => 'integer',
        'response_payload' => 'array',
    ];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(AcademicSession::class, 'session_id');
    }

    public function attendance(): BelongsTo
    {
        return $this->belongsTo(Attendance::class, 'attendance_id');
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sent_by_user_id');
    }
}
