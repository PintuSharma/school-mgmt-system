<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AcademicSession extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'name',
        'start_date',
        'end_date',
        'is_current',
        'status',
        'notes',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'is_current' => 'boolean',
    ];

    public function attendanceRecords(): HasMany
    {
        return $this->hasMany(Attendance::class, 'session_id');
    }

    public function notifications(): HasMany
    {
        return $this->hasMany(AttendanceNotification::class, 'session_id');
    }

    public static function current(): self
    {
        $existing = static::query()
            ->orderByDesc('is_current')
            ->orderByDesc('end_date')
            ->first();

        if ($existing) {
            return $existing;
        }

        $today = now();
        $startYear = (int) $today->format('n') >= 4
            ? (int) $today->format('Y')
            : (int) $today->copy()->subYear()->format('Y');
        $endYear = $startYear + 1;

        return static::query()->create([
            'name' => sprintf('%d-%02d', $startYear, $endYear % 100),
            'start_date' => sprintf('%d-04-01', $startYear),
            'end_date' => sprintf('%d-03-31', $endYear),
            'is_current' => true,
            'status' => 'active',
        ]);
    }
}
