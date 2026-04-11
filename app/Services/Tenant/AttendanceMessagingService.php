<?php

namespace App\Services\Tenant;

use App\Models\Tenant\AcademicSession;
use App\Models\Tenant\Attendance;
use App\Models\Tenant\AttendanceNotification;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;

class AttendanceMessagingService
{
    public function __construct(
        protected AnnouncementSender $sender,
    ) {
    }

    /**
     * @param array<string, mixed> $communication
     * @return array<string, int>
     */
    public function sendContinuousAbsenceAlerts(
        array $communication,
        AcademicSession $session,
        SchoolClass $class,
        Carbon $referenceDate,
        int $threshold,
        ?User $senderUser = null,
    ): array {
        $students = Student::query()
            ->where('class_id', $class->id)
            ->where('is_active', true)
            ->orderBy('first_name')
            ->orderBy('last_name')
            ->get();

        if ($students->isEmpty()) {
            return ['sent' => 0, 'failed' => 0, 'skipped' => 0];
        }

        $records = Attendance::query()
            ->where('session_id', $session->id)
            ->where('class_id', $class->id)
            ->whereDate('date', '<=', $referenceDate->toDateString())
            ->whereDate('date', '>=', $referenceDate->copy()->subDays(60)->toDateString())
            ->get(['id', 'student_id', 'date', 'status']);

        $workingDates = $records->pluck('date')
            ->map(fn ($date) => Carbon::parse((string) $date)->toDateString())
            ->unique()
            ->sortDesc()
            ->values();

        $recordsByStudent = $records
            ->groupBy('student_id')
            ->map(fn (Collection $items) => $items->keyBy(fn (Attendance $attendance) => Carbon::parse((string) $attendance->date)->toDateString()));

        $sent = 0;
        $failed = 0;
        $skipped = 0;

        foreach ($students as $student) {
            $streak = $this->absenceStreak($recordsByStudent->get($student->id, collect()), $workingDates);

            if ($streak < $threshold) {
                $skipped++;
                continue;
            }

            $alreadySent = AttendanceNotification::query()
                ->where('type', 'continuous_absence')
                ->where('student_id', $student->id)
                ->where('session_id', $session->id)
                ->whereDate('attendance_date', $referenceDate->toDateString())
                ->exists();

            if ($alreadySent) {
                $skipped++;
                continue;
            }

            $phone = $this->resolveStudentPhone($student);
            $message = sprintf(
                'Attendance alert: %s has been absent for %d continuous school day(s) in class %s. Please contact the school office.',
                trim($student->first_name.' '.$student->last_name),
                $streak,
                trim((string) $class->name.' '.((string) $class->section ?: ''))
            );

            $result = $this->sender->send($communication, [
                'title' => 'Continuous absence alert',
                'message' => $message,
                'channel' => 'whatsapp',
                'sender_name' => $communication['sender_name'] ?: 'School Office',
            ], collect([[
                'recipient_key' => 'student-'.$student->id,
                'name' => trim($student->first_name.' '.$student->last_name),
                'phone' => $phone,
                'whatsapp_phone' => $phone,
            ]]));

            $delivery = $result['results'][0] ?? ['status' => 'failed', 'message' => 'Delivery failed.'];

            AttendanceNotification::query()->create([
                'student_id' => $student->id,
                'session_id' => $session->id,
                'attendance_id' => optional($recordsByStudent->get($student->id))->get($referenceDate->toDateString())?->id,
                'sent_by_user_id' => $senderUser?->id,
                'type' => 'continuous_absence',
                'channel' => 'whatsapp',
                'recipient_phone' => $phone,
                'attendance_date' => $referenceDate->toDateString(),
                'absence_streak_days' => $streak,
                'status' => $delivery['status'] ?? $result['status'],
                'message' => $message,
                'response_payload' => $result,
            ]);

            if (($delivery['status'] ?? null) === 'sent') {
                $sent++;
            } else {
                $failed++;
            }
        }

        return ['sent' => $sent, 'failed' => $failed, 'skipped' => $skipped];
    }

    /**
     * @param array<string, mixed> $communication
     * @return array<string, mixed>
     */
    public function sendStudentReport(
        array $communication,
        AcademicSession $session,
        Student $student,
        int $month,
        int $year,
        ?User $senderUser = null,
    ): array {
        $monthRecords = Attendance::query()
            ->where('session_id', $session->id)
            ->where('student_id', $student->id)
            ->whereYear('date', $year)
            ->whereMonth('date', $month)
            ->get(['status']);

        $yearRecords = Attendance::query()
            ->where('session_id', $session->id)
            ->where('student_id', $student->id)
            ->whereYear('date', $year)
            ->get(['status']);

        $monthPresent = $monthRecords->whereIn('status', ['present', 'late'])->count();
        $monthAbsent = $monthRecords->where('status', 'absent')->count();
        $monthLate = $monthRecords->where('status', 'late')->count();
        $yearPresent = $yearRecords->whereIn('status', ['present', 'late'])->count();
        $yearAbsent = $yearRecords->where('status', 'absent')->count();

        $phone = $this->resolveStudentPhone($student);
        $message = sprintf(
            'Attendance report for %s (%s %s): %s %d - Present %d, Absent %d, Late %d. Year %d total - Present %d, Absent %d.',
            trim($student->first_name.' '.$student->last_name),
            (string) optional($student->schoolClass)->name,
            (string) optional($student->schoolClass)->section,
            Carbon::createFromDate($year, $month, 1)->format('F'),
            $year,
            $monthPresent,
            $monthAbsent,
            $monthLate,
            $year,
            $yearPresent,
            $yearAbsent,
        );

        $result = $this->sender->send($communication, [
            'title' => 'Attendance report',
            'message' => $message,
            'channel' => 'whatsapp',
            'sender_name' => $communication['sender_name'] ?: 'School Office',
        ], collect([[
            'recipient_key' => 'student-'.$student->id,
            'name' => trim($student->first_name.' '.$student->last_name),
            'phone' => $phone,
            'whatsapp_phone' => $phone,
        ]]));

        $delivery = $result['results'][0] ?? ['status' => 'failed', 'message' => 'Delivery failed.'];

        AttendanceNotification::query()->create([
            'student_id' => $student->id,
            'session_id' => $session->id,
            'sent_by_user_id' => $senderUser?->id,
            'type' => 'student_report',
            'channel' => 'whatsapp',
            'recipient_phone' => $phone,
            'report_month' => $month,
            'report_year' => $year,
            'status' => $delivery['status'] ?? $result['status'],
            'message' => $message,
            'response_payload' => $result,
        ]);

        return $result;
    }

    /**
     * @param Collection<int, Attendance> $recordsByDate
     * @param Collection<int, string> $workingDates
     */
    protected function absenceStreak(Collection $recordsByDate, Collection $workingDates): int
    {
        $streak = 0;

        foreach ($workingDates as $date) {
            $record = $recordsByDate->get($date);

            if (! $record || $record->status !== 'absent') {
                break;
            }

            $streak++;
        }

        return $streak;
    }

    protected function resolveStudentPhone(Student $student): ?string
    {
        if (filled($student->contact_number)) {
            return $student->contact_number;
        }

        if (! filled($student->email)) {
            return null;
        }

        return User::query()
            ->where('email', $student->email)
            ->value('phone');
    }
}
