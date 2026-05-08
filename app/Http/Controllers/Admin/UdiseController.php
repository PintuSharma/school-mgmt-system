<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\Tenant as CentralTenant;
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
        $tenants = CentralTenant::query()
            ->with('domains')
            ->orderByRaw('COALESCE(NULLIF(name, \'\'), id)')
            ->get();

        $selectedTenantId = $this->cleanString($request->query('school_id'));
        $selectedTenant = $selectedTenantId ? $tenants->firstWhere('id', $selectedTenantId) : null;
        $filters = $this->module->filters($request);

        $tenantData = $selectedTenant
            ? $this->withinTenant($selectedTenant, fn () => [
                'class_options' => $this->module->classOptions(),
                'section_options' => $this->module->sectionOptions($filters['class_name'] ?? null),
                'section_map' => $this->module->sectionMap(),
                'students' => $this->module->students(
                    $filters,
                    fn (Student $student): string => route('admin.udise.students.update', [
                        'tenant' => $selectedTenant->id,
                        'student' => $student->id,
                    ]),
                ),
            ])
            : [
                'class_options' => [],
                'section_options' => [],
                'section_map' => [],
                'students' => [],
            ];

        return Inertia::render('Admin/Udise/Index', [
            'mode' => 'admin',
            'title' => 'UDISE Student Module',
            'subtitle' => 'Choose a school, class, and section to manage UDISE progression data from super admin.',
            'filters' => [
                'school_id' => $selectedTenant?->id ?? '',
                'class_name' => $filters['class_name'] ?? '',
                'section' => $filters['section'] ?? '',
                'has_active_filters' => $selectedTenant !== null || $filters['has_active_filters'],
            ],
            'school_options' => $tenants->map(fn (CentralTenant $tenant) => [
                'value' => $tenant->id,
                'label' => $tenant->displayName(),
            ])->values()->all(),
            'class_options' => $tenantData['class_options'],
            'section_options' => $tenantData['section_options'],
            'section_map' => $tenantData['section_map'],
            'students' => $tenantData['students'],
            'options' => $this->module->options(),
            'index_url' => route('admin.udise.index'),
            'pdf_export_url' => $selectedTenant
                ? route('admin.udise.pdf', array_filter([
                    'tenant' => $selectedTenant->id,
                    'school_id' => $selectedTenant->id,
                    'class_name' => $filters['class_name'] ?? null,
                    'section' => $filters['section'] ?? null,
                ]))
                : null,
            'pdf_import_url' => $selectedTenant
                ? route('admin.udise.import', array_filter([
                    'tenant' => $selectedTenant->id,
                    'school_id' => $selectedTenant->id,
                    'class_name' => $filters['class_name'] ?? null,
                    'section' => $filters['section'] ?? null,
                ]))
                : null,
        ]);
    }

    public function update(Request $request, CentralTenant $tenant, int $student): JsonResponse
    {
        return $this->withinTenant($tenant, function () use ($request, $student) {
            $validated = $request->validate($this->module->updateRules());

            $studentModel = Student::query()->findOrFail($student);
            $studentModel->update($this->module->normalizeUpdatePayload($validated));

            return response()->json([
                'saved' => true,
                'student_id' => $studentModel->id,
                'updated_at' => now()->toDateTimeString(),
            ]);
        });
    }

    public function pdf(Request $request, CentralTenant $tenant): HttpResponse
    {
        return $this->withinTenant($tenant, function () use ($request) {
            $filters = $this->module->filters($request);
            $students = $this->module->students(
                $filters,
                fn (Student $student): string => route('admin.udise.students.update', [
                    'tenant' => $request->route('tenant'),
                    'student' => $student->id,
                ]),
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
        });
    }

    public function import(Request $request, CentralTenant $tenant): JsonResponse
    {
        return $this->withinTenant($tenant, function () use ($request) {
            $validated = $request->validate([
                'pdf' => ['required', 'file', 'mimes:pdf', 'max:15360'],
            ]);

            $filters = $this->module->filters($request);
            $students = $this->module->students(
                $filters,
                fn (Student $student): string => route('admin.udise.students.update', [
                    'tenant' => $request->route('tenant'),
                    'student' => $student->id,
                ]),
            );

            if ($students === []) {
                return response()->json([
                    'message' => 'No student records are loaded for the selected filters.',
                ], 422);
            }

            return response()->json(
                $this->pdfService->importFromPdf($validated['pdf'], $students),
            );
        });
    }

    protected function cleanString(mixed $value): ?string
    {
        $value = trim((string) $value);

        return $value === '' ? null : $value;
    }

    protected function withinTenant(CentralTenant $tenant, callable $callback): mixed
    {
        tenancy()->initialize($tenant);

        try {
            return $callback();
        } finally {
            tenancy()->end();
        }
    }
}
