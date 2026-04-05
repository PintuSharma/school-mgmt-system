<?php

use App\Http\Controllers\Admin\AnnouncementController;
use App\Http\Controllers\Admin\CommunicationSettingController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\BlogController;
use App\Http\Controllers\Admin\FeatureController;
use App\Http\Controllers\Admin\PlanController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\SchoolWebsiteRequestController;
use App\Http\Controllers\Admin\TenantController;
use App\Http\Controllers\Admin\TenantHomeSliderController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

Route::middleware(['web', 'central.domain', 'auth'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', DashboardController::class)->name('dashboard');
        Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
        Route::get('school-website-requests', [SchoolWebsiteRequestController::class, 'index'])->name('school-website-requests.index');
        Route::get('school-website-requests/{schoolWebsiteRequest}/edit', [SchoolWebsiteRequestController::class, 'edit'])->name('school-website-requests.edit');
        Route::post('school-website-requests/{schoolWebsiteRequest}/approve', [SchoolWebsiteRequestController::class, 'approve'])->name('school-website-requests.approve');
        Route::get('announcements', [AnnouncementController::class, 'index'])->name('announcements.index');
        Route::post('announcements', [AnnouncementController::class, 'store'])->name('announcements.store');
        Route::get('communication-settings', [CommunicationSettingController::class, 'edit'])->name('communication-settings.edit');
        Route::patch('communication-settings', [CommunicationSettingController::class, 'update'])->name('communication-settings.update');
        Route::get('tenants', [TenantController::class, 'index'])->name('tenants.index');
        Route::get('tenants/create', [TenantController::class, 'create'])->name('tenants.create');
        Route::post('tenants', [TenantController::class, 'store'])->name('tenants.store');
        Route::get('tenants/{tenant}/edit', [TenantController::class, 'edit'])->name('tenants.edit');
        Route::patch('tenants/{tenant}', [TenantController::class, 'update'])->name('tenants.update');
        Route::get('tenants/{tenant}/home-slider', [TenantHomeSliderController::class, 'edit'])->name('tenants.home-sliders.edit');
        Route::patch('tenants/{tenant}/home-slider', [TenantHomeSliderController::class, 'update'])->name('tenants.home-sliders.update');
        Route::delete('tenants/{tenant}', [TenantController::class, 'destroy'])->name('tenants.destroy');
        Route::get('plans', [PlanController::class, 'index'])->name('plans.index');
        Route::post('plans', [PlanController::class, 'store'])->name('plans.store');
        Route::get('plans/{plan}/edit', [PlanController::class, 'edit'])->name('plans.edit');
        Route::patch('plans/{plan}', [PlanController::class, 'update'])->name('plans.update');
        Route::delete('plans/{plan}', [PlanController::class, 'destroy'])->name('plans.destroy');
        Route::get('payments', [PaymentController::class, 'index'])->name('payments.index');
        Route::patch('payments/products/{paymentProduct}', [PaymentController::class, 'updateProduct'])->name('payments.products.update');
        Route::get('features', [FeatureController::class, 'index'])->name('features.index');
        Route::post('features', [FeatureController::class, 'store'])->name('features.store');
        Route::get('features/{feature}/edit', [FeatureController::class, 'edit'])->name('features.edit');
        Route::patch('features/{feature}', [FeatureController::class, 'update'])->name('features.update');
        Route::delete('features/{feature}', [FeatureController::class, 'destroy'])->name('features.destroy');
        Route::get('blogs', [BlogController::class, 'index'])->name('blogs.index');
        Route::get('blogs/create', [BlogController::class, 'create'])->name('blogs.create');
        Route::post('blogs', [BlogController::class, 'store'])->name('blogs.store');
        Route::get('blogs/{blogPost}/edit', [BlogController::class, 'edit'])->name('blogs.edit');
        Route::patch('blogs/{blogPost}', [BlogController::class, 'update'])->name('blogs.update');
        Route::delete('blogs/{blogPost}', [BlogController::class, 'destroy'])->name('blogs.destroy');
        Route::post('blogs/categories', [BlogController::class, 'storeCategory'])->name('blogs.categories.store');
        Route::patch('blogs/categories/{blogCategory}', [BlogController::class, 'updateCategory'])->name('blogs.categories.update');
        Route::delete('blogs/categories/{blogCategory}', [BlogController::class, 'destroyCategory'])->name('blogs.categories.destroy');
        Route::post('blogs/tags', [BlogController::class, 'storeTag'])->name('blogs.tags.store');
        Route::patch('blogs/tags/{blogTag}', [BlogController::class, 'updateTag'])->name('blogs.tags.update');
        Route::delete('blogs/tags/{blogTag}', [BlogController::class, 'destroyTag'])->name('blogs.tags.destroy');
        Route::post('blogs/comments/{blogComment}/approve', [BlogController::class, 'approveComment'])->name('blogs.comments.approve');
        Route::post('blogs/comments/{blogComment}/reject', [BlogController::class, 'rejectComment'])->name('blogs.comments.reject');
        Route::delete('blogs/comments/{blogComment}', [BlogController::class, 'destroyComment'])->name('blogs.comments.destroy');
    });
