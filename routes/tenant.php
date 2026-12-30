<?php

declare(strict_types=1);

use App\Http\Controllers\Tenant\AttendanceController;
use App\Http\Controllers\Tenant\AnnouncementController;
use App\Http\Controllers\Tenant\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Tenant\BlogController;
use App\Http\Controllers\Tenant\BoardResultController;
use App\Http\Controllers\Tenant\ClassController;
use App\Http\Controllers\Tenant\DashboardController;
use App\Http\Controllers\Tenant\ExamController;
use App\Http\Controllers\Tenant\EContentController;
use App\Http\Controllers\Tenant\FacilityController;
use App\Http\Controllers\Tenant\FeaturePaymentController;
use App\Http\Controllers\Tenant\FeeController;
use App\Http\Controllers\Tenant\GalleryController;
use App\Http\Controllers\Tenant\HomeSliderController;
use App\Http\Controllers\Tenant\MarkEntryController;
use App\Http\Controllers\Tenant\OfficialLetterController;
use App\Http\Controllers\Tenant\PosterController;
use App\Http\Controllers\Tenant\PreviousYearPaperController;
use App\Http\Controllers\Tenant\PublicSiteController;
use App\Http\Controllers\Tenant\QuestionPaperController;
use App\Http\Controllers\Tenant\SchoolChatController;
use App\Http\Controllers\Tenant\SchoolTestimonialController;
use App\Http\Controllers\Tenant\StaffController;
use App\Http\Controllers\Tenant\WorkChargeController;
use App\Http\Controllers\Tenant\StudentController;
use App\Http\Controllers\Tenant\StudentIdCardController;
use App\Http\Controllers\Tenant\StudentStudyAssistantController;
use App\Http\Controllers\Tenant\StudentVocabularyController;
use App\Http\Controllers\Tenant\SubjectController;
use App\Http\Controllers\Tenant\SuperAdminAccessController;
use App\Http\Controllers\Tenant\TeacherSubstitutionController;
use App\Http\Controllers\Tenant\TimetableController;
use App\Http\Controllers\Tenant\UdiseController;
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
    Route::get('gallery', [PublicSiteController::class, 'gallery'])->name('tenant.website.gallery');
    Route::get('blogs', [PublicSiteController::class, 'blogs'])->name('tenant.website.blogs');
    Route::get('blogs/{slug}', [PublicSiteController::class, 'blogShow'])->name('tenant.website.blogs.show');
    Route::get('contact', [PublicSiteController::class, 'contact'])->name('tenant.website.contact');
    Route::get('board-results', [BoardResultController::class, 'publicIndex'])->name('tenant.website.board-results');
    Route::get('board-results/export/{format}', [BoardResultController::class, 'export'])->name('tenant.website.board-results.export');
    Route::get('previous-year-papers', [PreviousYearPaperController::class, 'index'])->name('tenant.website.previous-year-papers.index');
    Route::get('previous-year-papers/{previousYearPaper:slug}', [PreviousYearPaperController::class, 'show'])->name('tenant.website.previous-year-papers.show');
    Route::get('students/id-card/{uuid}', [StudentIdCardController::class, 'publicShow'])->name('tenant.students.id-cards.public');
    Route::get('login', [AuthenticatedSessionController::class, 'create'])->name('tenant.login');
    Route::post('login', [AuthenticatedSessionController::class, 'store']);
    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])->name('tenant.logout');
    Route::get('superadmin-access', SuperAdminAccessController::class)->name('tenant.superadmin-access');

    Route::middleware(['auth:tenant'])->group(function () {
        Route::get('dashboard', DashboardController::class)->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.dashboard');
        Route::get('student/ai-study-assistant', [StudentStudyAssistantController::class, 'index'])->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.student.ai-study-assistant');
        Route::get('student/ai-study-assistant/{module}', [StudentStudyAssistantController::class, 'show'])->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.student.ai-study-assistant.module');
        Route::post('student/ai-study-assistant/converse', [StudentStudyAssistantController::class, 'converse'])->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.student.ai-study-assistant.converse');
        Route::post('student/ai-study-assistant/voice', [StudentStudyAssistantController::class, 'updateVoicePreference'])->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.student.ai-study-assistant.voice');
        Route::get('student/vocabulary', [StudentVocabularyController::class, 'index'])->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.student.vocabulary');
        Route::post('student/vocabulary', [StudentVocabularyController::class, 'submit'])->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.student.vocabulary.submit');
        Route::post('student/vocabulary/favorite', [StudentVocabularyController::class, 'toggleFavorite'])->middleware('permission:tenant.dashboard.view,tenant')->name('tenant.student.vocabulary.favorite');
        Route::get('student/previous-year-papers', [PreviousYearPaperController::class, 'studentIndex'])->middleware('permission:tenant.previous-year-papers.view,tenant')->name('tenant.student.previous-year-papers.index');
        Route::get('student/previous-year-papers/{previousYearPaper:slug}', [PreviousYearPaperController::class, 'studentShow'])->middleware('permission:tenant.previous-year-papers.view,tenant')->name('tenant.student.previous-year-papers.show');
        Route::get('website-settings', [WebsiteSettingsController::class, 'edit'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.website-settings.edit');
        Route::patch('website-settings', [WebsiteSettingsController::class, 'update'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.website-settings.update');
        Route::get('schoolms-review', [SchoolTestimonialController::class, 'edit'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.school-testimonial.edit');
        Route::patch('schoolms-review', [SchoolTestimonialController::class, 'update'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.school-testimonial.update');
        Route::get('website-theme', [WebsiteSettingsController::class, 'editTheme'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.website-theme.edit');
        Route::patch('website-theme', [WebsiteSettingsController::class, 'updateTheme'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.website-theme.update');
        Route::get('home-slider', [HomeSliderController::class, 'edit'])->middleware('permission:tenant.home-slider.manage,tenant')->name('tenant.home-sliders.edit');
        Route::patch('home-slider', [HomeSliderController::class, 'update'])->middleware('permission:tenant.home-slider.manage,tenant')->name('tenant.home-sliders.update');
        Route::get('facilities/manage', [FacilityController::class, 'index'])->middleware('permission:tenant.facilities.view,tenant')->name('tenant.facilities.index');
        Route::get('facilities/manage/create', [FacilityController::class, 'create'])->middleware('permission:tenant.facilities.manage,tenant')->name('tenant.facilities.create');
        Route::post('facilities/manage', [FacilityController::class, 'store'])->middleware('permission:tenant.facilities.manage,tenant')->name('tenant.facilities.store');
        Route::get('facilities/manage/{facility}/edit', [FacilityController::class, 'edit'])->middleware('permission:tenant.facilities.manage,tenant')->name('tenant.facilities.edit');
        Route::patch('facilities/manage/{facility}', [FacilityController::class, 'update'])->middleware('permission:tenant.facilities.manage,tenant')->name('tenant.facilities.update');
        Route::delete('facilities/manage/{facility}', [FacilityController::class, 'destroy'])->middleware('permission:tenant.facilities.manage,tenant')->name('tenant.facilities.destroy');
        Route::get('gallery/manage', [GalleryController::class, 'index'])->middleware('permission:tenant.gallery.view,tenant')->name('tenant.gallery.index');
        Route::get('gallery/manage/create', [GalleryController::class, 'create'])->middleware('permission:tenant.gallery.manage,tenant')->name('tenant.gallery.create');
        Route::post('gallery/manage', [GalleryController::class, 'store'])->middleware('permission:tenant.gallery.manage,tenant')->name('tenant.gallery.store');
        Route::get('gallery/manage/{galleryEvent}/edit', [GalleryController::class, 'edit'])->middleware('permission:tenant.gallery.manage,tenant')->name('tenant.gallery.edit');
        Route::patch('gallery/manage/{galleryEvent}', [GalleryController::class, 'update'])->middleware('permission:tenant.gallery.manage,tenant')->name('tenant.gallery.update');
        Route::delete('gallery/manage/{galleryEvent}', [GalleryController::class, 'destroy'])->middleware('permission:tenant.gallery.manage,tenant')->name('tenant.gallery.destroy');
        Route::get('students', [StudentController::class, 'index'])->middleware('permission:tenant.students.view,tenant')->name('tenant.students.index');
        Route::get('udise', [UdiseController::class, 'index'])->middleware('permission:tenant.students.view,tenant')->name('tenant.udise.index');
        Route::get('udise/pdf', [UdiseController::class, 'pdf'])->middleware('permission:tenant.students.view,tenant')->name('tenant.udise.pdf');
        Route::post('udise/import', [UdiseController::class, 'import'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.udise.import');
        Route::patch('udise/students/{student}', [UdiseController::class, 'update'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.udise.students.update');
        Route::get('students/create', [StudentController::class, 'create'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.create');
        Route::post('students', [StudentController::class, 'store'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.store');
        Route::get('students/{student}/edit', [StudentController::class, 'edit'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.edit');
        Route::patch('students/{student}', [StudentController::class, 'update'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.update');
        Route::delete('students/{student}', [StudentController::class, 'destroy'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.destroy');
        Route::post('students/import', [StudentController::class, 'import'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.import');
        Route::get('students/id-cards', [StudentIdCardController::class, 'index'])->middleware('permission:tenant.students.view,tenant')->name('tenant.students.id-cards.index');
        Route::post('students/id-cards/settings', [StudentIdCardController::class, 'updateSettings'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.id-cards.settings');
        Route::post('students/id-cards/{student}/photo', [StudentIdCardController::class, 'updateStudentPhoto'])->middleware('role_or_permission:admin|tenant.students.manage,tenant')->name('tenant.students.id-cards.photo');
        Route::post('students/id-cards/download', [StudentIdCardController::class, 'download'])->middleware('permission:tenant.students.view,tenant')->name('tenant.students.id-cards.download');
        Route::get('payments/student-id-cards', [FeaturePaymentController::class, 'showStudentIdCheckout'])->middleware('permission:tenant.students.view,tenant')->name('tenant.payments.student-id-cards.show');
        Route::post('payments/student-id-cards/order', [FeaturePaymentController::class, 'createStudentIdOrder'])->middleware('permission:tenant.students.view,tenant')->name('tenant.payments.student-id-cards.order');
        Route::post('payments/student-id-cards/verify', [FeaturePaymentController::class, 'verifyStudentIdOrder'])->middleware('permission:tenant.students.view,tenant')->name('tenant.payments.student-id-cards.verify');
        Route::get('payments/previous-year-paper-ai', [FeaturePaymentController::class, 'showPreviousYearPaperAiCheckout'])->middleware('permission:tenant.previous-year-papers.view,tenant')->name('tenant.payments.previous-year-paper-ai.show');
        Route::post('payments/previous-year-paper-ai/order', [FeaturePaymentController::class, 'createPreviousYearPaperAiOrder'])->middleware('permission:tenant.previous-year-papers.view,tenant')->name('tenant.payments.previous-year-paper-ai.order');
        Route::post('payments/previous-year-paper-ai/verify', [FeaturePaymentController::class, 'verifyPreviousYearPaperAiOrder'])->middleware('permission:tenant.previous-year-papers.view,tenant')->name('tenant.payments.previous-year-paper-ai.verify');
        Route::get('payments/themes/{themeKey}', [FeaturePaymentController::class, 'showThemeCheckout'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.payments.themes.show');
        Route::post('payments/themes/{themeKey}/order', [FeaturePaymentController::class, 'createThemeOrder'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.payments.themes.order');
        Route::post('payments/themes/{themeKey}/verify', [FeaturePaymentController::class, 'verifyThemeOrder'])->middleware('permission:tenant.website-settings.manage,tenant')->name('tenant.payments.themes.verify');
        Route::get('staff', [StaffController::class, 'index'])->middleware('permission:tenant.staff.view,tenant')->name('tenant.staff.index');
        Route::get('staff/create', [StaffController::class, 'create'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.create');
        Route::post('staff', [StaffController::class, 'store'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.store');
        Route::get('staff/{staff}/edit', [StaffController::class, 'edit'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.edit');
        Route::patch('staff/{staff}', [StaffController::class, 'update'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.update');
        Route::post('staff/{staff}/photo', [StaffController::class, 'updatePhoto'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.photo.update');
        Route::patch('staff/{staff}/post', [StaffController::class, 'updatePost'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.post.update');
        Route::post('staff/{staff}/class-teacher-assignments', [StaffController::class, 'updateClassTeacherAssignments'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.class-teacher-assignments.update');
        Route::delete('staff/{staff}', [StaffController::class, 'destroy'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.destroy');
        Route::post('staff/import', [StaffController::class, 'import'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.staff.import');
        Route::get('work-charges', [WorkChargeController::class, 'index'])->middleware('permission:tenant.staff.view,tenant')->name('tenant.work-charges.index');
        Route::post('work-charges', [WorkChargeController::class, 'store'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.work-charges.store');
        Route::post('work-charges/assign', [WorkChargeController::class, 'assign'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.work-charges.assign');
        Route::delete('work-charges/{workCharge}', [WorkChargeController::class, 'destroy'])->middleware('permission:tenant.staff.manage,tenant')->name('tenant.work-charges.destroy');
        Route::get('classes', [ClassController::class, 'index'])->middleware('permission:tenant.classes.view,tenant')->name('tenant.classes.index');
        Route::get('classes/create', [ClassController::class, 'create'])->middleware('role_or_permission:admin|tenant.classes.manage,tenant')->name('tenant.classes.create');
        Route::post('classes', [ClassController::class, 'store'])->middleware('role_or_permission:admin|tenant.classes.manage,tenant')->name('tenant.classes.store');
        Route::post('classes/merge', [ClassController::class, 'merge'])->middleware('role_or_permission:admin|tenant.classes.manage,tenant')->name('tenant.classes.merge');
        Route::post('classes/{schoolClass}/unmerge', [ClassController::class, 'unmerge'])->middleware('role_or_permission:admin|tenant.classes.manage,tenant')->name('tenant.classes.unmerge');
        Route::delete('classes/{schoolClass}', [ClassController::class, 'destroy'])->middleware('role_or_permission:admin|tenant.classes.manage,tenant')->name('tenant.classes.destroy');
        Route::get('subjects', [SubjectController::class, 'index'])->middleware('permission:tenant.subjects.view,tenant')->name('tenant.subjects.index');
        Route::get('subjects/create', [SubjectController::class, 'index'])->middleware('role_or_permission:admin|tenant.subjects.manage,tenant')->name('tenant.subjects.create');
        Route::post('subjects', [SubjectController::class, 'store'])->middleware('role_or_permission:admin|tenant.subjects.manage,tenant')->name('tenant.subjects.store');
        Route::put('subjects/{subject}', [SubjectController::class, 'update'])->middleware('role_or_permission:admin|tenant.subjects.manage,tenant')->name('tenant.subjects.update');
        Route::post('subjects/assign-classes', [SubjectController::class, 'assignClasses'])->middleware('role_or_permission:admin|tenant.subjects.manage,tenant')->name('tenant.subjects.assign-classes');
        Route::get('attendance', [AttendanceController::class, 'index'])->middleware('permission:tenant.attendance.view,tenant')->name('tenant.attendance.index');
        Route::get('reports/attendance', [AttendanceController::class, 'reports'])->middleware('permission:tenant.attendance.view,tenant')->name('tenant.attendance.reports');
        Route::get('attendance/logs', [AttendanceController::class, 'reports'])->middleware('permission:tenant.attendance.view,tenant')->name('tenant.attendance.logs');
        Route::post('attendance', [AttendanceController::class, 'store'])->middleware('permission:tenant.attendance.view,tenant')->name('tenant.attendance.store');
        Route::post('attendance/send-absence-alerts', [AttendanceController::class, 'sendAbsenceAlerts'])->middleware('permission:tenant.attendance.view,tenant')->name('tenant.attendance.send-absence-alerts');
        Route::post('attendance/send-report', [AttendanceController::class, 'sendReport'])->middleware('permission:tenant.attendance.view,tenant')->name('tenant.attendance.send-report');
        Route::get('e-content', [EContentController::class, 'index'])->middleware('permission:tenant.e-content.view,tenant')->name('tenant.e-content.index');
        Route::get('e-content/create', [EContentController::class, 'create'])->middleware('role_or_permission:admin|tenant.e-content.manage,tenant')->name('tenant.e-content.create');
        Route::post('e-content', [EContentController::class, 'store'])->middleware('role_or_permission:admin|tenant.e-content.manage,tenant')->name('tenant.e-content.store');
        Route::delete('e-content/{eContent}', [EContentController::class, 'destroy'])->middleware('role_or_permission:admin|tenant.e-content.manage,tenant')->name('tenant.e-content.destroy');
        Route::get('announcements', [AnnouncementController::class, 'index'])->middleware('permission:tenant.announcements.view,tenant')->name('tenant.announcements.index');
        Route::post('announcements', [AnnouncementController::class, 'store'])->middleware('permission:tenant.announcements.manage,tenant')->name('tenant.announcements.store');
        Route::get('fees', [FeeController::class, 'index'])->middleware('role_or_permission:admin|tenant.fees.view|tenant.fees.pay,tenant')->name('tenant.fees.index');
        Route::patch('fees/settings', [FeeController::class, 'updateSettings'])->middleware('role_or_permission:admin|tenant.fees.manage,tenant')->name('tenant.fees.settings');
        Route::post('fees/structures', [FeeController::class, 'storeStructure'])->middleware('role_or_permission:admin|tenant.fees.manage,tenant')->name('tenant.fees.structures.store');
        Route::post('fees/collect', [FeeController::class, 'collect'])->middleware('role_or_permission:admin|tenant.fees.manage,tenant')->name('tenant.fees.collect');
        Route::post('fees/exempt', [FeeController::class, 'exempt'])->middleware('role_or_permission:admin|tenant.fees.manage,tenant')->name('tenant.fees.exempt');
        Route::post('fees/online/order', [FeeController::class, 'createOnlineOrder'])->middleware('role_or_permission:admin|tenant.fees.manage|tenant.fees.pay,tenant')->name('tenant.fees.online.order');
        Route::post('fees/online/verify', [FeeController::class, 'verifyOnlineOrder'])->middleware('role_or_permission:admin|tenant.fees.manage|tenant.fees.pay,tenant')->name('tenant.fees.online.verify');
        Route::get('fees/{fee}/receipt', [FeeController::class, 'receipt'])->middleware('role_or_permission:admin|tenant.fees.view|tenant.fees.pay,tenant')->name('tenant.fees.receipt');
        Route::get('exams', [ExamController::class, 'index'])->middleware('permission:tenant.exams.view,tenant')->name('tenant.exams.index');
        Route::middleware(['tenant.feature:marks-entry-system'])->group(function () {
            Route::get('marks', [MarkEntryController::class, 'index'])->middleware('permission:tenant.marks.view,tenant')->name('tenant.marks.index');
            Route::post('marks/assessments', [MarkEntryController::class, 'storeAssessment'])->middleware('role_or_permission:admin|tenant.marks.manage,tenant')->name('tenant.marks.assessments.store');
            Route::post('marks/save', [MarkEntryController::class, 'save'])->middleware('role_or_permission:admin|tenant.marks.manage,tenant')->name('tenant.marks.save');
            Route::post('marks/import', [MarkEntryController::class, 'import'])->middleware('role_or_permission:admin|tenant.marks.manage,tenant')->name('tenant.marks.import');
        });
        Route::middleware(['tenant.feature:board-result-live-fetch'])->group(function () {
            Route::get('board-results/manage', [BoardResultController::class, 'index'])->middleware('permission:tenant.board-results.view,tenant')->name('tenant.board-results.index');
            Route::post('board-results/manage/import', [BoardResultController::class, 'import'])->middleware('role_or_permission:admin|tenant.board-results.manage,tenant')->name('tenant.board-results.import');
            Route::post('board-results/manage/fetch-ranges', [BoardResultController::class, 'fetchRanges'])->middleware('role_or_permission:admin|tenant.board-results.manage,tenant')->name('tenant.board-results.fetch-ranges');
            Route::get('board-results/manage/export/{format}', [BoardResultController::class, 'exportSet'])->middleware('permission:tenant.board-results.view,tenant')->name('tenant.board-results.export-set');
        });
        Route::middleware(['tenant.feature:final-exam-seating-arrangement'])->group(function () {
            Route::get('seating-arrangement', [ExamController::class, 'seatingArrangementIndex'])->middleware('role_or_permission:admin|tenant.final-exam-seating.view,tenant')->name('tenant.exams.seating-arrangement');
            Route::get('seating-arrangement/create', [ExamController::class, 'createSeatingArrangement'])->middleware('role_or_permission:admin|tenant.final-exam-seating.view,tenant')->name('tenant.exams.seating-arrangement.create');
            Route::post('seating-arrangement', [ExamController::class, 'generateSeatingArrangement'])->middleware('role_or_permission:admin|tenant.final-exam-seating.view,tenant')->name('tenant.exams.seating-arrangement.generate');
            Route::get('seating-arrangement/{seatingArrangement}', [ExamController::class, 'showSeatingArrangement'])->middleware('role_or_permission:admin|tenant.final-exam-seating.view,tenant')->name('tenant.exams.seating-arrangement.show');
            Route::get('seating-arrangement/{seatingArrangement}/edit', [ExamController::class, 'editSeatingArrangement'])->middleware('role_or_permission:admin|tenant.final-exam-seating.view,tenant')->name('tenant.exams.seating-arrangement.edit');
            Route::patch('seating-arrangement/{seatingArrangement}', [ExamController::class, 'updateSeatingArrangement'])->middleware('role_or_permission:admin|tenant.final-exam-seating.view,tenant')->name('tenant.exams.seating-arrangement.update');
            Route::delete('seating-arrangement/{seatingArrangement}', [ExamController::class, 'destroySeatingArrangement'])->middleware('role_or_permission:admin|tenant.final-exam-seating.view,tenant')->name('tenant.exams.seating-arrangement.destroy');
        });
        Route::middleware(['tenant.feature:question-paper-generator'])->group(function () {
            Route::get('question-papers', [QuestionPaperController::class, 'index'])->middleware('permission:tenant.question-papers.view,tenant')->name('tenant.question-papers.index');
            Route::get('question-papers/create', [QuestionPaperController::class, 'create'])->middleware('permission:tenant.question-papers.manage,tenant')->name('tenant.question-papers.create');
            Route::post('question-papers', [QuestionPaperController::class, 'store'])->middleware('permission:tenant.question-papers.manage,tenant')->name('tenant.question-papers.store');
            Route::get('question-papers/{questionPaper}/pdf', [QuestionPaperController::class, 'pdf'])->middleware('permission:tenant.question-papers.view,tenant')->name('tenant.question-papers.pdf');
            Route::get('question-papers/{questionPaper}', [QuestionPaperController::class, 'show'])->middleware('permission:tenant.question-papers.view,tenant')->name('tenant.question-papers.show');
        });
        Route::post('previous-year-papers/{previousYearPaper:slug}/answer', [PreviousYearPaperController::class, 'generateAnswer'])->middleware('permission:tenant.previous-year-papers.view,tenant')->name('tenant.previous-year-papers.answer');
        Route::middleware(['tenant.feature:timetable-generator'])->group(function () {
            Route::get('classwise-timetable-entries', [TimetableController::class, 'classwiseIndex'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.classwise-timetable-entries.index');
            Route::get('classwise-timetable-entries/create', [TimetableController::class, 'classwiseCreate'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.classwise-timetable-entries.create');
            Route::post('classwise-timetable-entries', [TimetableController::class, 'classwiseStore'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.classwise-timetable-entries.store');
            Route::get('teacher-timetable-entries', [TimetableController::class, 'teacherIndex'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.teacher-timetable-entries.index');
            Route::get('teacher-timetable-entries/create', [TimetableController::class, 'teacherCreate'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.teacher-timetable-entries.create');
            Route::post('teacher-timetable-entries', [TimetableController::class, 'teacherStore'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.teacher-timetable-entries.store');
            Route::get('free-period-assignments', [TeacherSubstitutionController::class, 'index'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.free-period-assignments.index');
            Route::post('free-period-assignments', [TeacherSubstitutionController::class, 'store'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.free-period-assignments.store');
            Route::post('free-period-assignments/auto-assign', [TeacherSubstitutionController::class, 'autoAssign'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.free-period-assignments.auto-assign');
            Route::post('free-period-assignments/{teacherSubstitution}/notify-whatsapp', [TeacherSubstitutionController::class, 'notifyWhatsapp'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.free-period-assignments.notify-whatsapp');
            Route::delete('free-period-assignments/{teacherSubstitution}', [TeacherSubstitutionController::class, 'destroy'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.free-period-assignments.destroy');
            Route::get('timetables', [TimetableController::class, 'index'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.timetables.index');
            Route::get('timetables/create', [TimetableController::class, 'create'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.create');
            Route::get('timetables/automatic-create', [TimetableController::class, 'automaticCreate'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.automatic.create');
            Route::post('timetables/automatic-draft', [TimetableController::class, 'automaticDraftStore'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.automatic.draft');
            Route::post('timetables/automatic-create', [TimetableController::class, 'automaticStore'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.automatic.store');
        Route::post('timetables', [TimetableController::class, 'store'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.store');
            Route::get('timetables/{timetable}/edit', [TimetableController::class, 'edit'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.edit');
            Route::get('timetables/{timetable}/full-edit', [TimetableController::class, 'fullEdit'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.full-edit');
        Route::patch('timetables/{timetable}', [TimetableController::class, 'update'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.update');
        Route::delete('timetables/{timetable}', [TimetableController::class, 'destroy'])->middleware('permission:tenant.timetables.manage,tenant')->name('tenant.timetables.destroy');
            Route::get('timetables/{timetable}/pdf', [TimetableController::class, 'pdf'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.timetables.pdf');
            Route::get('timetables/{timetable}/excel', [TimetableController::class, 'excel'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.timetables.excel');
            Route::get('timetables/{timetable}/word', [TimetableController::class, 'word'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.timetables.word');
            Route::get('timetables/{timetable}', [TimetableController::class, 'show'])->middleware('permission:tenant.timetables.view,tenant')->name('tenant.timetables.show');
        });
        Route::middleware(['tenant.feature:poster-studio'])->group(function () {
            Route::get('posters', [PosterController::class, 'index'])->middleware('permission:tenant.posters.view,tenant')->name('tenant.posters.index');
            Route::get('posters/create', [PosterController::class, 'create'])->middleware('permission:tenant.posters.manage,tenant')->name('tenant.posters.create');
            Route::post('posters', [PosterController::class, 'store'])->middleware('permission:tenant.posters.manage,tenant')->name('tenant.posters.store');
            Route::get('posters/{poster}/edit', [PosterController::class, 'edit'])->middleware('permission:tenant.posters.manage,tenant')->name('tenant.posters.edit');
            Route::patch('posters/{poster}', [PosterController::class, 'update'])->middleware('permission:tenant.posters.manage,tenant')->name('tenant.posters.update');
            Route::delete('posters/{poster}', [PosterController::class, 'destroy'])->middleware('permission:tenant.posters.manage,tenant')->name('tenant.posters.destroy');
            Route::get('posters/{poster}/pdf', [PosterController::class, 'pdf'])->middleware('permission:tenant.posters.view,tenant')->name('tenant.posters.pdf');
            Route::get('posters/{poster}/download/{format}', [PosterController::class, 'download'])->middleware('permission:tenant.posters.view,tenant')->name('tenant.posters.download');
            Route::get('posters/{poster}', [PosterController::class, 'show'])->middleware('permission:tenant.posters.view,tenant')->name('tenant.posters.show');
        });
        Route::get('official-letters', [OfficialLetterController::class, 'index'])->middleware('permission:tenant.official-letters.view,tenant')->name('tenant.official-letters.index');
        Route::get('official-letters/create', [OfficialLetterController::class, 'create'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.create');
        Route::post('official-letters', [OfficialLetterController::class, 'store'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.store');
        Route::get('official-letters/{officialLetter}/edit', [OfficialLetterController::class, 'edit'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.edit');
        Route::patch('official-letters/{officialLetter}', [OfficialLetterController::class, 'update'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.update');
        Route::delete('official-letters/{officialLetter}', [OfficialLetterController::class, 'destroy'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.destroy');
        Route::get('official-letters/{officialLetter}/pdf', [OfficialLetterController::class, 'pdf'])->middleware('permission:tenant.official-letters.view,tenant')->name('tenant.official-letters.pdf');
        Route::get('official-letters/{officialLetter}', [OfficialLetterController::class, 'show'])->middleware('permission:tenant.official-letters.view,tenant')->name('tenant.official-letters.show');
        Route::get('official-letter-templates', [OfficialLetterController::class, 'templatesIndex'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.templates.index');
        Route::post('official-letter-templates', [OfficialLetterController::class, 'storeTemplate'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.templates.store');
        Route::patch('official-letter-templates/{officialLetterTemplate}', [OfficialLetterController::class, 'updateTemplate'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.templates.update');
        Route::delete('official-letter-templates/{officialLetterTemplate}', [OfficialLetterController::class, 'destroyTemplate'])->middleware('permission:tenant.official-letters.manage,tenant')->name('tenant.official-letters.templates.destroy');
        Route::get('blogs/manage', [BlogController::class, 'index'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.index');
        Route::get('blogs/manage/create', [BlogController::class, 'create'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.create');
        Route::post('blogs/manage', [BlogController::class, 'store'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.store');
        Route::get('blogs/manage/categories', [BlogController::class, 'categoriesIndex'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.categories.index');
        Route::post('blogs/manage/categories', [BlogController::class, 'storeCategory'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.categories.store');
        Route::patch('blogs/manage/categories/{blogCategory}', [BlogController::class, 'updateCategory'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.categories.update');
        Route::delete('blogs/manage/categories/{blogCategory}', [BlogController::class, 'destroyCategory'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.categories.destroy');
        Route::get('blogs/manage/tags', [BlogController::class, 'tagsIndex'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.tags.index');
        Route::post('blogs/manage/tags', [BlogController::class, 'storeTag'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.tags.store');
        Route::patch('blogs/manage/tags/{blogTag}', [BlogController::class, 'updateTag'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.tags.update');
        Route::delete('blogs/manage/tags/{blogTag}', [BlogController::class, 'destroyTag'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.tags.destroy');
        Route::get('blogs/manage/{blogPost}/edit', [BlogController::class, 'edit'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.edit');
        Route::patch('blogs/manage/{blogPost}', [BlogController::class, 'update'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.update');
        Route::delete('blogs/manage/{blogPost}', [BlogController::class, 'destroy'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.destroy');
        Route::post('blogs/manage/comments/{blogComment}/approve', [BlogController::class, 'approveComment'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.comments.approve');
        Route::post('blogs/manage/comments/{blogComment}/reject', [BlogController::class, 'rejectComment'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.comments.reject');
        Route::delete('blogs/manage/comments/{blogComment}', [BlogController::class, 'destroyComment'])->middleware('permission:tenant.blogs.manage,tenant')->name('tenant.blogs.comments.destroy');
        Route::get('chat', [SchoolChatController::class, 'index'])->name('tenant.chat.index');
        Route::post('chat/messages', [SchoolChatController::class, 'store'])->name('tenant.chat.store');
    });

    Route::get('gallery/{galleryEvent:slug}', [PublicSiteController::class, 'galleryShow'])->name('tenant.website.gallery.show');
    Route::post('gallery/{galleryEvent:slug}/like', [PublicSiteController::class, 'galleryLike'])->name('tenant.website.gallery.like');
    Route::post('gallery/{galleryEvent:slug}/comments', [PublicSiteController::class, 'galleryComment'])->name('tenant.website.gallery.comments.store');
    Route::post('gallery/{galleryEvent:slug}/share', [PublicSiteController::class, 'galleryShare'])->name('tenant.website.gallery.share');
});
