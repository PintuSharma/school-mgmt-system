<?php

declare(strict_types=1);

use App\Http\Controllers\Tenant\AttendanceController;
use App\Http\Controllers\Tenant\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Tenant\ClassController;
use App\Http\Controllers\Tenant\DashboardController;
use App\Http\Controllers\Tenant\ExamController;
use App\Http\Controllers\Tenant\FeeController;
use App\Http\Controllers\Tenant\StudentController;
use App\Http\Controllers\Tenant\SubjectController;
use App\Http\Controllers\Tenant\TeacherController;
use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

/*
|--------------------------------------------------------------------------
| Tenant Routes
|--------------------------------------------------------------------------
|
| Here you can register the tenant routes for your application.
| These routes are loaded by the TenantRouteServiceProvider.
|
| Feel free to customize them however you want. Good luck!
|
*/

Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('tenant.login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('tenant.logout');

    Route::middleware(['auth:tenant'])->group(function () {
        Route::get('dashboard', DashboardController::class)->name('tenant.dashboard');
        Route::get('students', [StudentController::class, 'index'])->name('tenant.students.index');
        Route::get('teachers', [TeacherController::class, 'index'])->name('tenant.teachers.index');
        Route::get('classes', [ClassController::class, 'index'])->name('tenant.classes.index');
        Route::get('subjects', [SubjectController::class, 'index'])->name('tenant.subjects.index');
        Route::get('attendance', [AttendanceController::class, 'index'])->name('tenant.attendance.index');
        Route::get('fees', [FeeController::class, 'index'])->name('tenant.fees.index');
        Route::get('exams', [ExamController::class, 'index'])->name('tenant.exams.index');
    });
});
