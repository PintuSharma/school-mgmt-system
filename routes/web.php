<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\SchoolWebsiteRequestController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

foreach (config('tenancy.central_domains', ['schoolms.test', 'schoolms.local']) as $centralDomain) {
    Route::domain($centralDomain)->group(function () {
        Route::get('/', HomeController::class)->name('home');
        Route::get('school-website-request', [SchoolWebsiteRequestController::class, 'create'])->name('school-website-request.create');
        Route::post('school-website-request', [SchoolWebsiteRequestController::class, 'store'])->name('school-website-request.store');

        Route::middleware('guest')->group(function () {
            Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('login');
            Route::post('login', [AuthenticatedSessionController::class, 'store']);
        });

        Route::middleware(['auth', 'verified'])->group(function () {
            Route::get('dashboard', fn (): RedirectResponse => redirect()->route('admin.dashboard'))->name('dashboard');
            Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
        });

        require __DIR__.'/admin.php';
        require __DIR__.'/settings.php';
    });
}
