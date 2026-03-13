<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\SchoolClass;
use Inertia\Inertia;

class ClassController extends Controller
{
    public function index()
    {
        $classes = SchoolClass::withCount('students')->orderBy('name')->paginate(12);

        return Inertia::render('Tenant/Classes/Index', [
            'classes' => $classes,
        ]);
    }
}
