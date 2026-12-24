<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use App\Support\SchoolClassCatalog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Yajra\DataTables\Facades\DataTables;

class ClassController extends Controller
{
    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $this->canManageClasses($request);
        $baseQuery = SchoolClass::withCount('students');

        $transformClass = fn (SchoolClass $class): array => [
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
            'merge_group_id' => $class->merge_group_id,
            'unmerge_url' => $canManage && $class->merge_group_id ? route('tenant.classes.unmerge', $class) : null,
            'destroy_url' => $canManage ? route('tenant.classes.destroy', $class) : null,
        ];

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('merge_group_id', function ($q, string $keyword): void {
                    $normalized = strtolower(trim($keyword));

                    if ($normalized === 'merged') {
                        $q->whereNotNull('merge_group_id');
                    } elseif ($normalized === 'separate') {
                        $q->whereNull('merge_group_id');
                    }
                });

            return \App\Support\YajraDataTableResponder::make($dataTable, $transformClass);
        }

        $classes = (clone $baseQuery)
            ->orderByRaw(SchoolClassCatalog::numericOrderCase())
            ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
            ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
            ->paginate(12);

        return Inertia::render('Tenant/Classes/Index', [
            'classes' => $classes->through($transformClass),
            'can_manage' => $canManage,
            'routes' => [
                'create' => $canManage ? route('tenant.classes.create') : null,
                'merge' => $canManage ? route('tenant.classes.merge') : null,
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Tenant/Classes/Create', [
            'school_class' => [
                'name_en' => '1',
                'section_en' => 'A',
            ],
            'class_name_options' => SchoolClassCatalog::classNames(),
            'section_options' => SchoolClassCatalog::sectionNames(),
            'submit_url' => route('tenant.classes.store'),
            'index_url' => route('tenant.classes.index'),
        ]);
    }

    public function merge(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'class_ids' => ['required', 'array', 'min:2'],
            'class_ids.*' => ['integer', 'distinct'],
        ]);

        $classes = SchoolClass::query()->whereKey($validated['class_ids'])->get();

        if ($classes->count() !== count($validated['class_ids'])) {
            return Redirect::back()->withErrors(['class_ids' => 'One or more selected classes could not be found.']);
        }

        $groupId = (string) Str::uuid();
        SchoolClass::query()->whereKey($classes->modelKeys())->update(['merge_group_id' => $groupId]);

        return Redirect::route('tenant.classes.index')->with('success', 'Classes merged. Students will sit together.');
    }

    public function unmerge(SchoolClass $schoolClass): RedirectResponse
    {
        if ($schoolClass->merge_group_id) {
            SchoolClass::query()->where('merge_group_id', $schoolClass->merge_group_id)->update(['merge_group_id' => null]);
        }

        return Redirect::route('tenant.classes.index')->with('success', 'Classes unmerged.');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name_en' => ['required', 'string', 'in:'.implode(',', SchoolClassCatalog::classNames())],
            'section_en' => ['required', 'string', 'in:'.implode(',', SchoolClassCatalog::sectionNames())],
        ]);

        $name = $validated['name_en'];
        $section = $validated['section_en'];

        if (SchoolClass::query()->where('name_en', $name)->where('section_en', $section)->exists()) {
            return Redirect::back()->withErrors([
                'section_en' => 'This class and section already exists.',
            ]);
        }

        SchoolClass::create([
            'name' => $name,
            'name_en' => $name,
            'name_hi' => $name,
            'section' => $section,
            'section_en' => $section,
            'section_hi' => $section,
            'grade' => SchoolClassCatalog::gradeEn($name),
            'grade_en' => SchoolClassCatalog::gradeEn($name),
            'grade_hi' => SchoolClassCatalog::gradeHi($name),
            'teacher_id' => null,
        ]);

        return Redirect::route('tenant.classes.index')->with(
            'success',
            'Class section created successfully.',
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
}
