<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\AcademicSession;
use App\Models\Tenant\Attendance;
use App\Models\Tenant\AttendanceNotification;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Student;
use App\Services\Tenant\AttendanceMessagingService;
use App\Support\SchoolCommunicationSettings;
use App\Support\SchoolClassCatalog;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AttendanceController extends Controller
{
    public function __construct(
        protected AttendanceMessagingService $messaging,
    ) {
    }

    public function index(Request $request): Response
    {
        return Inertia::render('Tenant/Attendance/Index', $this->attendancePageData($request));
    }

    public function reports(Request $request): Response
    {
        return Inertia::render('Tenant/Attendance/Reports', $this->attendancePageData($request));
    }

    protected function attendancePageData(Request $request): array
    {
        $user = $request->user('tenant');
        $sessions = AcademicSession::query()->orderByDesc('start_date')->get();
        $currentSession = $sessions->firstWhere('is_current', true) ?? $sessions->first();

        if (! $currentSession) {
            $currentSession = AcademicSession::current();
            $sessions = AcademicSession::query()->orderByDesc('start_date')->get();
        }

        $classes = $this->availableClasses($user);
        $currentStaffId = $this->currentStaffId($user?->id);

        $className = $this->cleanString($request->string('class_name')->toString());
        $section = $this->cleanString($request->string('section')->toString());
        $sessionId = (int) ($request->integer('session_id') ?: $currentSession->id);
        $date = $request->date('date')?->toDateString() ?? now()->toDateString();
        $month = max(1, min(12, (int) ($request->integer('month') ?: now()->month)));
        $year = max(2020, min(2100, (int) ($request->integer('year') ?: now()->year)));
        $absenceDays = max(2, min(15, (int) ($request->integer('absence_days') ?: 3)));

        $classId = $this->resolveSelectedClassId(
            classes: $classes,
            requestedClassId: $request->integer('class_id'),
            className: $className,
            section: $section,
        );

        $selectedClass = $classId ? $classes->firstWhere('id', $classId) : null;

        if ($selectedClass) {
            $className = $selectedClass->name_en ?? $selectedClass->name;
            $section = $selectedClass->section_en ?? $selectedClass->section;
        }

        $students = $selectedClass
            ? Student::query()
                ->where('class_id', $selectedClass->id)
                ->where('is_active', true)
                ->orderBy('first_name')
                ->orderBy('last_name')
                ->orderBy('admission_number')
                ->orderBy('class_roll_no')
                ->get()
            : collect();

        $attendance = $this->attendanceRecords($sessionId, $selectedClass?->id, $date);
        $studentRows = $students
            ->values()
            ->map(fn (Student $student, int $index) => $this->studentRow($student, $attendance, $index + 1));
        $selectedStudentId = $request->integer('report_student_id') ?: $students->first()?->id;
        $selectedStudent = $selectedStudentId ? $students->firstWhere('id', $selectedStudentId) : null;

        return [
            'filters' => [
                'session_id' => (string) $sessionId,
                'class_id' => $selectedClass?->id ? (string) $selectedClass->id : '',
                'class_name' => $className ?? '',
                'section' => $section ?? '',
                'date' => $date,
                'month' => (string) $month,
                'year' => (string) $year,
                'absence_days' => (string) $absenceDays,
                'report_student_id' => $selectedStudent?->id ? (string) $selectedStudent->id : '',
            ],
            'session_options' => $sessions->map(fn (AcademicSession $session) => [
                'value' => (string) $session->id,
                'label' => $session->name,
                'is_current' => $session->is_current,
            ])->values()->all(),
            'class_options' => $classes->map(fn (SchoolClass $class) => [
                'value' => (string) $class->id,
                'name' => $class->name_en ?? $class->name,
                'section' => $class->section_en ?? $class->section,
                'label' => trim(($class->name_en ?? $class->name).' '.(($class->section_en ?? $class->section) ? '- '.($class->section_en ?? $class->section) : '')),
                'is_assigned' => (bool) (
                    ($class->teacher_id && $currentStaffId === $class->teacher_id)
                    || ($class->classTeacherAssignment && $class->classTeacherAssignment->staff_id === $currentStaffId)
                ),
            ])->values()->all(),
            'class_name_options' => $classes
                ->map(fn (SchoolClass $class) => $class->name_en ?? $class->name)
                ->filter()
                ->unique()
                ->values()
                ->map(fn (string $value) => ['value' => $value, 'label' => $value])
                ->all(),
            'section_options' => $classes
                ->when($className !== null, fn (Collection $items) => $items->filter(fn (SchoolClass $class) => ($class->name_en ?? $class->name) === $className))
                ->map(fn (SchoolClass $class) => $class->section_en ?? $class->section)
                ->filter()
                ->unique()
                ->values()
                ->map(fn (string $value) => ['value' => $value, 'label' => $value])
                ->all(),
            'class_section_map' => $classes
                ->mapWithKeys(fn (SchoolClass $class) => [($class->name_en ?? $class->name).'::'.($class->section_en ?? $class->section) => (string) $class->id])
                ->all(),
            'student_rows' => $studentRows->all(),
            'student_options' => $students->map(fn (Student $student) => [
                'value' => (string) $student->id,
                'label' => trim($student->first_name.' '.$student->last_name).' • '.($student->admission_number ?: $student->class_roll_no ?: 'No SR No.'),
            ])->values()->all(),
            'summary' => [
                'total_students' => $studentRows->count(),
                'present_count' => $studentRows->where('status', 'present')->count(),
                'absent_count' => $studentRows->where('status', 'absent')->count(),
                'late_count' => $studentRows->where('status', 'late')->count(),
                'marked_count' => $attendance->count(),
            ],
            'monthly_report' => $this->studentMonthlyReport($selectedStudent?->id, $sessionId, $month, $year),
            'yearly_report' => $this->studentYearlyReport($selectedStudent?->id, $sessionId, $year),
            'class_report_rows' => $this->classReportRows($students, $sessionId, $month, $year),
            'recent_notifications' => $this->recentNotifications($selectedClass?->id),
            'communication' => [
                'whatsapp_enabled' => $this->isWhatsappEnabled(SchoolCommunicationSettings::forTenant(tenant())),
            ],
            'routes' => [
                'index' => route('tenant.attendance.index'),
                'reports' => route('tenant.attendance.reports'),
                'logs' => route('tenant.attendance.logs'),
                'save' => route('tenant.attendance.store'),
                'send_absence_alerts' => route('tenant.attendance.send-absence-alerts'),
                'send_report' => route('tenant.attendance.send-report'),
            ],
        ];
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'session_id' => ['required', 'integer', 'exists:academic_sessions,id'],
            'class_id' => ['required', 'integer', 'exists:classes,id'],
            'date' => ['required', 'date'],
            'entries' => ['required', 'array', 'min:1'],
            'entries.*.student_id' => ['required', 'integer', 'exists:students,id'],
            'entries.*.status' => ['required', Rule::in(['present', 'absent', 'late', 'leave'])],
            'entries.*.notes' => ['nullable', 'string', 'max:500'],
            'send_absence_alerts' => ['nullable', 'boolean'],
            'absence_days' => ['nullable', 'integer', 'min:2', 'max:15'],
        ]);

        $schoolClass = $this->ensureClassAccess($request, (int) $validated['class_id']);
        $studentIds = Student::query()
            ->where('class_id', $schoolClass->id)
            ->pluck('id')
            ->all();

        DB::transaction(function () use ($validated, $studentIds, $request): void {
            foreach ($validated['entries'] as $entry) {
                if (! in_array((int) $entry['student_id'], $studentIds, true)) {
                    continue;
                }

                Attendance::query()->updateOrCreate(
                    [
                        'session_id' => $validated['session_id'],
                        'student_id' => $entry['student_id'],
                        'date' => $validated['date'],
                    ],
                    [
                        'class_id' => $validated['class_id'],
                        'marked_by_user_id' => $request->user('tenant')?->id,
                        'status' => $entry['status'],
                        'notes' => $this->cleanString($entry['notes'] ?? null),
                    ]
                );
            }
        });

        $message = 'Attendance saved successfully.';

        if (($validated['send_absence_alerts'] ?? false) === true) {
            $session = AcademicSession::query()->findOrFail($validated['session_id']);
            $results = $this->messaging->sendContinuousAbsenceAlerts(
                communication: SchoolCommunicationSettings::forTenant(tenant()),
                session: $session,
                class: $schoolClass,
                referenceDate: Carbon::parse($validated['date']),
                threshold: (int) ($validated['absence_days'] ?? 3),
                senderUser: $request->user('tenant'),
            );

            $message .= sprintf(
                ' Absence alerts: %d sent, %d failed, %d skipped.',
                $results['sent'],
                $results['failed'],
                $results['skipped'],
            );
        }

        return Redirect::route('tenant.attendance.index', [
            'session_id' => $validated['session_id'],
            'class_id' => $validated['class_id'],
            'date' => $validated['date'],
        ])->with('success', $message);
    }

    public function sendAbsenceAlerts(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'session_id' => ['required', 'integer', 'exists:academic_sessions,id'],
            'class_id' => ['required', 'integer', 'exists:classes,id'],
            'date' => ['required', 'date'],
            'absence_days' => ['required', 'integer', 'min:2', 'max:15'],
        ]);

        $schoolClass = $this->ensureClassAccess($request, (int) $validated['class_id']);
        $session = AcademicSession::query()->findOrFail($validated['session_id']);
        $results = $this->messaging->sendContinuousAbsenceAlerts(
            communication: SchoolCommunicationSettings::forTenant(tenant()),
            session: $session,
            class: $schoolClass,
            referenceDate: Carbon::parse($validated['date']),
            threshold: (int) $validated['absence_days'],
            senderUser: $request->user('tenant'),
        );

        return Redirect::route('tenant.attendance.index', [
            'session_id' => $validated['session_id'],
            'class_id' => $validated['class_id'],
            'date' => $validated['date'],
        ])->with(
            $results['failed'] > 0 ? 'error' : 'success',
            sprintf(
                'Continuous absence alerts processed: %d sent, %d failed, %d skipped.',
                $results['sent'],
                $results['failed'],
                $results['skipped'],
            )
        );
    }

    public function sendReport(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'session_id' => ['required', 'integer', 'exists:academic_sessions,id'],
            'student_id' => ['required', 'integer', 'exists:students,id'],
            'month' => ['required', 'integer', 'min:1', 'max:12'],
            'year' => ['required', 'integer', 'min:2020', 'max:2100'],
        ]);

        $student = Student::query()->with('schoolClass')->findOrFail($validated['student_id']);
        $this->ensureStudentAccess($request, $student);

        $result = $this->messaging->sendStudentReport(
            communication: SchoolCommunicationSettings::forTenant(tenant()),
            session: AcademicSession::query()->findOrFail($validated['session_id']),
            student: $student,
            month: (int) $validated['month'],
            year: (int) $validated['year'],
            senderUser: $request->user('tenant'),
        );

        $status = $result['failed_count'] > 0 ? 'error' : 'success';

        return Redirect::route('tenant.attendance.index', [
            'session_id' => $validated['session_id'],
            'class_id' => $student->class_id,
            'report_student_id' => $student->id,
            'month' => $validated['month'],
            'year' => $validated['year'],
        ])->with($status, $status === 'success'
            ? 'Attendance report sent to the student WhatsApp number.'
            : 'Attendance report could not be delivered.');
    }

    protected function availableClasses($user): Collection
    {
        $query = SchoolClass::query()
            ->with(['teacher:id,name,user_id', 'classTeacherAssignment'])
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn());

        if ($user && method_exists($user, 'hasRole') && $user->hasRole('staff')) {
            $staffId = $this->currentStaffId($user->id);

            if ($staffId) {
                $query->where(function (Builder $builder) use ($staffId): void {
                    $builder
                        ->where('teacher_id', $staffId)
                        ->orWhereHas('classTeacherAssignment', fn (Builder $assignmentQuery) => $assignmentQuery->where('staff_id', $staffId));
                });
            }
        }

        return $query->get();
    }

    protected function attendanceRecords(int $sessionId, ?int $classId, string $date): Collection
    {
        if (! $classId) {
            return collect();
        }

        return Attendance::query()
            ->where('session_id', $sessionId)
            ->where('class_id', $classId)
            ->whereDate('date', $date)
            ->get()
            ->keyBy('student_id');
    }

    protected function studentRow(Student $student, Collection $attendance, int $serialNumber): array
    {
        /** @var Attendance|null $record */
        $record = $attendance->get($student->id);

        return [
            'id' => $student->id,
            'serial_number' => $serialNumber,
            'sr_no' => $student->admission_number ?: $student->class_roll_no ?: 'N/A',
            'name' => trim($student->first_name.' '.$student->last_name),
            'father_name' => $student->father_name ?: 'N/A',
            'contact_number' => $student->contact_number,
            'status' => $record?->status ?? 'present',
            'notes' => $record?->notes ?? '',
            'is_marked' => $record !== null,
        ];
    }

    protected function studentMonthlyReport(?int $studentId, int $sessionId, int $month, int $year): ?array
    {
        if (! $studentId) {
            return null;
        }

        $student = Student::query()->with('schoolClass')->find($studentId);

        if (! $student) {
            return null;
        }

        $records = Attendance::query()
            ->where('session_id', $sessionId)
            ->where('student_id', $studentId)
            ->whereYear('date', $year)
            ->whereMonth('date', $month)
            ->orderBy('date')
            ->get();

        $workingDays = $records->count();
        $presentDays = $records->whereIn('status', ['present', 'late'])->count();
        $absentDays = $records->where('status', 'absent')->count();
        $lateDays = $records->where('status', 'late')->count();

        return [
            'student_id' => $student->id,
            'student_name' => trim($student->first_name.' '.$student->last_name),
            'class_label' => trim((string) ($student->schoolClass?->name ?? '').' '.((string) ($student->schoolClass?->section ?? ''))),
            'working_days' => $workingDays,
            'present_days' => $presentDays,
            'absent_days' => $absentDays,
            'late_days' => $lateDays,
            'attendance_percentage' => $workingDays > 0 ? round(($presentDays / $workingDays) * 100, 1) : 0,
            'days' => $records->map(fn (Attendance $record) => [
                'date' => $record->date?->format('d M Y'),
                'status' => $record->status,
            ])->values()->all(),
        ];
    }

    protected function studentYearlyReport(?int $studentId, int $sessionId, int $year): ?array
    {
        if (! $studentId) {
            return null;
        }

        $monthly = Attendance::query()
            ->selectRaw('MONTH(date) as month_number')
            ->selectRaw("SUM(CASE WHEN status IN ('present','late') THEN 1 ELSE 0 END) as present_days")
            ->selectRaw("SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as absent_days")
            ->selectRaw("SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) as late_days")
            ->selectRaw('COUNT(*) as working_days')
            ->where('session_id', $sessionId)
            ->where('student_id', $studentId)
            ->whereYear('date', $year)
            ->groupBy(DB::raw('MONTH(date)'))
            ->orderBy(DB::raw('MONTH(date)'))
            ->get();

        $present = (int) $monthly->sum('present_days');
        $absent = (int) $monthly->sum('absent_days');
        $working = (int) $monthly->sum('working_days');

        return [
            'year' => $year,
            'present_days' => $present,
            'absent_days' => $absent,
            'late_days' => (int) $monthly->sum('late_days'),
            'working_days' => $working,
            'attendance_percentage' => $working > 0 ? round(($present / $working) * 100, 1) : 0,
            'months' => $monthly->map(fn ($row) => [
                'label' => Carbon::createFromDate($year, (int) $row->month_number, 1)->format('M'),
                'present_days' => (int) $row->present_days,
                'absent_days' => (int) $row->absent_days,
                'late_days' => (int) $row->late_days,
                'working_days' => (int) $row->working_days,
            ])->values()->all(),
        ];
    }

    protected function classReportRows(Collection $students, int $sessionId, int $month, int $year): array
    {
        if ($students->isEmpty()) {
            return [];
        }

        $studentIds = $students->pluck('id');

        $monthly = Attendance::query()
            ->select('student_id')
            ->selectRaw("SUM(CASE WHEN status IN ('present','late') THEN 1 ELSE 0 END) as month_present")
            ->selectRaw("SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as month_absent")
            ->selectRaw('COUNT(*) as month_working')
            ->where('session_id', $sessionId)
            ->whereIn('student_id', $studentIds)
            ->whereYear('date', $year)
            ->whereMonth('date', $month)
            ->groupBy('student_id')
            ->get()
            ->keyBy('student_id');

        $yearly = Attendance::query()
            ->select('student_id')
            ->selectRaw("SUM(CASE WHEN status IN ('present','late') THEN 1 ELSE 0 END) as year_present")
            ->selectRaw("SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) as year_absent")
            ->selectRaw('COUNT(*) as year_working')
            ->where('session_id', $sessionId)
            ->whereIn('student_id', $studentIds)
            ->whereYear('date', $year)
            ->groupBy('student_id')
            ->get()
            ->keyBy('student_id');

        return $students->map(function (Student $student) use ($monthly, $yearly): array {
            $month = $monthly->get($student->id);
            $year = $yearly->get($student->id);
            $monthWorking = (int) ($month->month_working ?? 0);
            $yearWorking = (int) ($year->year_working ?? 0);

            return [
                'student_id' => $student->id,
                'sr_no' => $student->admission_number ?: $student->class_roll_no ?: 'N/A',
                'name' => trim($student->first_name.' '.$student->last_name),
                'father_name' => $student->father_name ?: 'N/A',
                'month_present' => (int) ($month->month_present ?? 0),
                'month_absent' => (int) ($month->month_absent ?? 0),
                'month_percentage' => $monthWorking > 0 ? round(((int) ($month->month_present ?? 0) / $monthWorking) * 100, 1) : 0,
                'year_present' => (int) ($year->year_present ?? 0),
                'year_absent' => (int) ($year->year_absent ?? 0),
                'year_percentage' => $yearWorking > 0 ? round(((int) ($year->year_present ?? 0) / $yearWorking) * 100, 1) : 0,
            ];
        })->values()->all();
    }

    protected function recentNotifications(?int $classId): array
    {
        return AttendanceNotification::query()
            ->with('student:id,first_name,last_name,class_id')
            ->when($classId, function (Builder $query) use ($classId): void {
                $query->whereHas('student', fn (Builder $studentQuery) => $studentQuery->where('class_id', $classId));
            })
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn (AttendanceNotification $notification) => [
                'id' => $notification->id,
                'type' => $notification->type,
                'student_name' => $notification->student
                    ? trim($notification->student->first_name.' '.$notification->student->last_name)
                    : 'Student',
                'recipient_phone' => $notification->recipient_phone,
                'status' => $notification->status,
                'attendance_date' => $notification->attendance_date?->format('d M Y'),
                'report_label' => $notification->report_month && $notification->report_year
                    ? Carbon::createFromDate($notification->report_year, $notification->report_month, 1)->format('M Y')
                    : null,
                'created_at' => $notification->created_at?->format('d M Y h:i A'),
            ])
            ->values()
            ->all();
    }

    protected function ensureClassAccess(Request $request, int $classId): SchoolClass
    {
        $class = SchoolClass::query()->findOrFail($classId);

        $allowed = $this->availableClasses($request->user('tenant'))
            ->pluck('id')
            ->contains($classId);

        abort_unless($allowed, 403);

        return $class;
    }

    protected function ensureStudentAccess(Request $request, Student $student): void
    {
        if (! $student->class_id) {
            abort(403);
        }

        $this->ensureClassAccess($request, (int) $student->class_id);
    }

    protected function resolveSelectedClassId(
        Collection $classes,
        ?int $requestedClassId,
        ?string $className,
        ?string $section,
    ): ?int {
        if ($requestedClassId && $classes->pluck('id')->contains($requestedClassId)) {
            return $requestedClassId;
        }

        if ($className !== null && $section !== null) {
            $match = $classes->first(fn (SchoolClass $class) => ($class->name_en ?? $class->name) === $className
                && ($class->section_en ?? $class->section) === $section);

            if ($match) {
                return $match->id;
            }
        }

        return $classes->first()?->id;
    }

    protected function cleanString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim((string) $value);

        return $cleaned === '' ? null : $cleaned;
    }

    protected function isWhatsappEnabled(array $communication): bool
    {
        return (bool) (($communication['whatsapp']['enabled'] ?? false)
            || (($communication['twilio']['enabled'] ?? false) && filled($communication['twilio']['whatsapp_from_number'] ?? null)));
    }

    protected function currentStaffId(?int $userId): ?int
    {
        if (! $userId) {
            return null;
        }

        return Staff::query()->where('user_id', $userId)->value('id');
    }
}
