<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Attendance;
use Inertia\Inertia;

class AttendanceController extends Controller
{
    public function index()
    {
        $attendance = Attendance::with('student')->latest('date')->limit(20)->get();

        return Inertia::render('Tenant/Attendance/Index', [
            'attendance' => $attendance,
        ]);
    }
}
