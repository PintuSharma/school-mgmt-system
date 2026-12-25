<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Exam;
use App\Models\Tenant\FinalExamSeatingArrangement;
use App\Support\FinalExamSeatingArrangementGenerator;
use App\Support\TenantFeatureAccess;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Validator;
use Inertia\Inertia;
use Inertia\Response;
use Yajra\DataTables\Facades\DataTables;

class ExamController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        if ($request->has('draw')) {
            $query = Exam::query()->with(['schoolClass', 'subject']);

            return DataTables::eloquent($query)
                ->filterColumn('school_class', function ($q, string $keyword): void {
                    $q->whereHas('schoolClass', fn ($c) => $c->where('name', 'like', "%{$keyword}%"));
                })
                ->filterColumn('subject', function ($q, string $keyword): void {
                    $q->whereHas('subject', fn ($s) => $s->where('name', 'like', "%{$keyword}%"));
                })
                ->toJson();
        }

        $allExams = Exam::with(['schoolClass', 'subject'])
            ->orderBy('date')
            ->orderBy('class_id')
            ->get();
        $exams = Exam::with(['schoolClass', 'subject'])->orderBy('date')->paginate(12);
        $dateSheetExams = $allExams->where('type', 'datesheet')->values();
        $user = request()->user('tenant');
        $canAccessSeatingArrangement = ($user?->hasRole('admin') ?? false)
            || ($user?->can('tenant.final-exam-seating.view') ?? false);
        $dateSheetClasses = $dateSheetExams
            ->map(fn (Exam $exam) => [
                'id' => $exam->schoolClass?->id,
                'name_en' => $this->formatClassLabel($exam->schoolClass, 'en'),
                'name_hi' => $this->formatClassLabel($exam->schoolClass, 'hi'),
                'sort_order' => $this->classSortOrder($exam->schoolClass),
            ])
            ->filter(fn (array $class) => filled($class['id']))
            ->unique('id')
            ->sortBy([
                ['sort_order', 'asc'],
                ['name_en', 'asc'],
            ])
            ->values();

        $scheduleByDate = $dateSheetExams
            ->groupBy(fn (Exam $exam) => $exam->date?->format('Y-m-d'))
            ->map(function (Collection $dateExams, string $dateKey) use ($dateSheetClasses) {
                /** @var Carbon $date */
                $date = Carbon::parse($dateKey);
                $shiftGroups = $dateExams
                    ->groupBy(fn (Exam $exam) => $this->normalizeShiftKey((string) $exam->name))
                    ->sortKeysUsing(fn (string $left, string $right) => $this->shiftSortOrder($left) <=> $this->shiftSortOrder($right))
                    ->map(function (Collection $shiftExams, string $shiftKey) use ($dateSheetClasses) {
                        $labels = $this->shiftLabels($shiftKey);

                        return [
                            'shift_key' => $shiftKey,
                            'shift_label_en' => $labels['en'],
                            'shift_label_hi' => $labels['hi'],
                            'class_cells' => $dateSheetClasses->map(function (array $class) use ($shiftExams) {
                                $subjects = $shiftExams
                                    ->filter(fn (Exam $exam) => (int) $exam->class_id === (int) $class['id'])
                                    ->map(fn (Exam $exam) => [
                                        'en' => $exam->subject?->name_en ?: $exam->subject?->name ?: $exam->name,
                                        'hi' => $exam->subject?->name_hi ?: $exam->subject?->name ?: $exam->name,
                                    ])
                                    ->filter(fn (array $subject) => filled($subject['en']) || filled($subject['hi']))
                                    ->values()
                                    ->all();

                                return [
                                    'class_id' => $class['id'],
                                    'subjects' => $subjects,
                                ];
                            })->values(),
                        ];
                    })
                    ->values()
                    ->all();

                return [
                    'date' => $date->format('Y-m-d'),
                    'date_label' => $date->format('d.m.Y'),
                    'day_label_en' => $date->format('l'),
                    'day_label_hi' => $this->hindiDayName($date),
                    'is_holiday' => false,
                    'holiday_label_en' => null,
                    'holiday_label_hi' => null,
                    'shift_rows' => $shiftGroups,
                ];
            });

        $dateSheetRows = collect();
        $firstDate = $dateSheetExams->min('date');
        $lastDate = $dateSheetExams->max('date');

        if ($firstDate && $lastDate) {
            $currentDate = Carbon::parse($firstDate)->startOfDay();
            $endDate = Carbon::parse($lastDate)->startOfDay();

            while ($currentDate->lte($endDate)) {
                $dateKey = $currentDate->format('Y-m-d');
                $existingRow = $scheduleByDate->get($dateKey);

                $dateSheetRows->push($existingRow ?? [
                    'date' => $dateKey,
                    'date_label' => $currentDate->format('d.m.Y'),
                    'day_label_en' => $currentDate->format('l'),
                    'day_label_hi' => $this->hindiDayName($currentDate),
                    'is_holiday' => true,
                    'holiday_label_en' => $currentDate->format('d.m.Y').' '.$currentDate->format('l').' (Holiday)',
                    'holiday_label_hi' => $currentDate->format('d.m.Y').' '.$this->hindiDayName($currentDate).' (अवकाश)',
                    'shift_rows' => [],
                ]);

                $currentDate->addDay();
            }
        }

        return Inertia::render('Tenant/Exams/Index', [
            'exams' => $exams,
            'date_sheet' => [
                'school_name' => (string) (tenant()?->displayName() ?? config('app.name')),
                'title_en' => 'Half-Yearly Examination Datesheet',
                'title_hi' => 'अर्द्धवार्षिक परीक्षा समय सारणी',
                'note_en' => 'Note: Classes 6, 7, 8 First Shift (10:30 AM to 01:00 PM), Classes 9, 11 First Shift (09:30 AM to 12:45 PM), Classes 10, 12 Second Shift (01:15 PM to 04:30 PM).',
                'note_hi' => 'नोट : कक्षा 6, 7, 8 प्रथम पारी (प्रातः 10:30 से अपराह्न 01:00 तक), कक्षा 9, 11 प्रथम पारी (प्रातः 09:30 से अपराह्न 12:45 तक), कक्षा 10, 12 द्वितीय पारी (अपराह्न 01:15 से सायं 04:30 तक)।',
                'language_mode' => 'bilingual',
                'classes' => $dateSheetClasses->values()->all(),
                'rows' => $dateSheetRows->values()->all(),
            ],
            'routes' => [
                'seating_arrangement' => $canAccessSeatingArrangement
                    && TenantFeatureAccess::hasForCurrentTenant(TenantFeatureAccess::FINAL_EXAM_SEATING_ARRANGEMENT)
                    ? route('tenant.exams.seating-arrangement')
                    : null,
            ],
        ]);
    }

    protected function hindiDayName(Carbon $date): string
    {
        return match ($date->dayOfWeek) {
            Carbon::SUNDAY => 'रविवार',
            Carbon::MONDAY => 'सोमवार',
            Carbon::TUESDAY => 'मंगलवार',
            Carbon::WEDNESDAY => 'बुधवार',
            Carbon::THURSDAY => 'गुरुवार',
            Carbon::FRIDAY => 'शुक्रवार',
            Carbon::SATURDAY => 'शनिवार',
            default => '',
        };
    }

    protected function normalizeShiftKey(string $value): string
    {
        $normalized = strtolower(trim($value));

        return match ($normalized) {
            'first shift', 'प्रथम पारी' => 'first_shift',
            'second shift', 'द्वितीय पारी' => 'second_shift',
            default => str_replace(' ', '_', $normalized),
        };
    }

    /**
     * @return array{en: string, hi: string}
     */
    protected function shiftLabels(string $shiftKey): array
    {
        return match ($shiftKey) {
            'first_shift' => ['en' => 'First Shift', 'hi' => 'प्रथम पारी'],
            'second_shift' => ['en' => 'Second Shift', 'hi' => 'द्वितीय पारी'],
            default => ['en' => ucfirst(str_replace('_', ' ', $shiftKey)), 'hi' => ucfirst(str_replace('_', ' ', $shiftKey))],
        };
    }

    protected function shiftSortOrder(string $shiftKey): int
    {
        return match ($shiftKey) {
            'first_shift' => 1,
            'second_shift' => 2,
            default => 99,
        };
    }

    protected function classSortOrder(?\App\Models\Tenant\SchoolClass $class): int
    {
        $label = $class?->name_en ?: $class?->name ?: '';
        preg_match('/\d+/', (string) $label, $matches);

        return isset($matches[0]) ? (int) $matches[0] : 999;
    }

    protected function formatClassLabel(?\App\Models\Tenant\SchoolClass $class, string $language): string
    {
        $label = $language === 'hi'
            ? ($class?->name_hi ?: $class?->name_en ?: $class?->name ?: '')
            : ($class?->name_en ?: $class?->name_hi ?: $class?->name ?: '');

        return trim(($language === 'hi' ? 'कक्षा ' : 'Class ').$label);
    }

    public function seatingArrangementIndex(): Response
    {
        $arrangements = FinalExamSeatingArrangement::query()
            ->latest()
            ->get()
            ->map(fn (FinalExamSeatingArrangement $arrangement) => [
                'id' => $arrangement->id,
                'school_name' => $arrangement->school_name,
                'exam_name' => $arrangement->exam_name,
                'rooms_count' => count($arrangement->generated_layout['rooms'] ?? []),
                'total_seats' => (int) ($arrangement->generated_layout['total_seats'] ?? 0),
                'filled_seats' => (int) ($arrangement->generated_layout['filled_seats'] ?? 0),
                'created_at' => $arrangement->created_at?->format('d M Y h:i A'),
                'show_url' => route('tenant.exams.seating-arrangement.show', $arrangement),
                'edit_url' => route('tenant.exams.seating-arrangement.edit', $arrangement),
                'delete_url' => route('tenant.exams.seating-arrangement.destroy', $arrangement),
            ])
            ->values();

        return Inertia::render('Tenant/Exams/SeatingArrangementIndex', [
            'arrangements' => $arrangements,
            'create_url' => route('tenant.exams.seating-arrangement.create'),
        ]);
    }

    public function createSeatingArrangement(): Response
    {
        return Inertia::render('Tenant/Exams/SeatingArrangement', [
            'mode' => 'create',
            'form' => $this->blankSeatingForm(),
            'preview' => null,
            'saved_arrangement' => null,
            'recent_arrangements' => $this->recentSeatingArrangements(),
            'submit_url' => route('tenant.exams.seating-arrangement.generate'),
            'index_url' => route('tenant.exams.seating-arrangement'),
            'create_url' => route('tenant.exams.seating-arrangement.create'),
            'edit_url' => null,
            'delete_url' => null,
        ]);
    }

    public function generateSeatingArrangement(Request $request, FinalExamSeatingArrangementGenerator $generator): RedirectResponse
    {
        $validated = $this->validateSeatingArrangementRequest($request);
        $generatedLayout = $generator->generate($validated);

        $arrangement = FinalExamSeatingArrangement::create([
            'school_name' => trim((string) $validated['school_name']),
            'exam_name' => trim((string) $validated['exam_name']),
            'skipped_roll_numbers' => $generatedLayout['skipped_roll_numbers'],
            'rooms' => $this->normalizeRoomsForStorage($validated['rooms']),
            'generated_layout' => $generatedLayout,
            'created_by' => $request->user('tenant')?->id,
            'updated_by' => $request->user('tenant')?->id,
        ]);

        return Redirect::route('tenant.exams.seating-arrangement.show', $arrangement)
            ->with('success', 'Final exam seating arrangement saved successfully.');
    }

    public function showSeatingArrangement(FinalExamSeatingArrangement $seatingArrangement): Response
    {
        return Inertia::render('Tenant/Exams/SeatingArrangement', [
            'mode' => 'show',
            'form' => $this->normalizeSeatingForm([
                'school_name' => $seatingArrangement->school_name,
                'exam_name' => $seatingArrangement->exam_name,
                'skipped_roll_numbers' => implode(', ', $seatingArrangement->skipped_roll_numbers ?? []),
                'rooms' => $seatingArrangement->rooms ?? [],
            ]),
            'preview' => $seatingArrangement->generated_layout,
            'saved_arrangement' => [
                'id' => $seatingArrangement->id,
                'created_at' => $seatingArrangement->created_at?->format('d M Y h:i A'),
            ],
            'recent_arrangements' => $this->recentSeatingArrangements(),
            'submit_url' => route('tenant.exams.seating-arrangement.update', $seatingArrangement),
            'index_url' => route('tenant.exams.seating-arrangement'),
            'create_url' => route('tenant.exams.seating-arrangement.create'),
            'edit_url' => route('tenant.exams.seating-arrangement.edit', $seatingArrangement),
            'delete_url' => route('tenant.exams.seating-arrangement.destroy', $seatingArrangement),
        ]);
    }

    public function editSeatingArrangement(FinalExamSeatingArrangement $seatingArrangement): Response
    {
        return Inertia::render('Tenant/Exams/SeatingArrangement', [
            'mode' => 'edit',
            'form' => $this->normalizeSeatingForm([
                'school_name' => $seatingArrangement->school_name,
                'exam_name' => $seatingArrangement->exam_name,
                'skipped_roll_numbers' => implode(', ', $seatingArrangement->skipped_roll_numbers ?? []),
                'rooms' => $seatingArrangement->rooms ?? [],
            ]),
            'preview' => $seatingArrangement->generated_layout,
            'saved_arrangement' => [
                'id' => $seatingArrangement->id,
                'created_at' => $seatingArrangement->created_at?->format('d M Y h:i A'),
            ],
            'recent_arrangements' => $this->recentSeatingArrangements(),
            'submit_url' => route('tenant.exams.seating-arrangement.update', $seatingArrangement),
            'index_url' => route('tenant.exams.seating-arrangement'),
            'create_url' => route('tenant.exams.seating-arrangement.create'),
            'edit_url' => route('tenant.exams.seating-arrangement.edit', $seatingArrangement),
            'delete_url' => route('tenant.exams.seating-arrangement.destroy', $seatingArrangement),
        ]);
    }

    public function updateSeatingArrangement(
        Request $request,
        FinalExamSeatingArrangement $seatingArrangement,
        FinalExamSeatingArrangementGenerator $generator,
    ): RedirectResponse {
        $validated = $this->validateSeatingArrangementRequest($request);
        $generatedLayout = $generator->generate($validated);

        $seatingArrangement->update([
            'school_name' => trim((string) $validated['school_name']),
            'exam_name' => trim((string) $validated['exam_name']),
            'skipped_roll_numbers' => $generatedLayout['skipped_roll_numbers'],
            'rooms' => $this->normalizeRoomsForStorage($validated['rooms']),
            'generated_layout' => $generatedLayout,
            'updated_by' => $request->user('tenant')?->id,
        ]);

        return Redirect::route('tenant.exams.seating-arrangement.show', $seatingArrangement)
            ->with('success', 'Final exam seating arrangement updated successfully.');
    }

    public function destroySeatingArrangement(FinalExamSeatingArrangement $seatingArrangement): RedirectResponse
    {
        $seatingArrangement->delete();

        return Redirect::route('tenant.exams.seating-arrangement')
            ->with('success', 'Final exam seating arrangement deleted successfully.');
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function recentSeatingArrangements(): array
    {
        return FinalExamSeatingArrangement::query()
            ->latest()
            ->take(10)
            ->get()
            ->map(fn (FinalExamSeatingArrangement $arrangement) => [
                'id' => $arrangement->id,
                'school_name' => $arrangement->school_name,
                'exam_name' => $arrangement->exam_name,
                'rooms_count' => count($arrangement->generated_layout['rooms'] ?? []),
                'created_at' => $arrangement->created_at?->format('d M Y h:i A'),
                'show_url' => route('tenant.exams.seating-arrangement.show', $arrangement),
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    protected function validateSeatingArrangementRequest(Request $request): array
    {
        $validated = $request->validate([
            'school_name' => ['required', 'string', 'max:255'],
            'exam_name' => ['required', 'string', 'max:255'],
            'skipped_roll_numbers' => ['nullable', 'string', 'max:5000'],
            'rooms' => ['required', 'array', 'min:1', 'max:20'],
            'rooms.*.room_number' => ['required', 'string', 'max:100'],
            'rooms.*.rows' => ['required', 'integer', 'min:1', 'max:60'],
            'rooms.*.columns' => ['required', 'integer', 'min:1', 'max:20'],
            'rooms.*.desk_mode' => ['required', 'in:single,double'],
            'rooms.*.ranges' => ['required', 'array', 'min:1', 'max:20'],
            'rooms.*.ranges.*.label' => ['nullable', 'string', 'max:100'],
            'rooms.*.ranges.*.arrangement_mode' => ['nullable', 'in:sequential,interleaved'],
            'rooms.*.ranges.*.start_roll_number' => ['required', 'regex:/^\d+$/'],
            'rooms.*.ranges.*.end_roll_number' => ['required', 'regex:/^\d+$/'],
            'rooms.*.ranges.*.second_start_roll_number' => ['nullable', 'regex:/^\d+$/'],
            'rooms.*.ranges.*.second_end_roll_number' => ['nullable', 'regex:/^\d+$/'],
            'rooms.*.ranges.*.interleaved_ranges' => ['nullable', 'array', 'max:10'],
            'rooms.*.ranges.*.interleaved_ranges.*.start_roll_number' => ['nullable', 'regex:/^\d+$/'],
            'rooms.*.ranges.*.interleaved_ranges.*.end_roll_number' => ['nullable', 'regex:/^\d+$/'],
        ]);

        validator($validated, [])->after(function (Validator $validator) use ($validated): void {
            foreach ($validated['rooms'] as $roomIndex => $room) {
                if (count($room['ranges']) !== (int) $room['columns']) {
                    $validator->errors()->add("rooms.{$roomIndex}.ranges", 'Each room must define one roll-number range for every column.');
                }

                foreach ($room['ranges'] as $rangeIndex => $range) {
                    $start = (int) $range['start_roll_number'];
                    $end = (int) $range['end_roll_number'];

                    if ($start > $end) {
                        $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.end_roll_number", 'The end roll number must be greater than or equal to the start roll number.');
                    }

                    if (($end - $start) > 5000) {
                        $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.end_roll_number", 'A single range cannot exceed 5001 roll numbers.');
                    }

                    $secondStartRaw = trim((string) ($range['second_start_roll_number'] ?? ''));
                    $secondEndRaw = trim((string) ($range['second_end_roll_number'] ?? ''));

                    if ($secondStartRaw !== '' || $secondEndRaw !== '') {
                        if ($secondStartRaw === '') {
                            $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.second_start_roll_number", 'Enter the Seat 2 start roll number.');
                        }

                        if ($secondEndRaw === '') {
                            $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.second_end_roll_number", 'Enter the Seat 2 end roll number.');
                        }

                        if ($secondStartRaw !== '' && $secondEndRaw !== '') {
                            $secondStart = (int) $secondStartRaw;
                            $secondEnd = (int) $secondEndRaw;

                            if ($secondStart > $secondEnd) {
                                $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.second_end_roll_number", 'The Seat 2 end roll number must be greater than or equal to the start roll number.');
                            }

                            if (($secondEnd - $secondStart) > 5000) {
                                $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.second_end_roll_number", 'A single range cannot exceed 5001 roll numbers.');
                            }
                        }
                    }

                    foreach (($range['interleaved_ranges'] ?? []) as $extraIndex => $extraRange) {
                        $extraStartRaw = trim((string) ($extraRange['start_roll_number'] ?? ''));
                        $extraEndRaw = trim((string) ($extraRange['end_roll_number'] ?? ''));

                        if ($extraStartRaw === '' && $extraEndRaw === '') {
                            continue;
                        }

                        if ($extraStartRaw === '') {
                            $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.interleaved_ranges.{$extraIndex}.start_roll_number", 'Enter start roll number.');
                        }

                        if ($extraEndRaw === '') {
                            $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.interleaved_ranges.{$extraIndex}.end_roll_number", 'Enter end roll number.');
                        }

                        if ($extraStartRaw !== '' && $extraEndRaw !== '') {
                            $extraStart = (int) $extraStartRaw;
                            $extraEnd = (int) $extraEndRaw;

                            if ($extraStart > $extraEnd) {
                                $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.interleaved_ranges.{$extraIndex}.end_roll_number", 'End roll number must be >= start roll number.');
                            }

                            if (($extraEnd - $extraStart) > 5000) {
                                $validator->errors()->add("rooms.{$roomIndex}.ranges.{$rangeIndex}.interleaved_ranges.{$extraIndex}.end_roll_number", 'A single range cannot exceed 5001 roll numbers.');
                            }
                        }
                    }
                }
            }
        })->validate();

        return $validated;
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankSeatingForm(): array
    {
        return [
            'school_name' => (string) (tenant()?->displayName() ?? config('app.name')),
            'exam_name' => 'Final Exam',
            'skipped_roll_numbers' => '',
            'rooms' => [
                [
                    'room_number' => '101',
                    'rows' => '5',
                    'columns' => '4',
                    'desk_mode' => 'single',
                    'ranges' => [
                        ['label' => 'Column 1', 'arrangement_mode' => 'sequential', 'start_roll_number' => '', 'end_roll_number' => '', 'second_start_roll_number' => '', 'second_end_roll_number' => '', 'interleaved_ranges' => []],
                        ['label' => 'Column 2', 'arrangement_mode' => 'sequential', 'start_roll_number' => '', 'end_roll_number' => '', 'second_start_roll_number' => '', 'second_end_roll_number' => '', 'interleaved_ranges' => []],
                        ['label' => 'Column 3', 'arrangement_mode' => 'sequential', 'start_roll_number' => '', 'end_roll_number' => '', 'second_start_roll_number' => '', 'second_end_roll_number' => '', 'interleaved_ranges' => []],
                        ['label' => 'Column 4', 'arrangement_mode' => 'sequential', 'start_roll_number' => '', 'end_roll_number' => '', 'second_start_roll_number' => '', 'second_end_roll_number' => '', 'interleaved_ranges' => []],
                    ],
                ],
            ],
        ];
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    protected function normalizeSeatingForm(array $validated): array
    {
        return [
            'school_name' => (string) $validated['school_name'],
            'exam_name' => (string) $validated['exam_name'],
            'skipped_roll_numbers' => (string) ($validated['skipped_roll_numbers'] ?? ''),
            'rooms' => collect($validated['rooms'])
                ->map(fn (array $room) => [
                    'room_number' => (string) $room['room_number'],
                    'rows' => (string) $room['rows'],
                    'columns' => (string) $room['columns'],
                    'desk_mode' => (string) $room['desk_mode'],
                    'ranges' => collect($room['ranges'])
                        ->map(fn (array $range, int $index) => [
                            'label' => (string) ($range['label'] ?? 'Column '.($index + 1)),
                            'arrangement_mode' => (string) ($range['arrangement_mode'] ?? 'sequential'),
                            'start_roll_number' => (string) $range['start_roll_number'],
                            'end_roll_number' => (string) $range['end_roll_number'],
                            'second_start_roll_number' => (string) ($range['second_start_roll_number'] ?? ''),
                            'second_end_roll_number' => (string) ($range['second_end_roll_number'] ?? ''),
                            'interleaved_ranges' => collect($range['interleaved_ranges'] ?? [])
                                ->map(fn (array $extra) => [
                                    'start_roll_number' => (string) ($extra['start_roll_number'] ?? ''),
                                    'end_roll_number' => (string) ($extra['end_roll_number'] ?? ''),
                                ])
                                ->values()
                                ->all(),
                        ])
                        ->values()
                        ->all(),
                ])
                ->values()
                ->all(),
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $rooms
     * @return array<int, array<string, mixed>>
     */
    protected function normalizeRoomsForStorage(array $rooms): array
    {
        return collect($rooms)
            ->map(fn (array $room) => [
                'room_number' => trim((string) $room['room_number']),
                'rows' => (int) $room['rows'],
                'columns' => (int) $room['columns'],
                'desk_mode' => (string) $room['desk_mode'],
                'ranges' => collect($room['ranges'])
                    ->map(fn (array $range, int $index) => [
                        'label' => trim((string) ($range['label'] ?? 'Column '.($index + 1))),
                        'arrangement_mode' => (string) ($range['arrangement_mode'] ?? 'sequential'),
                        'start_roll_number' => trim((string) $range['start_roll_number']),
                        'end_roll_number' => trim((string) $range['end_roll_number']),
                        'second_start_roll_number' => trim((string) ($range['second_start_roll_number'] ?? '')),
                        'second_end_roll_number' => trim((string) ($range['second_end_roll_number'] ?? '')),
                        'interleaved_ranges' => collect($range['interleaved_ranges'] ?? [])
                            ->map(fn (array $extra) => [
                                'start_roll_number' => trim((string) ($extra['start_roll_number'] ?? '')),
                                'end_roll_number' => trim((string) ($extra['end_roll_number'] ?? '')),
                            ])
                            ->filter(fn (array $extra) => $extra['start_roll_number'] !== '' && $extra['end_roll_number'] !== '')
                            ->values()
                            ->all(),
                    ])
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();
    }
}
