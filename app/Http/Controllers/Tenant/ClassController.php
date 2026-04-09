<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class ClassController extends Controller
{
    public function index(Request $request): Response
    {
        $canManage = $this->canManageClasses($request);
        $classes = SchoolClass::withCount('students')->orderBy('name_en')->orderBy('section_en')->paginate(12);

        return Inertia::render('Tenant/Classes/Index', [
            'classes' => $classes->through(fn (SchoolClass $class) => [
                'id' => $class->id,
                'name' => $class->name_en ?? $class->name,
                'name_en' => $class->name_en ?? $class->name,
                'name_hi' => $class->name_hi,
                'section' => $class->section_en ?? $class->section,
                'section_en' => $class->section_en ?? $class->section,
                'section_hi' => $class->section_hi,
                'grade' => $class->grade_en ?? $class->grade,
                'grade_en' => $class->grade_en ?? $class->grade,
                'grade_hi' => $class->grade_hi,
                'students_count' => $class->students_count,
                'destroy_url' => $canManage ? route('tenant.classes.destroy', $class) : null,
            ]),
            'can_manage' => $canManage,
            'routes' => [
                'create' => $canManage ? route('tenant.classes.create') : null,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Classes/Create', [
            'school_class' => [
                'name_en' => '',
                'name_hi' => '',
                'section_en' => 'A, B',
                'section_hi' => '',
                'grade_en' => '',
                'grade_hi' => '',
            ],
            'submit_url' => route('tenant.classes.store'),
            'index_url' => route('tenant.classes.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name_en' => ['required', 'string', 'max:255'],
            'name_hi' => ['nullable', 'string', 'max:255'],
            'section_en' => ['nullable', 'string', 'max:255'],
            'section_hi' => ['nullable', 'string', 'max:255'],
            'grade_en' => ['nullable', 'string', 'max:255'],
            'grade_hi' => ['nullable', 'string', 'max:255'],
        ]);

        $name = $this->cleanString($validated['name_en'] ?? null);
        $grade = $this->cleanString($validated['grade_en'] ?? null);
        $sections = $this->normalizeSections($validated['section_en'] ?? null);
        $sectionHindi = $this->normalizeParallelSections($validated['section_hi'] ?? null, $sections);

        $duplicateSections = collect($sections)
            ->filter(function (?string $section) use ($name): bool {
                return SchoolClass::query()
                    ->where('name_en', $name)
                    ->where(function ($query) use ($section) {
                        if ($section === null) {
                            $query->whereNull('section_en');

                            return;
                        }

                        $query->where('section_en', $section);
                    })
                    ->exists();
            })
            ->map(fn (?string $section) => $section ?? 'No Section')
            ->values();

        if ($duplicateSections->isNotEmpty()) {
            return Redirect::back()->withErrors([
                'section_en' => 'These sections already exist for this class: '.$duplicateSections->join(', '),
            ]);
        }

        foreach ($sections as $index => $section) {
            SchoolClass::create([
                'name' => $name,
                'name_en' => $name,
                'name_hi' => $this->cleanString($validated['name_hi'] ?? null),
                'section' => $section,
                'section_en' => $section,
                'section_hi' => $sectionHindi->get($index),
                'grade' => $grade,
                'grade_en' => $grade,
                'grade_hi' => $this->cleanString($validated['grade_hi'] ?? null),
                'teacher_id' => null,
            ]);
        }

        return Redirect::route('tenant.classes.index')->with(
            'success',
            'Class sections created successfully: '.collect($sections)->map(fn (?string $section) => $section ?? 'No Section')->join(', '),
        );
    }

    public function destroy(SchoolClass $schoolClass): RedirectResponse
    {
        if ($schoolClass->students()->exists()) {
            return Redirect::route('tenant.classes.index')->with(
                'error',
                'This section cannot be deleted because students are assigned to it.',
            );
        }

        $schoolClass->delete();

        return Redirect::route('tenant.classes.index')->with('success', 'Class section deleted successfully.');
    }

    protected function canManageClasses(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.classes.manage')
            || (method_exists($user, 'hasRole') && $user->hasRole('admin'));
    }

    protected function cleanString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim((string) $value);

        return $cleaned === '' ? null : $cleaned;
    }

    /**
     * @return array<int, string|null>
     */
    protected function normalizeSections(mixed $value): array
    {
        $sections = collect(preg_split('/[\r\n,]+/', (string) ($value ?? '')))
            ->map(fn (string $section) => $this->cleanString($section))
            ->filter()
            ->unique()
            ->values()
            ->all();

        if ($sections === []) {
            return ['A', 'B'];
        }

        return $sections;
    }

    /**
     * @param  array<int, string|null>  $sourceSections
     * @return Collection<int, string|null>
     */
    protected function normalizeParallelSections(mixed $value, array $sourceSections): Collection
    {
        $parallel = collect(preg_split('/[\r\n,]+/', (string) ($value ?? '')))
            ->map(fn (string $section) => $this->cleanString($section))
            ->filter()
            ->values();

        if ($parallel->isEmpty()) {
            return collect($sourceSections)->map(fn () => null)->values();
        }

        if ($parallel->count() === 1) {
            return collect($sourceSections)->map(fn () => $parallel->first())->values();
        }

        return collect($sourceSections)
            ->map(fn ($_section, int $index) => $parallel->get($index))
            ->values();
    }
}
