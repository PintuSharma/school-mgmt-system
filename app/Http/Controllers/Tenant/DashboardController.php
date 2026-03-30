<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Attendance;
use App\Models\Tenant\Fee;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Student;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke()
    {
        $students = Student::count();
        $staffCount = Staff::count();
        $classes = SchoolClass::count();
        $attendance = Attendance::whereDate('date', now())->count();
        $feesDue = Fee::where('status', 'pending')->sum('amount');

        return Inertia::render('Tenant/Dashboard', [
            'students' => $students,
            'staffCount' => $staffCount,
            'classes' => $classes,
            'todayAttendance' => $attendance,
            'feesDue' => $feesDue,
        ]);
    }
}
