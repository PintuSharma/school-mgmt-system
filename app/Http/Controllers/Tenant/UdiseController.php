<?php

declare(strict_types=1);

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Student;
use App\Support\UdisePdfService;
use App\Support\UdiseStudentModule;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class UdiseController extends Controller
{
    public function __construct(
        protected UdiseStudentModule $module,
        protected UdisePdfService $pdfService,
    )
    {
    }

    public function index(Request $request): Response
    {
        $filters = $this->module->filters($request);

        return Inertia::render('Tenant/Udise/Index', [
            'mode' => 'tenant',
            'title' => 'UDISE Student Module',
            'subtitle' => 'Update yearly progression and schooling details class-wise without opening each student record.',
            'filters' => [
                'class_name' => $filters['class_name'] ?? '',
                'section' => $filters['section'] ?? '',
                'has_active_filters' => $filters['has_active_filters'],
            ],
            'school_options' => [],
            'class_options' => $this->module->classOptions(),
            'section_options' => $this->module->sectionOptions($filters['class_name'] ?? null),
            'section_map' => $this->module->sectionMap(),
            'students' => $this->module->students(
                $filters,
                fn (Student $student): string => route('tenant.udise.students.update', $student),
            ),
            'options' => $this->module->options(),
            'index_url' => route('tenant.udise.index'),
            'pdf_export_url' => route('tenant.udise.pdf', $request->query()),
            'pdf_import_url' => route('tenant.udise.import', $request->query()),
        ]);
    }

    public function update(Request $request, Student $student): JsonResponse
    {
        $validated = $request->validate($this->module->updateRules());

        $student->update($this->module->normalizeUpdatePayload($validated));

        return response()->json([
            'saved' => true,
            'student_id' => $student->id,
            'updated_at' => now()->toDateTimeString(),
        ]);
    }

    public function pdf(Request $request): HttpResponse
    {
        $filters = $this->module->filters($request);
        $students = $this->module->students(
            $filters,
            fn (Student $student): string => route('tenant.udise.students.update', $student),
        );

        $pdf = $this->pdfService->generatePdf(
            $students,
            $filters,
            'UDISE Student Module',
            'Filtered student data export for UDISE review and import.',
        );

        return response($pdf, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'attachment; filename="udise-students.pdf"',
        ]);
    }

    public function import(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pdf' => ['required', 'file', 'mimes:pdf', 'max:15360'],
        ]);

        $filters = $this->module->filters($request);
        $students = $this->module->students(
            $filters,
            fn (Student $student): string => route('tenant.udise.students.update', $student),
        );

        if ($students === []) {
            return response()->json([
                'message' => 'No student records are loaded for the selected filters.',
            ], 422);
        }

        return response()->json(
            $this->pdfService->importFromPdf($validated['pdf'], $students),
        );
    }
}
