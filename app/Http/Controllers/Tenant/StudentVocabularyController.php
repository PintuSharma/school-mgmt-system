<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use App\Services\Tenant\StudentVocabularyService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\Response as HttpResponse;

class StudentVocabularyController extends Controller
{
    public function __construct(
        protected StudentVocabularyService $vocabularyService,
    ) {
    }

    public function index(Request $request): Response
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can access vocabulary practice.');

        $student = $this->resolveStudent($user);
        $search = trim((string) $request->string('search')->toString());
        $direction = $request->string('direction')->toString() === 'hi_to_en'
            ? 'hi_to_en'
            : 'en_to_hi';

        return Inertia::render('Tenant/StudentVocabulary', [
            'student' => [
                'name' => trim($student->first_name.' '.$student->last_name),
                'first_name' => $student->first_name,
                'class_name' => trim(($student->schoolClass?->name ?? '').' '.(($student->schoolClass?->section ?? '') !== '' ? '- '.$student->schoolClass?->section : '')),
            ],
            'vocabulary' => $this->vocabularyService->pagePayload($student),
            'search' => [
                'term' => $search,
                'direction' => $direction,
                'results' => $search !== '' ? $this->vocabularyService->searchWords($student, $search, 8, $direction) : [],
            ],
            'routes' => [
                'dashboard' => route('tenant.dashboard'),
                'index' => route('tenant.student.vocabulary'),
                'submit' => route('tenant.student.vocabulary.submit'),
                'favorite' => route('tenant.student.vocabulary.favorite'),
            ],
        ]);
    }

    public function submit(Request $request): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can access vocabulary practice.');

        $validated = $request->validate([
            'selected_option' => ['required', 'string', 'max:255'],
        ]);

        $student = $this->resolveStudent($user);
        $result = $this->vocabularyService->submitDailyChallenge($student, $validated['selected_option']);

        return back()->with($result['status'], $result['message']);
    }

    public function toggleFavorite(Request $request): RedirectResponse
    {
        $user = $request->user('tenant');
        abort_unless($user instanceof User && $user->hasRole('student'), HttpResponse::HTTP_FORBIDDEN, 'Only student accounts can access vocabulary practice.');

        $validated = $request->validate([
            'slug' => ['required', 'string', 'max:255'],
        ]);

        $student = $this->resolveStudent($user);
        $result = $this->vocabularyService->toggleFavorite($student, $validated['slug']);

        return back()->with($result['status'], $result['message']);
    }

    protected function resolveStudent(User $user): Student
    {
        $student = $user->student ?: Student::query()
            ->with(['schoolClass.classTeacher.staff'])
            ->firstWhere('email', $user->email);

        abort_unless($student instanceof Student, HttpResponse::HTTP_FORBIDDEN, 'Student account is not linked to a student record.');

        $student->loadMissing(['schoolClass.classTeacher.staff']);

        return $student;
    }
}
