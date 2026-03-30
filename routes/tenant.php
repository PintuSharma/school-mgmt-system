<?php

declare(strict_types=1);

use App\Http\Controllers\Tenant\AttendanceController;
use App\Http\Controllers\Tenant\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Tenant\BlogController;
use App\Http\Controllers\Tenant\ClassController;
use App\Http\Controllers\Tenant\DashboardController;
use App\Http\Controllers\Tenant\ExamController;
use App\Http\Controllers\Tenant\FeeController;
use App\Http\Controllers\Tenant\HomeSliderController;
use App\Http\Controllers\Tenant\PublicSiteController;
use App\Http\Controllers\Tenant\StaffController;
use App\Http\Controllers\Tenant\StudentController;
use App\Http\Controllers\Tenant\SubjectController;
use App\Http\Controllers\Tenant\TeacherController;
use App\Http\Controllers\Tenant\WebsiteSettingsController;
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
    Route::get('/', [PublicSiteController::class, 'home'])->name('tenant.website.home');
    Route::get('about-us', [PublicSiteController::class, 'about'])->name('tenant.website.about');
    Route::get('academics', [PublicSiteController::class, 'academics'])->name('tenant.website.academics');
    Route::get('admissions', [PublicSiteController::class, 'admissions'])->name('tenant.website.admissions');
    Route::get('facilities', [PublicSiteController::class, 'facilities'])->name('tenant.website.facilities');
    Route::get('blogs', [PublicSiteController::class, 'blogs'])->name('tenant.website.blogs');
    Route::get('contact', [PublicSiteController::class, 'contact'])->name('tenant.website.contact');
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('tenant.login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('tenant.logout');

    Route::middleware(['auth:tenant'])->group(function () {
        Route::get('dashboard', DashboardController::class)->name('tenant.dashboard');
        Route::get('website-settings', [WebsiteSettingsController::class, 'edit'])->name('tenant.website-settings.edit');
        Route::patch('website-settings', [WebsiteSettingsController::class, 'update'])->name('tenant.website-settings.update');
        Route::get('home-slider', [HomeSliderController::class, 'edit'])->name('tenant.home-sliders.edit');
        Route::patch('home-slider', [HomeSliderController::class, 'update'])->name('tenant.home-sliders.update');
        Route::get('students', [StudentController::class, 'index'])->name('tenant.students.index');
        Route::get('staff', [StaffController::class, 'index'])->name('tenant.staff.index');
        Route::post('staff', [StaffController::class, 'store'])->name('tenant.staff.store');
        Route::post('staff/import', [StaffController::class, 'import'])->name('tenant.staff.import');
        Route::get('teachers', [TeacherController::class, 'index'])->name('tenant.teachers.index');
        Route::get('classes', [ClassController::class, 'index'])->name('tenant.classes.index');
        Route::get('subjects', [SubjectController::class, 'index'])->name('tenant.subjects.index');
        Route::get('attendance', [AttendanceController::class, 'index'])->name('tenant.attendance.index');
        Route::get('fees', [FeeController::class, 'index'])->name('tenant.fees.index');
        Route::get('exams', [ExamController::class, 'index'])->name('tenant.exams.index');
        Route::get('blogs/manage', [BlogController::class, 'index'])->name('tenant.blogs.index');
        Route::get('blogs/manage/create', [BlogController::class, 'create'])->name('tenant.blogs.create');
        Route::post('blogs/manage', [BlogController::class, 'store'])->name('tenant.blogs.store');
        Route::get('blogs/manage/{blogPost}/edit', [BlogController::class, 'edit'])->name('tenant.blogs.edit');
        Route::patch('blogs/manage/{blogPost}', [BlogController::class, 'update'])->name('tenant.blogs.update');
        Route::delete('blogs/manage/{blogPost}', [BlogController::class, 'destroy'])->name('tenant.blogs.destroy');
        Route::post('blogs/manage/categories', [BlogController::class, 'storeCategory'])->name('tenant.blogs.categories.store');
        Route::patch('blogs/manage/categories/{blogCategory}', [BlogController::class, 'updateCategory'])->name('tenant.blogs.categories.update');
        Route::delete('blogs/manage/categories/{blogCategory}', [BlogController::class, 'destroyCategory'])->name('tenant.blogs.categories.destroy');
        Route::post('blogs/manage/tags', [BlogController::class, 'storeTag'])->name('tenant.blogs.tags.store');
        Route::patch('blogs/manage/tags/{blogTag}', [BlogController::class, 'updateTag'])->name('tenant.blogs.tags.update');
        Route::delete('blogs/manage/tags/{blogTag}', [BlogController::class, 'destroyTag'])->name('tenant.blogs.tags.destroy');
        Route::post('blogs/manage/comments/{blogComment}/approve', [BlogController::class, 'approveComment'])->name('tenant.blogs.comments.approve');
        Route::post('blogs/manage/comments/{blogComment}/reject', [BlogController::class, 'rejectComment'])->name('tenant.blogs.comments.reject');
        Route::delete('blogs/manage/comments/{blogComment}', [BlogController::class, 'destroyComment'])->name('tenant.blogs.comments.destroy');
    });
});
