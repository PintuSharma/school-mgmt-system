<?php

use App\Http\Controllers\Admin\AnnouncementController;
use App\Http\Controllers\Admin\CommunicationSettingController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DeveloperEditorController;
use App\Http\Controllers\Admin\BlogController;
use App\Http\Controllers\Admin\EContentController;
use App\Http\Controllers\Admin\FeatureController;
use App\Http\Controllers\Admin\PlanController;
use App\Http\Controllers\Admin\PaymentController;
use App\Http\Controllers\Admin\PreviousYearPaperController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\SchoolChatController;
use App\Http\Controllers\Admin\SchoolTestimonialController;
use App\Http\Controllers\Admin\SchoolWebsiteRequestController;
use App\Http\Controllers\Admin\TenantController;
use App\Http\Controllers\Admin\TenantHomeSliderController;
use App\Http\Controllers\Admin\UdiseController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Http\Controllers\AuthenticatedSessionController;

Route::middleware(['web', 'central.domain'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('udise', [UdiseController::class, 'index'])->name('udise.index');
        Route::get('udise/{tenant}/pdf', [UdiseController::class, 'pdf'])->name('udise.pdf');
        Route::post('udise/{tenant}/import', [UdiseController::class, 'import'])->name('udise.import');
        Route::patch('udise/{tenant}/students/{student}', [UdiseController::class, 'update'])->name('udise.students.update');
    });

Route::middleware(['web', 'central.domain', 'auth'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', function (Request $request) {
            $user = $request->user();

            if ($user?->can('admin.dashboard.view')) {
                return app(DashboardController::class)();
            }

            if ($user?->can('admin.developer-editor.manage')) {
                return redirect()->route('admin.developer-editor.index');
            }

            if ($user?->can('admin.tenants.view')) {
                return redirect()->route('admin.tenants.index');
            }

            if ($user?->can('admin.chat.view')) {
                return redirect()->route('admin.chat.index');
            }

            abort(403);
        })->name('dashboard');
        Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('logout');
        Route::get('school-website-requests', [SchoolWebsiteRequestController::class, 'index'])->middleware('role_or_permission:super-admin|admin.school-website-requests.manage')->name('school-website-requests.index');
        Route::get('school-website-requests/{schoolWebsiteRequest}/edit', [SchoolWebsiteRequestController::class, 'edit'])->middleware('role_or_permission:super-admin|admin.school-website-requests.manage')->name('school-website-requests.edit');
        Route::post('school-website-requests/{schoolWebsiteRequest}/approve', [SchoolWebsiteRequestController::class, 'approve'])->middleware('role_or_permission:super-admin|admin.school-website-requests.manage')->name('school-website-requests.approve');
        Route::post('school-website-requests/{schoolWebsiteRequest}/decline', [SchoolWebsiteRequestController::class, 'decline'])->middleware('role_or_permission:super-admin|admin.school-website-requests.manage')->name('school-website-requests.decline');
        Route::post('school-website-requests/{schoolWebsiteRequest}/create-virtual-host', [SchoolWebsiteRequestController::class, 'createVirtualHost'])->middleware('role_or_permission:super-admin|admin.school-website-requests.manage')->name('school-website-requests.create-virtual-host');
        Route::post('school-website-requests/{schoolWebsiteRequest}/add-hosts-entry', [SchoolWebsiteRequestController::class, 'addHostsEntry'])->middleware('role_or_permission:super-admin|admin.school-website-requests.manage')->name('school-website-requests.add-hosts-entry');
        Route::delete('school-website-requests/{schoolWebsiteRequest}', [SchoolWebsiteRequestController::class, 'destroy'])->middleware('role_or_permission:super-admin|admin.school-website-requests.manage')->name('school-website-requests.destroy');
        Route::get('announcements', [AnnouncementController::class, 'index'])->middleware('permission:admin.announcements.manage')->name('announcements.index');
        Route::post('announcements', [AnnouncementController::class, 'store'])->middleware('permission:admin.announcements.manage')->name('announcements.store');
        Route::get('e-content', [EContentController::class, 'index'])->middleware('permission:admin.e-content.manage')->name('e-content.index');
        Route::get('e-content/create', [EContentController::class, 'create'])->middleware('permission:admin.e-content.manage')->name('e-content.create');
        Route::get('e-content/{eContent}/edit', [EContentController::class, 'edit'])->middleware('permission:admin.e-content.manage')->name('e-content.edit');
        Route::post('e-content', [EContentController::class, 'store'])->middleware('permission:admin.e-content.manage')->name('e-content.store');
        Route::patch('e-content/{eContent}', [EContentController::class, 'update'])->middleware('permission:admin.e-content.manage')->name('e-content.update');
        Route::post('e-content/{eContent}/approve', [EContentController::class, 'approve'])->middleware('permission:admin.e-content.manage')->name('e-content.approve');
        Route::post('e-content/{eContent}/reject', [EContentController::class, 'reject'])->middleware('permission:admin.e-content.manage')->name('e-content.reject');
        Route::delete('e-content/{eContent}', [EContentController::class, 'destroy'])->middleware('permission:admin.e-content.manage')->name('e-content.destroy');
        Route::get('communication-settings', [CommunicationSettingController::class, 'edit'])->middleware('permission:admin.communication-settings.manage')->name('communication-settings.edit');
        Route::patch('communication-settings', [CommunicationSettingController::class, 'update'])->middleware('permission:admin.communication-settings.manage')->name('communication-settings.update');
        Route::get('tenants', [TenantController::class, 'index'])->middleware('permission:admin.tenants.view')->name('tenants.index');
        Route::get('tenants/create', [TenantController::class, 'create'])->middleware('permission:admin.tenants.manage')->name('tenants.create');
        Route::post('tenants', [TenantController::class, 'store'])->middleware('permission:admin.tenants.manage')->name('tenants.store');
        Route::get('tenants/{tenant}/edit', [TenantController::class, 'edit'])->middleware('permission:admin.tenants.manage')->name('tenants.edit');
        Route::patch('tenants/{tenant}', [TenantController::class, 'update'])->middleware('permission:admin.tenants.manage')->name('tenants.update');
        Route::post('tenants/{tenant}/create-virtual-host', [TenantController::class, 'createVirtualHost'])->middleware('permission:admin.tenants.manage')->name('tenants.virtual-host.store');
        Route::post('tenants/{tenant}/add-hosts-entry', [TenantController::class, 'addHostsEntry'])->middleware('permission:admin.tenants.manage')->name('tenants.add-hosts-entry');
        Route::post('tenants/{tenant}/domain-pointing', [TenantController::class, 'pointDomain'])->middleware('permission:admin.tenants.manage')->name('tenants.domain-pointing.store');
        Route::get('tenants/{tenant}/login', [TenantController::class, 'login'])->middleware('permission:admin.tenants.login')->name('tenants.login');
        Route::get('tenants/{tenant}/home-slider', [TenantHomeSliderController::class, 'edit'])->middleware('permission:admin.tenants.manage')->name('tenants.home-sliders.edit');
        Route::patch('tenants/{tenant}/home-slider', [TenantHomeSliderController::class, 'update'])->middleware('permission:admin.tenants.manage')->name('tenants.home-sliders.update');
        Route::delete('tenants/{tenant}', [TenantController::class, 'destroy'])->middleware('permission:admin.tenants.manage')->name('tenants.destroy');
        Route::get('plans', [PlanController::class, 'index'])->middleware('permission:admin.plans.manage')->name('plans.index');
        Route::post('plans', [PlanController::class, 'store'])->middleware('permission:admin.plans.manage')->name('plans.store');
        Route::get('plans/{plan}/edit', [PlanController::class, 'edit'])->middleware('permission:admin.plans.manage')->name('plans.edit');
        Route::patch('plans/{plan}', [PlanController::class, 'update'])->middleware('permission:admin.plans.manage')->name('plans.update');
        Route::delete('plans/{plan}', [PlanController::class, 'destroy'])->middleware('permission:admin.plans.manage')->name('plans.destroy');
        Route::get('payments', [PaymentController::class, 'index'])->middleware('permission:admin.payments.view')->name('payments.index');
        Route::get('payments/transactions', [PaymentController::class, 'transactions'])->middleware('permission:admin.payments.view')->name('payments.transactions');
        Route::patch('payments/products/{paymentProduct}', [PaymentController::class, 'updateProduct'])->middleware('permission:admin.payments.view')->name('payments.products.update');
        Route::get('previous-year-papers', [PreviousYearPaperController::class, 'index'])->middleware('permission:admin.previous-year-papers.manage')->name('previous-year-papers.index');
        Route::get('previous-year-papers/create', [PreviousYearPaperController::class, 'create'])->middleware('permission:admin.previous-year-papers.manage')->name('previous-year-papers.create');
        Route::post('previous-year-papers', [PreviousYearPaperController::class, 'store'])->middleware('permission:admin.previous-year-papers.manage')->name('previous-year-papers.store');
        Route::get('previous-year-papers/{previousYearPaper}/edit', [PreviousYearPaperController::class, 'edit'])->middleware('permission:admin.previous-year-papers.manage')->name('previous-year-papers.edit');
        Route::patch('previous-year-papers/{previousYearPaper}', [PreviousYearPaperController::class, 'update'])->middleware('permission:admin.previous-year-papers.manage')->name('previous-year-papers.update');
        Route::delete('previous-year-papers/{previousYearPaper}', [PreviousYearPaperController::class, 'destroy'])->middleware('permission:admin.previous-year-papers.manage')->name('previous-year-papers.destroy');
        Route::get('reports', [ReportController::class, 'index'])->middleware('permission:admin.reports.view')->name('reports.index');
        Route::get('reports/transactions', [ReportController::class, 'transactions'])->middleware('permission:admin.reports.view')->name('reports.transactions');
        Route::post('reports/transactions/{paymentTransaction}/refund', [ReportController::class, 'refund'])->middleware('permission:admin.reports.view')->name('reports.transactions.refund');
        Route::get('chat', [SchoolChatController::class, 'index'])->middleware('permission:admin.chat.view')->name('chat.index');
        Route::get('chat/{tenant}/messages', [SchoolChatController::class, 'messages'])->middleware('permission:admin.chat.view')->name('chat.messages');
        Route::post('chat/{tenant}/messages', [SchoolChatController::class, 'store'])->middleware('permission:admin.chat.send')->name('chat.store');
        Route::get('features', [FeatureController::class, 'index'])->middleware('permission:admin.features.manage')->name('features.index');
        Route::post('features', [FeatureController::class, 'store'])->middleware('permission:admin.features.manage')->name('features.store');
        Route::get('features/{feature}/edit', [FeatureController::class, 'edit'])->middleware('permission:admin.features.manage')->name('features.edit');
        Route::patch('features/{feature}', [FeatureController::class, 'update'])->middleware('permission:admin.features.manage')->name('features.update');
        Route::delete('features/{feature}', [FeatureController::class, 'destroy'])->middleware('permission:admin.features.manage')->name('features.destroy');
        Route::get('developer-editor', [DeveloperEditorController::class, 'index'])->middleware('permission:admin.developer-editor.manage')->name('developer-editor.index');
        Route::patch('developer-editor/file', [DeveloperEditorController::class, 'updateFile'])->middleware('permission:admin.developer-editor.manage')->name('developer-editor.file.update');
        Route::post('developer-editor/entries', [DeveloperEditorController::class, 'storeEntry'])->middleware('permission:admin.developer-editor.manage')->name('developer-editor.entries.store');
        Route::patch('developer-editor/entries', [DeveloperEditorController::class, 'renameEntry'])->middleware('permission:admin.developer-editor.manage')->name('developer-editor.entries.update');
        Route::delete('developer-editor/entries', [DeveloperEditorController::class, 'destroyEntry'])->middleware('permission:admin.developer-editor.manage')->name('developer-editor.entries.destroy');
        Route::post('developer-editor/assets', [DeveloperEditorController::class, 'uploadAsset'])->middleware('permission:admin.developer-editor.manage')->name('developer-editor.assets.store');
        Route::post('developer-editor/commit', [DeveloperEditorController::class, 'commitFile'])->middleware('permission:admin.developer-editor.manage')->name('developer-editor.commit');
        Route::get('testimonials', [SchoolTestimonialController::class, 'index'])->middleware('permission:admin.testimonials.manage')->name('testimonials.index');
        Route::get('testimonials/create', [SchoolTestimonialController::class, 'create'])->middleware('permission:admin.testimonials.manage')->name('testimonials.create');
        Route::post('testimonials', [SchoolTestimonialController::class, 'store'])->middleware('permission:admin.testimonials.manage')->name('testimonials.store');
        Route::post('testimonials/{testimonial}/approve', [SchoolTestimonialController::class, 'approve'])->middleware('permission:admin.testimonials.manage')->name('testimonials.approve');
        Route::post('testimonials/{testimonial}/reject', [SchoolTestimonialController::class, 'reject'])->middleware('permission:admin.testimonials.manage')->name('testimonials.reject');
        Route::get('blogs', [BlogController::class, 'index'])->middleware('permission:admin.blogs.manage')->name('blogs.index');
        Route::get('blogs/create', [BlogController::class, 'create'])->middleware('permission:admin.blogs.manage')->name('blogs.create');
        Route::post('blogs', [BlogController::class, 'store'])->middleware('permission:admin.blogs.manage')->name('blogs.store');
        Route::get('blogs/categories', [BlogController::class, 'categoriesIndex'])->middleware('permission:admin.blogs.manage')->name('blogs.categories.index');
        Route::post('blogs/categories', [BlogController::class, 'storeCategory'])->middleware('permission:admin.blogs.manage')->name('blogs.categories.store');
        Route::patch('blogs/categories/{blogCategory}', [BlogController::class, 'updateCategory'])->middleware('permission:admin.blogs.manage')->name('blogs.categories.update');
        Route::delete('blogs/categories/{blogCategory}', [BlogController::class, 'destroyCategory'])->middleware('permission:admin.blogs.manage')->name('blogs.categories.destroy');
        Route::get('blogs/tags', [BlogController::class, 'tagsIndex'])->middleware('permission:admin.blogs.manage')->name('blogs.tags.index');
        Route::post('blogs/tags', [BlogController::class, 'storeTag'])->middleware('permission:admin.blogs.manage')->name('blogs.tags.store');
        Route::patch('blogs/tags/{blogTag}', [BlogController::class, 'updateTag'])->middleware('permission:admin.blogs.manage')->name('blogs.tags.update');
        Route::delete('blogs/tags/{blogTag}', [BlogController::class, 'destroyTag'])->middleware('permission:admin.blogs.manage')->name('blogs.tags.destroy');
        Route::get('blogs/{blogPost}/edit', [BlogController::class, 'edit'])->middleware('permission:admin.blogs.manage')->name('blogs.edit');
        Route::patch('blogs/{blogPost}', [BlogController::class, 'update'])->middleware('permission:admin.blogs.manage')->name('blogs.update');
        Route::delete('blogs/{blogPost}', [BlogController::class, 'destroy'])->middleware('permission:admin.blogs.manage')->name('blogs.destroy');
        Route::post('blogs/comments/{blogComment}/approve', [BlogController::class, 'approveComment'])->middleware('permission:admin.blogs.manage')->name('blogs.comments.approve');
        Route::post('blogs/comments/{blogComment}/reject', [BlogController::class, 'rejectComment'])->middleware('permission:admin.blogs.manage')->name('blogs.comments.reject');
        Route::delete('blogs/comments/{blogComment}', [BlogController::class, 'destroyComment'])->middleware('permission:admin.blogs.manage')->name('blogs.comments.destroy');
    });
