<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Subject;
use Inertia\Inertia;

class SubjectController extends Controller
{
    public function index()
    {
        $subjects = Subject::with('schoolClass')->orderBy('name')->paginate(12);

        return Inertia::render('Tenant/Subjects/Index', [
            'subjects' => $subjects,
        ]);
    }
}
