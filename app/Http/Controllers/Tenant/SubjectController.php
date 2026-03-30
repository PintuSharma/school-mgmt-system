<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Subject;
use Inertia\Inertia;

class SubjectController extends Controller
{
    public function index()
    {
        $subjects = Subject::with('schoolClass')->orderBy('name_en')->paginate(12);

        return Inertia::render('Tenant/Subjects/Index', [
            'subjects' => $subjects->through(fn (Subject $subject) => [
                'id' => $subject->id,
                'name' => $subject->name_en ?? $subject->name,
                'name_en' => $subject->name_en ?? $subject->name,
                'name_hi' => $subject->name_hi,
                'code' => $subject->code_en ?? $subject->code,
                'code_en' => $subject->code_en ?? $subject->code,
                'code_hi' => $subject->code_hi,
                'school_class' => $subject->schoolClass ? [
                    'name' => $subject->schoolClass->name_en ?? $subject->schoolClass->name,
                    'name_en' => $subject->schoolClass->name_en ?? $subject->schoolClass->name,
                    'name_hi' => $subject->schoolClass->name_hi,
                ] : null,
            ]),
        ]);
    }
}
