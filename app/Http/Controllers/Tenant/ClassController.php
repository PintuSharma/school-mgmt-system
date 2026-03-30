<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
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
                'section_en' => '',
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
        $section = $this->cleanString($validated['section_en'] ?? null);
        $grade = $this->cleanString($validated['grade_en'] ?? null);

        $exists = SchoolClass::query()
            ->where('name_en', $name)
            ->where(function ($query) use ($section) {
                if ($section === null) {
                    $query->whereNull('section_en');

                    return;
                }

                $query->where('section_en', $section);
            })
            ->exists();

        if ($exists) {
            return Redirect::back()->withErrors([
                'section' => 'This class and section already exist.',
            ]);
        }

        SchoolClass::create([
            'name' => $name,
            'name_en' => $name,
            'name_hi' => $this->cleanString($validated['name_hi'] ?? null),
            'section' => $section,
            'section_en' => $section,
            'section_hi' => $this->cleanString($validated['section_hi'] ?? null),
            'grade' => $grade,
            'grade_en' => $grade,
            'grade_hi' => $this->cleanString($validated['grade_hi'] ?? null),
            'teacher_id' => null,
        ]);

        return Redirect::route('tenant.classes.index')->with('success', 'Class created successfully.');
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
}
