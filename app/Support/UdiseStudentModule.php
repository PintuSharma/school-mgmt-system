<?php

declare(strict_types=1);

namespace App\Support;

use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UdiseStudentModule
{
    /**
     * @return array<string, mixed>
     */
    public function filters(Request $request): array
    {
        $className = $this->cleanString($request->query('class_name'));
        $section = $this->cleanString($request->query('section'));

        return [
            'class_name' => $className,
            'section' => $section,
            'has_active_filters' => $className !== null || $section !== null,
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    public function classOptions(): array
    {
        $orderExpression = "COALESCE(NULLIF(MIN(grade_en), ''), NULLIF(MIN(name_en), ''), NULLIF(MIN(grade), ''), MIN(name))";

        return SchoolClass::query()
            ->select('name')
            ->whereNotNull('name')
            ->where('name', '!=', '')
            ->groupBy('name')
            ->orderByRaw(
                "CASE
                    WHEN {$orderExpression} REGEXP '^[0-9]+'
                        THEN CAST({$orderExpression} AS UNSIGNED)
                    ELSE 999
                END"
            )
            ->orderByRaw($orderExpression)
            ->get()
            ->map(fn (SchoolClass $class) => [
                'value' => (string) $class->name,
                'label' => (string) $class->name,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<int, array<string, string>>
     */
    public function sectionOptions(?string $className = null): array
    {
        return SchoolClass::query()
            ->select('section')
            ->when($className !== null, fn (Builder $query) => $query->where('name', $className))
            ->whereNotNull('section')
            ->where('section', '!=', '')
            ->orderBy('section')
            ->distinct()
            ->get()
            ->map(fn (SchoolClass $class) => [
                'value' => (string) $class->section,
                'label' => (string) $class->section,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, array<int, array<string, string>>>
     */
    public function sectionMap(): array
    {
        return SchoolClass::query()
            ->select('name', 'section')
            ->whereNotNull('name')
            ->where('name', '!=', '')
            ->whereNotNull('section')
            ->where('section', '!=', '')
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderBy('section')
            ->get()
            ->groupBy('name')
            ->map(fn ($classes) => $classes
                ->map(fn (SchoolClass $class) => [
                    'value' => (string) $class->section,
                    'label' => (string) $class->section,
                ])
                ->unique('value')
                ->values()
                ->all())
            ->all();
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return array<int, array<string, mixed>>
     */
    public function students(array $filters, callable $updateUrlResolver): array
    {
        return Student::query()
            ->with('schoolClass:id,name,section')
            ->leftJoin('classes', 'students.class_id', '=', 'classes.id')
            ->select('students.*')
            ->when($filters['class_name'] ?? null, fn (Builder $query, $className) => $query->where('classes.name', $className))
            ->when($filters['section'] ?? null, fn (Builder $query, $section) => $query->where('classes.section', $section))
            ->orderByRaw(SchoolClassCatalog::numericOrderCase('classes'))
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn('classes'))
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn('classes'))
            ->orderByRaw("CASE WHEN students.class_roll_no REGEXP '^[0-9]+' THEN CAST(students.class_roll_no AS UNSIGNED) ELSE 999999 END")
            ->orderBy('students.class_roll_no')
            ->orderBy('students.first_name')
            ->orderBy('students.last_name')
            ->get()
            ->map(fn (Student $student) => $this->studentPayload($student, $updateUrlResolver))
            ->values()
            ->all();
    }

    /**
     * @return array<string, array<int, string|int>>
     */
    public function options(): array
    {
        return [
            'progression_statuses' => [
                ['value' => 1, 'label' => 'Promoted(by Examination)'],
                ['value' => 3, 'label' => 'Not Promoted/Repeater'],
                ['value' => 4, 'label' => 'Promoted Without Examination'],
            ],
            'schooling_statuses' => [
                ['value' => 1, 'label' => 'Studying in Same School'],
                ['value' => 2, 'label' => 'Left School with TC/without TC'],
            ],
        ];
    }

    /**
     * @return array<string, array<int, string|\Illuminate\Contracts\Validation\ValidationRule|\Illuminate\Validation\Rules\In>>
     */
    public function updateRules(): array
    {
        return [
            'udise_progression_status' => ['nullable', 'integer', Rule::in([1, 3, 4])],
            'udise_marks_percentage' => ['nullable', 'integer', 'min:0', 'max:100'],
            'udise_days_attended' => ['nullable', 'integer', 'min:1', 'max:250'],
            'udise_schooling_status' => ['nullable', 'integer', Rule::in([1, 2])],
        ];
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, int|null>
     */
    public function normalizeUpdatePayload(array $validated): array
    {
        return [
            'udise_progression_status' => $this->nullableInt($validated['udise_progression_status'] ?? null),
            'udise_marks_percentage' => $this->nullableInt($validated['udise_marks_percentage'] ?? null),
            'udise_days_attended' => $this->nullableInt($validated['udise_days_attended'] ?? null),
            'udise_schooling_status' => $this->nullableInt($validated['udise_schooling_status'] ?? null),
        ];
    }

    protected function cleanString(mixed $value): ?string
    {
        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    /**
     * @return array<string, mixed>
     */
    protected function studentPayload(Student $student, callable $updateUrlResolver): array
    {
        return [
            'id' => $student->id,
            'name' => trim($student->first_name.' '.$student->last_name),
            'admission_number' => $student->admission_number,
            'class_name' => $student->schoolClass?->name,
            'section' => $student->schoolClass?->section,
            'class_roll_no' => $student->class_roll_no,
            'father_name' => $student->father_name,
            'mother_name' => $student->mother_name,
            'date_of_birth' => $student->date_of_birth?->format('d/m/Y'),
            'category' => $student->category,
            'contact_number' => $student->contact_number,
            'udise_progression_status' => $student->udise_progression_status,
            'udise_marks_percentage' => $student->udise_marks_percentage,
            'udise_days_attended' => $student->udise_days_attended,
            'udise_schooling_status' => $student->udise_schooling_status,
            'update_url' => $updateUrlResolver($student),
        ];
    }

    protected function nullableInt(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (int) $value;
    }
}
