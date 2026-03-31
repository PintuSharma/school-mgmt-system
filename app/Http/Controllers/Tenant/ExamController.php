<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Exam;
use App\Models\Tenant\FinalExamSeatingArrangement;
use App\Support\FinalExamSeatingArrangementGenerator;
use App\Support\TenantFeatureAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Validator;
use Inertia\Inertia;
use Inertia\Response;

class ExamController extends Controller
{
    public function index(): Response
    {
        $exams = Exam::with(['schoolClass', 'subject'])->orderBy('date')->paginate(12);
        $user = request()->user('tenant');
        $canAccessSeatingArrangement = ($user?->hasRole('admin') ?? false)
            || ($user?->can('tenant.final-exam-seating.view') ?? false);

        return Inertia::render('Tenant/Exams/Index', [
            'exams' => $exams,
            'routes' => [
                'seating_arrangement' => $canAccessSeatingArrangement
                    && TenantFeatureAccess::hasForCurrentTenant(TenantFeatureAccess::FINAL_EXAM_SEATING_ARRANGEMENT)
                    ? route('tenant.exams.seating-arrangement')
                    : null,
            ],
        ]);
    }

    public function seatingArrangement(): Response
    {
        $recentArrangements = FinalExamSeatingArrangement::query()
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
            ->values();

        return Inertia::render('Tenant/Exams/SeatingArrangement', [
            'form' => $this->blankSeatingForm(),
            'preview' => null,
            'saved_arrangement' => null,
            'recent_arrangements' => $recentArrangements,
            'submit_url' => route('tenant.exams.seating-arrangement.generate'),
            'index_url' => route('tenant.exams.index'),
        ]);
    }

    public function generateSeatingArrangement(Request $request, FinalExamSeatingArrangementGenerator $generator): RedirectResponse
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
            'rooms.*.ranges.*.start_roll_number' => ['required', 'regex:/^\d+$/'],
            'rooms.*.ranges.*.end_roll_number' => ['required', 'regex:/^\d+$/'],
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
                }
            }
        })->validate();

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
        $recentArrangements = FinalExamSeatingArrangement::query()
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
            ->values();

        return Inertia::render('Tenant/Exams/SeatingArrangement', [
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
            'recent_arrangements' => $recentArrangements,
            'submit_url' => route('tenant.exams.seating-arrangement.generate'),
            'index_url' => route('tenant.exams.index'),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    protected function blankSeatingForm(): array
    {
        return [
            'school_name' => (string) (tenant()?->data['name'] ?? config('app.name')),
            'exam_name' => 'Final Exam',
            'skipped_roll_numbers' => '',
            'rooms' => [
                [
                    'room_number' => '101',
                    'rows' => '5',
                    'columns' => '4',
                    'desk_mode' => 'single',
                    'ranges' => [
                        ['label' => 'Column 1', 'start_roll_number' => '', 'end_roll_number' => ''],
                        ['label' => 'Column 2', 'start_roll_number' => '', 'end_roll_number' => ''],
                        ['label' => 'Column 3', 'start_roll_number' => '', 'end_roll_number' => ''],
                        ['label' => 'Column 4', 'start_roll_number' => '', 'end_roll_number' => ''],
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
                            'start_roll_number' => (string) $range['start_roll_number'],
                            'end_roll_number' => (string) $range['end_roll_number'],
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
                        'start_roll_number' => trim((string) $range['start_roll_number']),
                        'end_roll_number' => trim((string) $range['end_roll_number']),
                    ])
                    ->values()
                    ->all(),
            ])
            ->values()
            ->all();
    }
}
