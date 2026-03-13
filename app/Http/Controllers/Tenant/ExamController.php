<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Exam;
use Inertia\Inertia;

class ExamController extends Controller
{
    public function index()
    {
        $exams = Exam::with(['schoolClass', 'subject'])->orderBy('date')->paginate(12);

        return Inertia::render('Tenant/Exams/Index', [
            'exams' => $exams,
        ]);
    }
}
