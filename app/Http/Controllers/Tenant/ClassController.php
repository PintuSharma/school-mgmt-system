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
        $classes = SchoolClass::withCount('students')->orderBy('name')->orderBy('section')->paginate(12);

        return Inertia::render('Tenant/Classes/Index', [
            'classes' => $classes,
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
                'name' => '',
                'section' => '',
                'grade' => '',
            ],
            'submit_url' => route('tenant.classes.store'),
            'index_url' => route('tenant.classes.index'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'section' => ['nullable', 'string', 'max:255'],
            'grade' => ['nullable', 'string', 'max:255'],
        ]);

        $name = $this->cleanString($validated['name'] ?? null);
        $section = $this->cleanString($validated['section'] ?? null);
        $grade = $this->cleanString($validated['grade'] ?? null);

        $exists = SchoolClass::query()
            ->where('name', $name)
            ->where(function ($query) use ($section) {
                if ($section === null) {
                    $query->whereNull('section');

                    return;
                }

                $query->where('section', $section);
            })
            ->exists();

        if ($exists) {
            return Redirect::back()->withErrors([
                'section' => 'This class and section already exist.',
            ]);
        }

        SchoolClass::create([
            'name' => $name,
            'section' => $section,
            'grade' => $grade,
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
