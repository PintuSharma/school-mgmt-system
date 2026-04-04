<?php

namespace App\Services\Tenant;

use App\Models\Tenant\Attendance;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use Illuminate\Support\Collection;

class AnnouncementRecipientResolver
{
    /**
     * @param array<string, mixed> $payload
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    public function resolve(array $payload): Collection
    {
        return $payload['audience'] === 'staff'
            ? $this->resolveStaffRecipients($payload)
            : $this->resolveStudentRecipients($payload);
    }

    /**
     * @param array<string, mixed> $payload
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    protected function resolveStudentRecipients(array $payload): Collection
    {
        $scope = $payload['target_scope'] ?? 'single';

        $query = Student::query()
            ->with('schoolClass:id,name,section')
            ->where('is_active', true)
            ->orderBy('first_name')
            ->orderBy('last_name');

        if (($payload['class_id'] ?? null) !== null) {
            $query->where('class_id', $payload['class_id']);
        }

        if ($scope === 'single' && ($payload['student_id'] ?? null) !== null) {
            $query->whereKey($payload['student_id']);
        }

        $students = $query->get();
        $userPhones = User::query()
            ->whereIn('email', $students->pluck('email')->filter()->values())
            ->get()
            ->keyBy(fn (User $user) => strtolower((string) $user->email));

        $absenceThreshold = (int) ($payload['absence_days'] ?? 0);
        $absenceCounts = collect();

        if ($scope === 'absence_threshold' && $absenceThreshold > 0) {
            $studentIds = $students->pluck('id');

            $absenceCounts = Attendance::query()
                ->selectRaw('student_id, COUNT(*) as absent_days')
                ->whereIn('student_id', $studentIds)
                ->where('status', 'absent')
                ->whereDate('date', '>=', now()->subDays(29)->toDateString())
                ->groupBy('student_id')
                ->pluck('absent_days', 'student_id');

            $students = $students->filter(
                fn (Student $student) => (int) ($absenceCounts[$student->id] ?? 0) >= $absenceThreshold
            )->values();
        }

        return $students->map(function (Student $student) use ($userPhones, $absenceCounts): array {
            $emailKey = strtolower((string) ($student->email ?? ''));
            /** @var User|null $user */
            $user = $emailKey !== '' ? $userPhones->get($emailKey) : null;
            $phone = $user?->phone;

            return [
                'recipient_key' => 'student-'.$student->id,
                'recipient_type' => 'student',
                'recipient_id' => $student->id,
                'name' => trim($student->first_name.' '.$student->last_name),
                'email' => $student->email,
                'phone' => $phone,
                'whatsapp_phone' => $phone,
                'class_name' => trim((string) ($student->schoolClass?->name ?? '').' '.((string) ($student->schoolClass?->section ?? ''))),
                'absent_days' => (int) ($absenceCounts[$student->id] ?? 0),
            ];
        })->values();
    }

    /**
     * @param array<string, mixed> $payload
     * @return \Illuminate\Support\Collection<int, array<string, mixed>>
     */
    protected function resolveStaffRecipients(array $payload): Collection
    {
        $query = Staff::query()
            ->orderBy('name');

        if (($payload['staff_id'] ?? null) !== null) {
            $query->whereKey($payload['staff_id']);
        }

        return $query->get()->map(fn (Staff $staff): array => [
            'recipient_key' => 'staff-'.$staff->id,
            'recipient_type' => 'staff',
            'recipient_id' => $staff->id,
            'name' => $staff->name,
            'email' => $staff->email,
            'phone' => $staff->mobile_no,
            'whatsapp_phone' => $staff->mobile_no,
            'class_name' => $staff->post,
            'absent_days' => null,
        ])->values();
    }
}
