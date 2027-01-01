<?php

use App\Http\Controllers\CentralSiteController;
use App\Http\Controllers\DomainCheckController;
use App\Http\Controllers\SchoolWebsiteRequestController;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

$centralDomainPattern = collect(config('tenancy.central_domains', []))
    ->map(fn (string $domain) => preg_quote($domain, '/'))
    ->implode('|');

Route::domain('{central_domain}')
    ->where(['central_domain' => $centralDomainPattern])
    ->middleware('central.domain')
    ->group(function () {
        Route::controller(CentralSiteController::class)->group(function () {
            Route::get('/', 'home')->name('home');
            Route::get('/themes', 'themes')->name('central.themes');
            Route::get('/themes/{themeKey}/preview', 'themePreview')->name('central.themes.preview');
            Route::get('/about', 'about')->name('central.about');
            Route::get('/pricing', 'pricing')->name('central.pricing');
            Route::get('/modules', 'modules')->name('central.modules');
            Route::get('/facilities', 'facilities')->name('central.facilities');
            Route::get('/blog', 'blog')->name('central.blog');
            Route::get('/blog/{slug}', 'blogShow')->name('central.blog.show');
            Route::get('/contact', 'contact')->name('central.contact');
            Route::get('/help', 'help')->name('central.help');
            Route::post('/help/contact', 'submitHelpContact')->name('central.help.contact');
            Route::get('/admin-manual', 'adminManual')->name('central.admin-manual');
        });
    });

Route::middleware('central.domain')->group(function () {
    Route::get('domain-check', DomainCheckController::class)->name('domain-check');
    Route::get('school-website-request', [SchoolWebsiteRequestController::class, 'create'])->name('school-website-request.create');
    Route::post('school-website-request', [SchoolWebsiteRequestController::class, 'store'])->name('school-website-request.store');
    Route::get('school-website-request/submitted/{schoolWebsiteRequest}', [SchoolWebsiteRequestController::class, 'submitted'])->name('school-website-request.submitted');
    Route::get('school-website-request/checkout/{paymentTransaction:uuid}', [SchoolWebsiteRequestController::class, 'checkout'])->name('school-website-request.checkout');
    Route::post('school-website-request/checkout/{paymentTransaction:uuid}/order', [SchoolWebsiteRequestController::class, 'createPaymentOrder'])->name('school-website-request.checkout.order');
    Route::post('school-website-request/checkout/{paymentTransaction:uuid}/verify', [SchoolWebsiteRequestController::class, 'verifyPayment'])->name('school-website-request.checkout.verify');
});

Route::middleware(['central.domain', 'guest'])->group(function () {
    Route::get('admin/login', [AuthenticatedSessionController::class, 'create'])->name('admin.login');
    Route::post('admin/login', [AuthenticatedSessionController::class, 'store'])->name('admin.login.store');
});

Route::middleware(['central.domain', 'auth'])->group(function () {
    Route::get('dashboard', fn (): RedirectResponse => redirect()->route('admin.dashboard'))->name('dashboard');
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
});

require __DIR__.'/admin.php';
require __DIR__.'/settings.php';
