<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Student;
use Inertia\Inertia;

class StudentController extends Controller
{
    public function index()
    {
        $students = Student::orderBy('first_name')->paginate(12);

        return Inertia::render('Tenant/Students/Index', [
            'students' => $students,
        ]);
    }
}
