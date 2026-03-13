<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Teacher;
use Inertia\Inertia;

class TeacherController extends Controller
{
    public function index()
    {
        $teachers = Teacher::orderBy('name')->paginate(12);

        return Inertia::render('Tenant/Teachers/Index', [
            'teachers' => $teachers,
        ]);
    }
}
