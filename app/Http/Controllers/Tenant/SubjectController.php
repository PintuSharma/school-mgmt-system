<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Subject;
use App\Support\SchoolClassCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class SubjectController extends Controller
{
    public function index(Request $request): Response
    {
        $subjects = Subject::with('schoolClass')
            ->orderBy('class_id')
            ->orderBy('stream')
            ->orderBy('pattern_name_en')
            ->orderBy('sort_order')
            ->orderBy('name_en')
            ->paginate(20);
        $canManage = $this->canManageSubjects($request);

        return Inertia::render('Tenant/Subjects/Index', [
            'subjects' => $subjects->through(fn (Subject $subject) => [
                'id' => $subject->id,
                'name' => $subject->name_en ?? $subject->name,
                'name_en' => $subject->name_en ?? $subject->name,
                'name_hi' => $subject->name_hi,
                'code' => $subject->code_en ?? $subject->code,
                'code_en' => $subject->code_en ?? $subject->code,
                'code_hi' => $subject->code_hi,
                'stream' => $subject->stream,
                'pattern_name' => $subject->pattern_name_en ?? $subject->pattern_name,
                'pattern_name_en' => $subject->pattern_name_en ?? $subject->pattern_name,
                'pattern_name_hi' => $subject->pattern_name_hi,
                'subject_type' => $subject->subject_type,
                'max_marks' => $subject->max_marks !== null ? (string) $subject->max_marks : null,
                'pass_marks' => $subject->pass_marks !== null ? (string) $subject->pass_marks : null,
                'sort_order' => $subject->sort_order,
                'school_class' => $subject->schoolClass ? [
                    'name' => $subject->schoolClass->name_en ?? $subject->schoolClass->name,
                    'name_en' => $subject->schoolClass->name_en ?? $subject->schoolClass->name,
                    'name_hi' => $subject->schoolClass->name_hi,
                    'section_en' => $subject->schoolClass->section_en ?? $subject->schoolClass->section,
                    'section_hi' => $subject->schoolClass->section_hi,
                ] : null,
            ]),
            'can_manage' => $canManage,
            'class_options' => SchoolClass::query()
                ->orderByRaw(SchoolClassCatalog::numericOrderCase())
                ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
                ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
                ->get()
                ->map(fn (SchoolClass $class) => [
                    'id' => $class->id,
                    'name' => (string) ($class->name_en ?? $class->name),
                    'section' => (string) ($class->section_en ?? $class->section ?? ''),
                    'label_en' => trim(($class->name_en ?? $class->name).' '.(($class->section_en ?? $class->section) ? '- '.($class->section_en ?? $class->section) : '')),
                    'label_hi' => trim(($class->name_hi ?: $class->name_en ?: $class->name).' '.($class->section_hi ? '- '.$class->section_hi : '')),
                ])
                ->values()
                ->all(),
            'routes' => [
                'store' => $canManage ? route('tenant.subjects.store') : null,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'class_id' => ['required', 'integer', 'exists:tenant.classes,id'],
            'name_en' => ['required', 'string', 'max:255'],
            'name_hi' => ['nullable', 'string', 'max:255'],
            'code_en' => ['nullable', 'string', 'max:100'],
            'code_hi' => ['nullable', 'string', 'max:100'],
            'stream' => ['nullable', 'in:arts,commerce,science,all'],
            'pattern_name_en' => ['nullable', 'string', 'max:255'],
            'pattern_name_hi' => ['nullable', 'string', 'max:255'],
            'subject_type' => ['required', 'in:compulsory,optional,practical,additional'],
            'max_marks' => ['nullable', 'numeric', 'min:0', 'max:9999.99'],
            'pass_marks' => ['nullable', 'numeric', 'min:0', 'max:9999.99'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
        ]);

        Subject::create([
            'class_id' => (int) $validated['class_id'],
            'name' => $this->cleanString($validated['name_en']),
            'name_en' => $this->cleanString($validated['name_en']),
            'name_hi' => $this->cleanString($validated['name_hi'] ?? null),
            'code' => $this->cleanString($validated['code_en'] ?? null),
            'code_en' => $this->cleanString($validated['code_en'] ?? null),
            'code_hi' => $this->cleanString($validated['code_hi'] ?? null),
            'credits' => 3,
            'stream' => $this->normalizeStream($validated['stream'] ?? null),
            'pattern_name' => $this->cleanString($validated['pattern_name_en'] ?? null),
            'pattern_name_en' => $this->cleanString($validated['pattern_name_en'] ?? null),
            'pattern_name_hi' => $this->cleanString($validated['pattern_name_hi'] ?? null),
            'subject_type' => $validated['subject_type'],
            'max_marks' => $validated['max_marks'] ?? null,
            'pass_marks' => $validated['pass_marks'] ?? null,
            'sort_order' => $validated['sort_order'] ?? 0,
            'is_active' => true,
        ]);

        return Redirect::route('tenant.subjects.index')->with('success', 'Subject created successfully.');
    }

    protected function canManageSubjects(Request $request): bool
    {
        $user = $request->user('tenant');

        if (! $user) {
            return false;
        }

        return $user->can('tenant.subjects.manage')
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

    protected function normalizeStream(?string $value): ?string
    {
        $stream = $this->cleanString($value);

        return $stream === null ? null : strtolower($stream);
    }
}
