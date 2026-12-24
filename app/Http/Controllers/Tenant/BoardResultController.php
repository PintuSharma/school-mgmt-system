<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\Tenant;
use App\Models\Tenant\BoardResult;
use App\Support\BoardResultSpreadsheetImporter;
use App\Support\MpdfHtmlWriter;
use App\Support\RbseLiveResultService;
use App\Support\SchoolThemeCatalog;
use App\Support\SchoolWebsiteData;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Mpdf\Config\ConfigVariables;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use RuntimeException;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\Process\Process;
use Yajra\DataTables\Facades\DataTables;

class BoardResultController extends Controller
{
    public function __construct(
        protected BoardResultSpreadsheetImporter $importer,
        protected RbseLiveResultService $rbseLiveResultService,
        protected SchoolWebsiteData $schoolWebsiteData,
    ) {}

    public function index(Request $request): Response|JsonResponse
    {
        $canManage = $this->canManage($request);
        $baseQuery = BoardResult::query();

        if ($request->has('draw')) {
            return \App\Support\YajraDataTableResponder::make(
                DataTables::eloquent($baseQuery),
                fn (BoardResult $result): array => $this->adminRecordPayload($result),
            );
        }

        $records = (clone $baseQuery)
            ->latest('updated_at')
            ->paginate(15)
            ->through(fn (BoardResult $result) => $this->adminRecordPayload($result));

        $resultSets = BoardResult::query()
            ->latest('updated_at')
            ->get()
            ->groupBy(function (BoardResult $result): string {
                $schoolCode = trim((string) ($result->school_code ?? ''));
                $schoolName = trim((string) ($result->school_name ?? ''));

                if ($schoolCode !== '') {
                    return implode('|', [$result->board, $result->result_year, $result->class_name, 'code', $schoolCode]);
                }

                if ($schoolName !== '') {
                    return implode('|', [$result->board, $result->result_year, $result->class_name, 'name', Str::lower($schoolName)]);
                }

                return implode('|', [$result->board, $result->result_year, $result->class_name, 'roll', $result->roll_number]);
            })
            ->map(function (Collection $rows): array {
                /** @var BoardResult $first */
                $first = $rows->sortBy(fn (BoardResult $row) => (int) $row->roll_number)->first();
                /** @var BoardResult $latest */
                $latest = $rows->sortByDesc('updated_at')->first();

                return [
                    'board' => $first->board,
                    'year' => $first->result_year,
                    'class_name' => $first->class_name,
                    'school_code' => $first->school_code,
                    'school_name' => $first->school_name ?: 'School name not fetched yet',
                    'students_count' => $rows->count(),
                    'last_imported_at' => $latest?->updated_at ? Carbon::parse($latest->updated_at)->format('d M Y h:i A') : null,
                    'public_url' => route('tenant.website.board-results', [
                        'board' => $first->board,
                        'year' => $first->result_year,
                        'class' => $first->class_name,
                        'roll_number' => $first->roll_number,
                    ]),
                    'export_urls' => [
                        'pdf' => route('tenant.board-results.export-set', [
                            'format' => 'pdf',
                            'board' => $first->board,
                            'year' => $first->result_year,
                            'class' => $first->class_name,
                            'school_code' => $first->school_code,
                            'school_name' => $first->school_name,
                        ]),
                        'csv' => route('tenant.board-results.export-set', [
                            'format' => 'csv',
                            'board' => $first->board,
                            'year' => $first->result_year,
                            'class' => $first->class_name,
                            'school_code' => $first->school_code,
                            'school_name' => $first->school_name,
                        ]),
                        'excel' => route('tenant.board-results.export-set', [
                            'format' => 'excel',
                            'board' => $first->board,
                            'year' => $first->result_year,
                            'class' => $first->class_name,
                            'school_code' => $first->school_code,
                            'school_name' => $first->school_name,
                        ]),
                        'jpg' => route('tenant.board-results.export-set', [
                            'format' => 'jpg',
                            'board' => $first->board,
                            'year' => $first->result_year,
                            'class' => $first->class_name,
                            'school_code' => $first->school_code,
                            'school_name' => $first->school_name,
                        ]),
                        'poster' => route('tenant.board-results.export-set', [
                            'format' => 'poster',
                            'board' => $first->board,
                            'year' => $first->result_year,
                            'class' => $first->class_name,
                            'school_code' => $first->school_code,
                            'school_name' => $first->school_name,
                        ]),
                    ],
                ];
            })
            ->sortByDesc('last_imported_at')
            ->take(12)
            ->values();

        return Inertia::render('Tenant/BoardResults/Index', [
            'routes' => [
                'import' => $canManage ? route('tenant.board-results.import') : null,
                'public_lookup' => route('tenant.website.board-results'),
            ],
            'can_manage' => $canManage,
            'fetch_form' => [
                'board' => 'RBSE',
                'year' => '2026',
                'class' => '10th',
                'roll_ranges' => '',
            ],
            'fetch_options' => [
                'boards' => ['RBSE'],
                'years' => ['2026'],
                'classes' => ['10th', '12th'],
            ],
            'records' => $records,
            'result_sets' => $resultSets,
            'fetch_url' => $canManage ? route('tenant.board-results.fetch-ranges') : null,
            'expected_headers' => [
                'board',
                'year',
                'class',
                'school_code',
                'school_name',
                'group',
                'roll_number',
                'student_name',
                'father_name',
                'mother_name',
                'total_marks',
                'percentage',
                'result_status',
                'division',
                '...plus one column per subject like hindi_comp, english_comp, history, biology',
            ],
        ]);
    }

    public function fetchRanges(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'board' => ['required', 'string', 'in:RBSE'],
            'year' => ['required', 'digits:4', 'in:2026'],
            'class' => ['required', 'string', 'in:10th,12th'],
            'roll_ranges' => ['required', 'string', 'max:10000'],
        ]);

        $ranges = $this->parseRollRanges((string) $validated['roll_ranges']);

        if ($ranges === []) {
            return Redirect::route('tenant.board-results.index')->with('error', 'Please enter at least one valid roll range like 1833680-1833718.');
        }

        try {
            $payload = $this->rbseLiveResultService->fetchResultsByRollRanges(
                (string) $validated['board'],
                (string) $validated['year'],
                (string) $validated['class'],
                $ranges,
            );
        } catch (RuntimeException $exception) {
            return Redirect::route('tenant.board-results.index')->with('error', $exception->getMessage());
        }

        if ($payload === null) {
            return Redirect::route('tenant.board-results.index')->with('error', 'No official RBSE results were returned for the supplied ranges.');
        }

        $stored = 0;

        foreach ($payload['rows'] as $row) {
            BoardResult::query()->updateOrCreate(
                [
                    'board' => $row['board'],
                    'result_year' => $row['result_year'],
                    'class_name' => $row['class_name'],
                    'roll_number' => $row['roll_number'],
                ],
                $row,
            );

            $stored++;
        }

        return Redirect::route('tenant.board-results.index')
            ->with('success', "Fetched and stored {$stored} board-result row(s) from the official RBSE website.");
    }

    public function import(Request $request): RedirectResponse
    {
        $request->validate([
            'result_file' => ['required', 'file', 'mimes:xlsx,csv,txt', 'max:10240'],
        ]);

        try {
            $rows = $this->importer->rows($request->file('result_file'));
        } catch (RuntimeException $exception) {
            return Redirect::route('tenant.board-results.index')->with('error', $exception->getMessage());
        }

        if ($rows === []) {
            return Redirect::route('tenant.board-results.index')->with('error', 'The uploaded file did not contain any board-result rows.');
        }

        $created = 0;
        $updated = 0;
        $skipped = [];

        foreach ($rows as $row) {
            $validator = Validator::make($row, [
                'board' => ['required', 'string', 'max:100'],
                'result_year' => ['required'],
                'class_name' => ['required', 'string', 'max:100'],
                'school_name' => ['required', 'string', 'max:255'],
                'roll_number' => ['required', 'string', 'max:100'],
                'student_name' => ['required', 'string', 'max:255'],
            ]);

            if ($validator->fails()) {
                $skipped[] = 'row '.($row['__row'] ?? '?').' ('.$validator->errors()->first().')';

                continue;
            }

            $payload = $this->normalizeImportedRow($row);

            if ($payload === null) {
                $skipped[] = 'row '.($row['__row'] ?? '?').' (Invalid year value)';

                continue;
            }

            DB::transaction(function () use ($payload, $request, &$created, &$updated): void {
                $existing = BoardResult::query()->firstWhere([
                    'board' => $payload['board'],
                    'result_year' => $payload['result_year'],
                    'class_name' => $payload['class_name'],
                    'roll_number' => $payload['roll_number'],
                ]);

                $payload['updated_by'] = $request->user('tenant')?->id;

                if ($existing) {
                    $existing->update($payload);
                    $updated++;

                    return;
                }

                BoardResult::create([
                    ...$payload,
                    'created_by' => $request->user('tenant')?->id,
                ]);
                $created++;
            });
        }

        if ($created === 0 && $updated === 0) {
            return Redirect::route('tenant.board-results.index')->with(
                'error',
                'No result rows were imported. Skipped '.count($skipped).' row(s): '.implode(', ', array_slice($skipped, 0, 5)),
            );
        }

        $summary = "Board-result import complete: {$created} created, {$updated} updated.";

        if ($skipped !== []) {
            $summary .= ' Skipped '.count($skipped).' row(s): '.implode(', ', array_slice($skipped, 0, 5));

            if (count($skipped) > 5) {
                $summary .= ', and more.';
            }
        }

        return Redirect::route('tenant.board-results.index')->with('success', $summary);
    }

    public function publicIndex(Request $request): Response
    {
        $tenant = tenant();
        abort_unless($tenant instanceof Tenant, 404);

        $host = $request->getHost();
        $website = $this->schoolWebsiteData->buildWebsite($host, $tenant);
        $previewThemeKey = $this->resolvePreviewThemeKey($request);

        if ($previewThemeKey !== null) {
            $website['school']['theme'] = SchoolThemeCatalog::resolve($previewThemeKey);
        }

        $form = [
            'board' => trim((string) $request->query('board', '')),
            'year' => trim((string) $request->query('year', '')),
            'class' => trim((string) $request->query('class', '')),
            'roll_number' => trim((string) $request->query('roll_number', '')),
            'group' => trim((string) $request->query('group', '')),
        ];

        $lookup = null;
        $error = null;

        if ($this->hasLookupInput($form)) {
            $validated = validator($form, [
                'board' => ['required', 'string', 'max:100'],
                'year' => ['required'],
                'class' => ['required', 'string', 'max:100'],
                'roll_number' => ['required', 'string', 'max:100'],
                'group' => ['nullable', 'string', 'max:120'],
            ])->validate();

            $lookup = $this->buildLookupPayload(
                (string) $validated['board'],
                (string) $validated['year'],
                (string) $validated['class'],
                (string) $validated['roll_number'],
                (string) ($validated['group'] ?? ''),
            );

            if ($lookup === null) {
                try {
                    $this->fetchAndCacheOfficialRbseStudentResult(
                        (string) $validated['board'],
                        (string) $validated['year'],
                        (string) $validated['class'],
                        (string) $validated['roll_number'],
                    );

                    $lookup = $this->buildLookupPayload(
                        (string) $validated['board'],
                        (string) $validated['year'],
                        (string) $validated['class'],
                        (string) $validated['roll_number'],
                        (string) ($validated['group'] ?? ''),
                    );
                } catch (RuntimeException $exception) {
                    $error = $exception->getMessage();
                }
            }

            if ($lookup === null && $error === null) {
                $error = 'No school-wise board result was found for this board, year, class, and roll number.';
            } else {
                if ($lookup !== null) {
                    $this->rememberRecentCheck($request, $lookup);
                }
            }
        }

        return Inertia::render('tenant-website/board-results', [
            'host' => $host,
            'authenticated' => auth('tenant')->check(),
            'links' => [
                'login' => route('tenant.login'),
                'dashboard' => route('tenant.dashboard'),
            ],
            'school' => $website['school'],
            'sections' => $website['sections'],
            'page' => [
                'name' => 'Board Results',
                'description' => 'Search school-wise board result records by board, year, class, and roll number.',
                'nav' => $this->websiteNav($previewThemeKey),
            ],
            'form' => $form,
            'options' => $this->lookupOptions(),
            'lookup' => $lookup,
            'lookup_error' => $error,
            'recent_checks' => $request->session()->get('board_result_recent_checks', []),
        ]);
    }

    public function export(Request $request, string $format): HttpResponse|StreamedResponse
    {
        abort_unless(in_array($format, ['pdf', 'jpg', 'poster'], true), 404);

        $validated = $request->validate([
            'board' => ['required', 'string', 'max:100'],
            'year' => ['required'],
            'class' => ['required', 'string', 'max:100'],
            'roll_number' => ['required', 'string', 'max:100'],
            'group' => ['nullable', 'string', 'max:120'],
        ]);

        $lookup = $this->buildLookupPayload(
            (string) $validated['board'],
            (string) $validated['year'],
            (string) $validated['class'],
            (string) $validated['roll_number'],
            (string) ($validated['group'] ?? ''),
        );

        abort_if($lookup === null, 404);

        $student = $lookup['queried_student'] ?? null;
        abort_if($student === null, 404);

        $fileBase = Str::slug($student['student_name'].'-'.$student['roll_number'].'-'.$lookup['school']['year']);

        return match ($format) {
            'pdf' => $this->exportStudentPdf($lookup, $fileBase.'.pdf'),
            'jpg' => $this->exportStudentJpg($lookup, $fileBase.'.jpg'),
            'poster' => $this->exportStudentPosterPdf($lookup, $fileBase.'-poster.pdf'),
        };
    }

    public function exportSet(Request $request, string $format): HttpResponse|StreamedResponse
    {
        abort_unless(in_array($format, ['csv', 'excel', 'pdf', 'jpg', 'poster'], true), 404);

        $validated = $request->validate([
            'board' => ['required', 'string', 'max:100'],
            'year' => ['required'],
            'class' => ['required', 'string', 'max:100'],
            'school_code' => ['nullable', 'string', 'max:100'],
            'school_name' => ['nullable', 'string', 'max:255'],
        ]);

        $lookup = $this->buildSchoolLookupPayload(
            (string) $validated['board'],
            (string) $validated['year'],
            (string) $validated['class'],
            $this->nullableTrim($validated['school_code'] ?? null),
            $this->nullableTrim($validated['school_name'] ?? null),
        );

        abort_if($lookup === null, 404);

        $fileBase = Str::slug($lookup['school']['name'].'-'.$lookup['school']['class_name'].'-'.$lookup['school']['year']);

        return match ($format) {
            'csv' => $this->exportCsv($lookup, $fileBase.'.csv'),
            'excel' => $this->exportExcel($lookup, $fileBase.'.xls'),
            'pdf' => $this->exportPdf($lookup, $fileBase.'.pdf'),
            'jpg' => $this->exportSetJpg($lookup, $fileBase.'.jpg'),
            'poster' => $this->exportSetPosterPdf($lookup, $fileBase.'-poster.pdf'),
        };
    }

    protected function buildLookupPayload(string $board, string $year, string $className, string $rollNumber, string $selectedGroup = ''): ?array
    {
        $normalizedYear = (int) preg_replace('/\D+/', '', $year);

        if ($normalizedYear < 2000 || $normalizedYear > 2100) {
            return null;
        }

        $anchor = BoardResult::query()
            ->where('board', trim($board))
            ->where('result_year', $normalizedYear)
            ->where('class_name', trim($className))
            ->where('roll_number', trim($rollNumber))
            ->first();

        if (! $anchor instanceof BoardResult) {
            return null;
        }

        $schoolResults = BoardResult::query()
            ->where('board', $anchor->board)
            ->where('result_year', $anchor->result_year)
            ->where('class_name', $anchor->class_name)
            ->when(
                filled($anchor->school_code),
                fn ($query) => $query->where('school_code', $anchor->school_code),
                fn ($query) => $query->where('school_name', $anchor->school_name),
            )
            ->orderByRaw('CAST(roll_number AS UNSIGNED) asc')
            ->orderBy('roll_number')
            ->get();

        $groupOptions = $schoolResults
            ->pluck('group_name')
            ->filter(fn (?string $group) => filled($group))
            ->unique()
            ->values()
            ->all();

        $visibleResults = $selectedGroup !== ''
            ? $schoolResults->filter(fn (BoardResult $result) => (string) $result->group_name === $selectedGroup)->values()
            : $schoolResults->values();

        $subjectColumns = $this->subjectColumnsForResults($visibleResults);
        $students = $visibleResults->map(fn (BoardResult $result, int $index) => $this->publicStudentPayload($result, $index + 1, $subjectColumns, $anchor->roll_number))->values();
        $percentages = $visibleResults
            ->pluck('percentage_numeric')
            ->filter(fn ($value) => $value !== null)
            ->map(fn ($value) => (float) $value)
            ->values();
        $topper = $visibleResults
            ->sortByDesc(fn (BoardResult $result) => [$result->percentage_numeric ?? -1, $result->total_marks_numeric ?? -1])
            ->first();
        $queriedStudent = $visibleResults->firstWhere('roll_number', $anchor->roll_number) ?? $anchor;
        $reportSummary = $this->reportSummaryPayload($visibleResults, $subjectColumns);

        return [
            'school' => [
                'name' => $anchor->school_name,
                'code' => $anchor->school_code,
                'board' => $anchor->board,
                'year' => $anchor->result_year,
                'class_name' => $anchor->class_name,
            ],
            'queried_roll_number' => $anchor->roll_number,
            'selected_group' => $selectedGroup,
            'group_options' => $groupOptions,
            'subject_columns' => $subjectColumns,
            'students' => $students->all(),
            'queried_student' => $this->studentDetailPayload($queriedStudent),
            'summary' => [
                'total_students' => $visibleResults->count(),
                'pass_count' => $visibleResults->filter(fn (BoardResult $result) => $this->hasPassed($result))->count(),
                'fail_count' => $visibleResults->filter(fn (BoardResult $result) => ! $this->hasPassed($result))->count(),
                'average_percentage' => $percentages->isEmpty() ? null : number_format($percentages->avg(), 2),
                'topper_name' => $topper?->student_name,
                'topper_percentage' => $topper?->percentage,
            ],
            'report_summary' => $reportSummary,
            'export_urls' => [
                'pdf' => route('tenant.website.board-results.export', [
                    'format' => 'pdf',
                    'board' => $board,
                    'year' => $year,
                    'class' => $className,
                    'roll_number' => $rollNumber,
                    'group' => $selectedGroup !== '' ? $selectedGroup : null,
                ]),
                'jpg' => route('tenant.website.board-results.export', [
                    'format' => 'jpg',
                    'board' => $board,
                    'year' => $year,
                    'class' => $className,
                    'roll_number' => $rollNumber,
                    'group' => $selectedGroup !== '' ? $selectedGroup : null,
                ]),
                'poster' => route('tenant.website.board-results.export', [
                    'format' => 'poster',
                    'board' => $board,
                    'year' => $year,
                    'class' => $className,
                    'roll_number' => $rollNumber,
                    'group' => $selectedGroup !== '' ? $selectedGroup : null,
                ]),
                'csv' => route('tenant.board-results.export-set', [
                    'format' => 'csv',
                    'board' => $board,
                    'year' => $year,
                    'class' => $className,
                    'school_code' => $anchor->school_code,
                    'school_name' => $anchor->school_name,
                ]),
                'excel' => route('tenant.board-results.export-set', [
                    'format' => 'excel',
                    'board' => $board,
                    'year' => $year,
                    'class' => $className,
                    'school_code' => $anchor->school_code,
                    'school_name' => $anchor->school_name,
                ]),
            ],
        ];
    }

    protected function buildSchoolLookupPayload(string $board, string $year, string $className, ?string $schoolCode, ?string $schoolName): ?array
    {
        $normalizedYear = (int) preg_replace('/\D+/', '', $year);

        $rows = $this->schoolResults($board, $normalizedYear, $className, $schoolCode, $schoolName);

        if ($rows->isEmpty()) {
            return null;
        }

        /** @var BoardResult $first */
        $first = $rows->sortBy(fn (BoardResult $row) => (int) $row->roll_number)->first();

        return $this->buildLookupPayload($board, $year, $className, $first->roll_number);
    }

    protected function exportCsv(array $lookup, string $fileName): StreamedResponse
    {
        $headers = $this->exportHeaders($lookup['subject_columns']);

        return response()->streamDownload(function () use ($lookup, $headers): void {
            $handle = fopen('php://output', 'wb');
            fputcsv($handle, $headers);

            foreach ($lookup['students'] as $student) {
                fputcsv($handle, $this->exportRow($student, $lookup['subject_columns']));
            }

            fclose($handle);
        }, $fileName, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    protected function exportExcel(array $lookup, string $fileName): HttpResponse
    {
        $html = view('tenant.board-results.excel', [
            'lookup' => $lookup,
        ])->render();

        return response($html, 200, [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="'.$fileName.'"',
        ]);
    }

    protected function exportPdf(array $lookup, string $fileName): HttpResponse
    {
        $pdfBinary = $this->renderPdfBinary(
            view('tenant.board-results.pdf', ['lookup' => $lookup])->render(),
            $fileName,
            'A4',
        );

        return response($pdfBinary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    protected function exportStudentPdf(array $lookup, string $fileName): HttpResponse
    {
        $pdfBinary = $this->renderPdfBinary(
            view('tenant.board-results.student-pdf', ['lookup' => $lookup])->render(),
            $fileName,
            'A4',
        );

        return response($pdfBinary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    protected function exportStudentPosterPdf(array $lookup, string $fileName): HttpResponse
    {
        $pdfBinary = $this->renderPdfBinary(
            view('tenant.board-results.student-poster', ['lookup' => $lookup])->render(),
            $fileName,
            [210, 297],
        );

        return response($pdfBinary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    protected function exportSetPosterPdf(array $lookup, string $fileName): HttpResponse
    {
        $pdfBinary = $this->renderPdfBinary(
            view('tenant.board-results.set-poster', ['lookup' => $lookup])->render(),
            $fileName,
            [210, 297],
        );

        return response($pdfBinary, 200, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => 'inline; filename="'.$fileName.'"',
        ]);
    }

    protected function exportStudentJpg(array $lookup, string $fileName): HttpResponse
    {
        $pdfBinary = $this->renderPdfBinary(
            view('tenant.board-results.student-pdf', ['lookup' => $lookup])->render(),
            str_replace('.jpg', '.pdf', $fileName),
            'A4',
        );

        return response($this->renderPdfImageBinary($pdfBinary, 'jpg'), 200, [
            'Content-Type' => 'image/jpeg',
            'Content-Disposition' => 'attachment; filename="'.$fileName.'"',
        ]);
    }

    protected function exportSetJpg(array $lookup, string $fileName): HttpResponse
    {
        $pdfBinary = $this->renderPdfBinary(
            view('tenant.board-results.pdf', ['lookup' => $lookup])->render(),
            str_replace('.jpg', '.pdf', $fileName),
            'A4',
        );

        return response($this->renderPdfImageBinary($pdfBinary, 'jpg'), 200, [
            'Content-Type' => 'image/jpeg',
            'Content-Disposition' => 'attachment; filename="'.$fileName.'"',
        ]);
    }

    protected function rememberRecentCheck(Request $request, array $lookup): void
    {
        $entry = [
            'school_name' => $lookup['school']['name'],
            'school_code' => $lookup['school']['code'],
            'class_name' => $lookup['school']['class_name'],
            'year' => $lookup['school']['year'],
            'recheck_url' => route('tenant.website.board-results', [
                'board' => $lookup['school']['board'],
                'year' => $lookup['school']['year'],
                'class' => $lookup['school']['class_name'],
                'roll_number' => $lookup['queried_roll_number'],
            ]),
        ];

        $existing = collect($request->session()->get('board_result_recent_checks', []))
            ->reject(fn (array $item) => ($item['recheck_url'] ?? null) === $entry['recheck_url'])
            ->prepend($entry)
            ->take(5)
            ->values()
            ->all();

        $request->session()->put('board_result_recent_checks', $existing);
    }

    protected function hasLookupInput(array $form): bool
    {
        return collect($form)
            ->only(['board', 'year', 'class', 'roll_number'])
            ->filter(fn (string $value) => $value !== '')
            ->isNotEmpty();
    }

    protected function lookupOptions(): array
    {
        $boards = BoardResult::query()->select('board')->distinct()->orderBy('board')->pluck('board')->all();
        $years = BoardResult::query()->select('result_year')->distinct()->orderByDesc('result_year')->pluck('result_year')->map(fn ($year) => (string) $year)->all();
        $classes = BoardResult::query()->select('class_name')->distinct()->orderBy('class_name')->pluck('class_name')->all();

        return [
            'boards' => collect(['RBSE', 'Rajasthan', ...$boards])->filter()->unique()->values()->all(),
            'years' => collect(['2026', ...$years])->filter()->unique()->sortDesc()->values()->all(),
            'classes' => collect(['10th', '12th', ...$classes])->filter()->unique()->values()->all(),
        ];
    }

    protected function fetchAndCacheOfficialRbseSchoolResults(string $board, string $year, string $className, string $rollNumber): ?array
    {
        $payload = $this->rbseLiveResultService->fetchSchoolResults($board, $year, $className, $rollNumber);

        if ($payload === null) {
            return null;
        }

        foreach ($payload['rows'] as $row) {
            BoardResult::query()->updateOrCreate(
                [
                    'board' => $row['board'],
                    'result_year' => $row['result_year'],
                    'class_name' => $row['class_name'],
                    'roll_number' => $row['roll_number'],
                ],
                $row,
            );
        }

        return $this->buildLookupPayload($board, $year, $className, $rollNumber);
    }

    protected function fetchAndCacheOfficialRbseStudentResult(string $board, string $year, string $className, string $rollNumber): ?array
    {
        $payload = $this->rbseLiveResultService->fetchSingleResult($board, $year, $className, $rollNumber);

        if ($payload === null) {
            return null;
        }

        BoardResult::query()->updateOrCreate(
            [
                'board' => $payload['row']['board'],
                'result_year' => $payload['row']['result_year'],
                'class_name' => $payload['row']['class_name'],
                'roll_number' => $payload['row']['roll_number'],
            ],
            $payload['row'],
        );

        return $payload;
    }

    protected function normalizeImportedRow(array $row): ?array
    {
        $year = (int) preg_replace('/\D+/', '', (string) ($row['result_year'] ?? ''));

        if ($year < 2000 || $year > 2100) {
            return null;
        }

        $subjectMarks = [];
        $subjectLabels = [];
        $reserved = [
            '__row',
            'board',
            'result_year',
            'class_name',
            'school_code',
            'school_name',
            'group_name',
            'roll_number',
            'student_name',
            'father_name',
            'mother_name',
            'total_marks',
            'percentage',
            'result_status',
            'division',
        ];

        foreach ($row as $key => $value) {
            if (in_array($key, $reserved, true) || $value === null) {
                continue;
            }

            $label = $this->subjectLabelFromKey($key);
            $subjectMarks[$label] = trim((string) $value);
            $subjectLabels[$label] = $label;
        }

        return [
            'board' => trim((string) $row['board']),
            'result_year' => $year,
            'class_name' => trim((string) $row['class_name']),
            'school_code' => $this->nullableTrim($row['school_code'] ?? null),
            'school_name' => trim((string) $row['school_name']),
            'group_name' => $this->nullableTrim($row['group_name'] ?? null),
            'roll_number' => trim((string) $row['roll_number']),
            'student_name' => trim((string) $row['student_name']),
            'father_name' => $this->nullableTrim($row['father_name'] ?? null),
            'mother_name' => $this->nullableTrim($row['mother_name'] ?? null),
            'subject_marks' => $subjectMarks === [] ? null : $subjectMarks,
            'total_marks' => $this->nullableTrim($row['total_marks'] ?? null),
            'total_marks_numeric' => $this->numericValue($row['total_marks'] ?? null),
            'percentage' => $this->nullableTrim($row['percentage'] ?? null),
            'percentage_numeric' => $this->numericValue($row['percentage'] ?? null),
            'result_status' => $this->nullableTrim($row['result_status'] ?? null),
            'division' => $this->nullableTrim($row['division'] ?? null),
            'result_meta' => [
                'source_row' => $row['__row'] ?? null,
                'subject_labels' => $subjectLabels,
            ],
        ];
    }

    protected function subjectColumnsForResults(Collection $results): array
    {
        $columns = [];

        foreach ($results as $result) {
            foreach (($result->subject_marks ?? []) as $label => $value) {
                $normalizedKey = $this->canonicalSubjectKey($columns, $label);

                if (! array_key_exists($normalizedKey, $columns)) {
                    $displayLabel = $this->subjectDisplayLabel($result, $label);
                    $columns[$normalizedKey] = [
                        'key' => $normalizedKey,
                        'label' => $displayLabel,
                        'short_label' => $this->subjectShortLabel($displayLabel),
                    ];
                }
            }

            foreach (array_keys($result->result_meta['subject_rows'] ?? []) as $label) {
                $normalizedKey = $this->canonicalSubjectKey($columns, $label);

                if (! array_key_exists($normalizedKey, $columns)) {
                    $displayLabel = $this->subjectDisplayLabel($result, $label);
                    $columns[$normalizedKey] = [
                        'key' => $normalizedKey,
                        'label' => $displayLabel,
                        'short_label' => $this->subjectShortLabel($displayLabel),
                    ];
                }
            }
        }

        return array_values($columns);
    }

    protected function publicStudentPayload(BoardResult $result, int $index, array $subjectColumns, string $queriedRollNumber): array
    {
        $subjects = [];

        foreach ($subjectColumns as $column) {
            $subjects[$column['key']] = $this->subjectValueForResult($result, (string) $column['key']) ?? '-';
        }

        return [
            'sn' => $index,
            'roll_number' => $result->roll_number,
            'student_name' => $result->student_name,
            'father_name' => $result->father_name ?: '-',
            'group_name' => $result->group_name ?: 'General',
            'subjects' => $subjects,
            'total_marks' => $result->total_marks ?: '-',
            'percentage' => $result->percentage ?: '-',
            'result_status' => $result->result_status ?: ($result->division ?: '-'),
            'division' => $result->division ?: '-',
            'is_highlighted' => $result->roll_number === $queriedRollNumber,
        ];
    }

    protected function studentDetailPayload(BoardResult $result): array
    {
        $subjectRows = collect($result->result_meta['subject_rows'] ?? [])
            ->map(fn (array $row, string $subject) => [
                'subject' => $subject,
                'th1' => $row['th1'] ?? '-',
                'th2' => $row['th2'] ?? '-',
                'ss1' => $row['ss1'] ?? '-',
                'ss2' => $row['ss2'] ?? '-',
                'th_ss' => $row['th_ss'] ?? '-',
                'pr' => $row['pr'] ?? '-',
                'total' => $row['total'] ?? ($result->subject_marks[$subject] ?? '-'),
            ])
            ->values()
            ->all();

        if ($subjectRows === []) {
            $subjectRows = collect($result->subject_marks ?? [])
                ->map(fn (string $value, string $subject) => [
                    'subject' => $subject,
                    'th1' => '-',
                    'th2' => '-',
                    'ss1' => '-',
                    'ss2' => '-',
                    'th_ss' => '-',
                    'pr' => '-',
                    'total' => $value,
                ])
                ->values()
                ->all();
        }

        return [
            'roll_number' => $result->roll_number,
            'student_name' => $result->student_name,
            'father_name' => $result->father_name ?: '-',
            'mother_name' => $result->mother_name ?: '-',
            'school_name' => $result->school_name ?: '-',
            'school_code' => $result->school_code,
            'class_name' => $result->class_name,
            'board' => $result->board,
            'year' => $result->result_year,
            'percentage' => $result->percentage ?: '-',
            'total_marks' => $result->total_marks ?: '-',
            'result_status' => $result->result_status ?: '-',
            'division' => $result->division ?: '-',
            'subject_rows' => $subjectRows,
        ];
    }

    protected function reportSummaryPayload(Collection $results, array $subjectColumns): array
    {
        if ($subjectColumns === []) {
            $fallbackLabels = $results
                ->flatMap(function (BoardResult $result) {
                    $marks = array_keys($result->subject_marks ?? []);
                    $rows = array_keys($result->result_meta['subject_rows'] ?? []);

                    return [...$marks, ...$rows];
                })
                ->filter()
                ->unique()
                ->values()
                ->all();

            $subjectColumns = collect($fallbackLabels)
                ->map(fn (string $label) => [
                    'key' => $label,
                    'label' => $label,
                    'short_label' => $this->subjectShortLabel($label),
                ])
                ->all();
        }

        $divisionBuckets = [
            '1st Div' => 0,
            '2nd Div' => 0,
            '3rd Div' => 0,
            'Failed' => 0,
            'Supp.' => 0,
            'Absent' => 0,
        ];

        foreach ($results as $result) {
            $status = Str::lower(trim((string) ($result->result_status ?? '')));
            $division = Str::lower(trim((string) ($result->division ?? '')));

            if (Str::contains($status, 'absent')) {
                $divisionBuckets['Absent']++;

                continue;
            }

            if (Str::contains($status, ['supp', 'compartment'])) {
                $divisionBuckets['Supp.']++;

                continue;
            }

            if (Str::contains($status, 'fail')) {
                $divisionBuckets['Failed']++;

                continue;
            }

            if (Str::contains($division, 'first')) {
                $divisionBuckets['1st Div']++;

                continue;
            }

            if (Str::contains($division, 'second')) {
                $divisionBuckets['2nd Div']++;

                continue;
            }

            if (Str::contains($division, 'third')) {
                $divisionBuckets['3rd Div']++;

                continue;
            }

            if ($this->hasPassed($result)) {
                $divisionBuckets['1st Div']++;
            } else {
                $divisionBuckets['Failed']++;
            }
        }

        $subjectAnalysis = collect($subjectColumns)
            ->map(function (array $column) use ($results) {
                $scores = $results
                    ->map(function (BoardResult $result) use ($column) {
                        $raw = $this->subjectValueForResult($result, (string) $column['key']);
                        $numeric = $this->numericValue($raw);

                        return [
                            'raw' => $raw,
                            'numeric' => $numeric,
                        ];
                    })
                    ->filter(fn (array $score) => $score['raw'] !== null);

                $numericScores = $scores
                    ->pluck('numeric')
                    ->filter(fn ($value) => $value !== null)
                    ->map(fn ($value) => (float) $value)
                    ->values();

                $passCount = $numericScores->filter(fn (float $value) => $value >= 33)->count();
                $failCount = $numericScores->filter(fn (float $value) => $value > 0 && $value < 33)->count();

                return [
                    'subject' => $column['label'],
                    'total' => $scores->count(),
                    'pass' => $passCount,
                    'fail' => $failCount,
                    'avg' => $numericScores->isEmpty() ? '-' : number_format($numericScores->avg(), 2),
                    'high' => $numericScores->isEmpty() ? '-' : number_format($numericScores->max(), 0),
                    'low' => $numericScores->isEmpty() ? '-' : number_format($numericScores->min(), 0),
                    'pass_percent' => $scores->count() === 0 ? '0.00' : number_format(($passCount / max($scores->count(), 1)) * 100, 2),
                ];
            })
            ->values()
            ->all();

        $toppers = $results
            ->sortByDesc(fn (BoardResult $result) => [$result->percentage_numeric ?? -1, $result->total_marks_numeric ?? -1])
            ->take(5)
            ->values()
            ->map(fn (BoardResult $result, int $index) => [
                'rank' => $index + 1,
                'roll_number' => $result->roll_number,
                'student_name' => $result->student_name,
                'father_name' => $result->father_name ?: '-',
                'total_marks' => $result->total_marks ?: '-',
                'percentage' => $result->percentage ?: '-',
            ])
            ->all();

        $graphSeries = collect($divisionBuckets)
            ->map(fn (int $value, string $label) => [
                'label' => $label,
                'value' => $value,
                'percent' => $results->count() > 0 ? round(($value / $results->count()) * 100, 2) : 0,
            ])
            ->values()
            ->all();

        $subjectGraph = collect($subjectAnalysis)
            ->take(6)
            ->map(fn (array $row) => [
                'label' => $row['subject'],
                'value' => $row['total'],
                'pass_percent' => is_numeric($row['pass_percent']) ? (float) $row['pass_percent'] : 0,
            ])
            ->all();

        return [
            'division_buckets' => $divisionBuckets,
            'subject_analysis' => $subjectAnalysis,
            'toppers' => $toppers,
            'graphs' => [
                'division' => $graphSeries,
                'subject_pass' => $subjectGraph,
            ],
        ];
    }

    protected function subjectValueForResult(BoardResult $result, string $subjectKey): ?string
    {
        $normalizedKey = $this->subjectLabelFromKey($subjectKey);

        foreach (($result->subject_marks ?? []) as $label => $value) {
            if ($this->subjectLabelFromKey($label) !== $normalizedKey) {
                continue;
            }

            if ($value !== null && trim((string) $value) !== '') {
                return trim((string) $value);
            }
        }

        $subjectRows = $result->result_meta['subject_rows'] ?? [];

        if (! is_array($subjectRows)) {
            return null;
        }

        foreach ($subjectRows as $label => $row) {
            if ($this->subjectLabelFromKey((string) $label) !== $normalizedKey || ! is_array($row)) {
                continue;
            }

            $total = $row['total'] ?? null;

            if ($total !== null && trim((string) $total) !== '') {
                return trim((string) $total);
            }
        }

        return null;
    }

    protected function subjectDisplayLabel(BoardResult $result, string $subjectKey): string
    {
        $normalizedKey = $this->subjectLabelFromKey($subjectKey);
        $labels = $result->result_meta['subject_labels'] ?? [];

        if (is_array($labels)) {
            foreach ($labels as $key => $label) {
                if ($this->subjectLabelFromKey((string) $key) === $normalizedKey && filled($label)) {
                    return trim((string) $label);
                }
            }
        }

        return $normalizedKey;
    }

    protected function subjectShortLabel(string $label): string
    {
        $compact = trim((string) preg_replace('/\s+/', ' ', str_replace(['&', '/', '-', '_'], ' ', $label)));

        if ($compact === '') {
            return $label;
        }

        preg_match_all('/[A-Za-z0-9]+/', $compact, $matches);
        $parts = $matches[0] ?? [];

        if (count($parts) >= 2) {
            return collect($parts)
                ->take(3)
                ->map(fn (string $part) => Str::upper(Str::substr($part, 0, min(strlen($part), 4))))
                ->implode("\n");
        }

        return Str::upper(Str::limit($compact, 12, ''));
    }

    protected function adminRecordPayload(BoardResult $result): array
    {
        return [
            'id' => $result->id,
            'board' => $result->board,
            'year' => $result->result_year,
            'class_name' => $result->class_name,
            'school_name' => $result->school_name ?: 'School name not fetched yet',
            'school_code' => $result->school_code,
            'roll_number' => $result->roll_number,
            'student_name' => $result->student_name,
            'percentage' => $result->percentage,
            'result_status' => $result->result_status ?: $result->division,
            'updated_at' => $result->updated_at?->format('d M Y'),
        ];
    }

    protected function schoolResults(string $board, int $year, string $className, ?string $schoolCode, ?string $schoolName): Collection
    {
        return BoardResult::query()
            ->where('board', trim($board))
            ->where('result_year', $year)
            ->where('class_name', trim($className))
            ->when(
                filled($schoolCode),
                fn ($query) => $query->where('school_code', $schoolCode),
                fn ($query) => $query->where('school_name', $schoolName),
            )
            ->orderByRaw('CAST(roll_number AS UNSIGNED) asc')
            ->orderBy('roll_number')
            ->get();
    }

    /**
     * @return array<int, array{start:string, end:string}>
     */
    protected function parseRollRanges(string $input): array
    {
        return collect(preg_split('/[\r\n,]+/', $input) ?: [])
            ->map(fn (string $line) => trim($line))
            ->filter()
            ->map(function (string $line): ?array {
                if (! preg_match('/^(\d+)\s*-\s*(\d+)$/', $line, $matches)) {
                    return null;
                }

                $start = $matches[1];
                $end = $matches[2];

                if ((int) $start > (int) $end) {
                    return null;
                }

                return ['start' => $start, 'end' => $end];
            })
            ->filter()
            ->values()
            ->all();
    }

    /**
     * @param  string|array<int, int>|array{0:int,1:int}  $format
     */
    protected function renderPdfBinary(string $html, string $fileName, string|array $format): string
    {
        $defaultConfig = (new ConfigVariables)->getDefaults();
        $fontDirs = $defaultConfig['fontDir'];
        $customFontDirs = array_values(array_filter([
            realpath(storage_path('fonts')),
            realpath(resource_path('fonts')),
            '/usr/share/fonts/truetype/lohit-devanagari',
            '/usr/share/fonts/truetype/samyak',
        ]));

        $defaultFontConfig = (new FontVariables)->getDefaults();
        $fontData = $defaultFontConfig['fontdata'];

        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => $format,
            'margin_left' => 8,
            'margin_right' => 8,
            'margin_top' => 8,
            'margin_bottom' => 8,
            'tempDir' => storage_path('app/mpdf'),
            'fontDir' => array_merge($fontDirs, $customFontDirs),
            'fontdata' => $fontData + [
                'lohitdevanagari' => [
                    'R' => 'Lohit-Devanagari.ttf',
                    'useOTL' => 0xFF,
                    'useKashida' => 75,
                ],
            ],
            'default_font' => 'lohitdevanagari',
            'autoScriptToLang' => true,
            'autoLangToFont' => true,
        ]);

        MpdfHtmlWriter::writeInChunks($mpdf, $html);

        return $mpdf->Output($fileName, 'S');
    }

    protected function renderPdfImageBinary(string $pdfBinary, string $format): string
    {
        $renderDir = storage_path('app/board-result-renders');

        if (! is_dir($renderDir)) {
            mkdir($renderDir, 0775, true);
        }

        $basename = (string) Str::uuid();
        $pdfPath = $renderDir.'/'.$basename.'.pdf';
        $outputPrefix = $renderDir.'/'.$basename;
        $outputPath = $outputPrefix.'.'.$format;

        file_put_contents($pdfPath, $pdfBinary);

        $command = [
            '/usr/bin/pdftoppm',
            '-singlefile',
            '-r',
            '220',
            $format === 'png' ? '-png' : '-jpeg',
        ];

        if ($format === 'jpg') {
            $command[] = '-jpegopt';
            $command[] = 'quality=92,optimize=y,progressive=y';
        }

        $command[] = $pdfPath;
        $command[] = $outputPrefix;

        $process = new Process($command);
        $process->run();

        try {
            if (! $process->isSuccessful() || ! is_file($outputPath)) {
                throw new RuntimeException('Unable to render board result image export.');
            }

            $contents = file_get_contents($outputPath);

            if ($contents === false) {
                throw new RuntimeException('Unable to read board result image export.');
            }

            return $contents;
        } finally {
            @unlink($pdfPath);
            @unlink($outputPrefix.'.png');
            @unlink($outputPrefix.'.jpg');
        }
    }

    protected function websiteNav(?string $previewThemeKey = null): array
    {
        return [
            ['label' => 'Home', 'href' => $this->previewAwareUrl(route('tenant.website.home'), $previewThemeKey), 'key' => 'Home'],
            ['label' => 'About Us', 'href' => $this->previewAwareUrl(route('tenant.website.about'), $previewThemeKey), 'key' => 'About Us'],
            ['label' => 'Academics', 'href' => $this->previewAwareUrl(route('tenant.website.academics'), $previewThemeKey), 'key' => 'Academics'],
            ['label' => 'Admissions', 'href' => $this->previewAwareUrl(route('tenant.website.admissions'), $previewThemeKey), 'key' => 'Admissions'],
            ['label' => 'Facilities', 'href' => $this->previewAwareUrl(route('tenant.website.facilities'), $previewThemeKey), 'key' => 'Facilities'],
            ['label' => 'Gallery', 'href' => $this->previewAwareUrl(route('tenant.website.gallery'), $previewThemeKey), 'key' => 'Gallery'],
            ['label' => 'Board Results', 'href' => $this->previewAwareUrl(route('tenant.website.board-results'), $previewThemeKey), 'key' => 'Board Results'],
            ['label' => 'Previous Papers', 'href' => $this->previewAwareUrl(route('tenant.website.previous-year-papers.index'), $previewThemeKey), 'key' => 'Previous Papers'],
            ['label' => 'Blogs', 'href' => $this->previewAwareUrl(route('tenant.website.blogs'), $previewThemeKey), 'key' => 'Blogs'],
            ['label' => 'Contact', 'href' => $this->previewAwareUrl(route('tenant.website.contact'), $previewThemeKey), 'key' => 'Contact'],
        ];
    }

    protected function exportHeaders(array $subjectColumns): array
    {
        return [
            'S.No.',
            'Roll Number',
            'Student Name',
            "Father's Name",
            'Group',
            ...collect($subjectColumns)->pluck('label')->all(),
            'Total Marks',
            'Percentage',
            'Result',
            'Division',
        ];
    }

    protected function exportRow(array $student, array $subjectColumns): array
    {
        return [
            $student['sn'],
            $student['roll_number'],
            $student['student_name'],
            $student['father_name'],
            $student['group_name'],
            ...collect($subjectColumns)->map(fn (array $column) => $student['subjects'][$column['key']] ?? '-')->all(),
            $student['total_marks'],
            $student['percentage'],
            $student['result_status'],
            $student['division'],
        ];
    }

    protected function hasPassed(BoardResult $result): bool
    {
        $status = Str::lower(trim((string) ($result->result_status ?? '')));

        if ($status === '') {
            return filled($result->division);
        }

        return ! Str::contains($status, ['fail', 'compartment', 'supplementary', 'absent']);
    }

    protected function numericValue(mixed $value): ?float
    {
        $normalized = preg_replace('/[^0-9.]+/', '', trim((string) $value));

        if ($normalized === null || $normalized === '' || ! is_numeric($normalized)) {
            return null;
        }

        return round((float) $normalized, 2);
    }

    protected function subjectLabelFromKey(string $key): string
    {
        $normalized = html_entity_decode($key, ENT_QUOTES | ENT_HTML5);
        $normalized = str_replace("\xc2\xa0", ' ', $normalized);
        $normalized = trim($normalized);
        $normalized = preg_replace('/^[^A-Za-z0-9]+/', '', $normalized) ?? $normalized;
        $normalized = str_replace('_', '.', $normalized);
        $normalized = preg_replace('/[^A-Za-z0-9.]+/', '.', $normalized) ?? $normalized;
        $normalized = preg_replace('/\.{2,}/', '.', $normalized) ?? $normalized;
        $normalized = trim($normalized, '.');

        return Str::upper($normalized);
    }

    /**
     * @param  array<string, array<string, string>>  $columns
     */
    protected function canonicalSubjectKey(array $columns, string $key): string
    {
        $normalizedKey = $this->subjectLabelFromKey($key);

        foreach (array_keys($columns) as $existingKey) {
            if (
                $existingKey === $normalizedKey
                || str_starts_with($existingKey, $normalizedKey)
                || str_starts_with($normalizedKey, $existingKey)
            ) {
                return $existingKey;
            }
        }

        return $normalizedKey;
    }

    protected function nullableTrim(mixed $value): ?string
    {
        $trimmed = trim((string) $value);

        return $trimmed === '' ? null : $trimmed;
    }

    protected function canManage(Request $request): bool
    {
        $user = $request->user('tenant');

        if ($user === null) {
            return false;
        }

        return $user->hasRole('admin') || $user->can('tenant.board-results.manage');
    }

    protected function resolvePreviewThemeKey(Request $request): ?string
    {
        $themeKey = trim((string) $request->query('preview_theme', ''));

        if ($themeKey === '') {
            return null;
        }

        $user = $request->user('tenant');

        if ($user === null || ! $user->can('tenant.website-settings.manage')) {
            return null;
        }

        return array_key_exists($themeKey, SchoolThemeCatalog::labels())
            ? $themeKey
            : null;
    }

    protected function previewAwareUrl(string $url, ?string $previewThemeKey): string
    {
        if ($previewThemeKey === null) {
            return $url;
        }

        $separator = str_contains($url, '?') ? '&' : '?';

        return $url.$separator.'preview_theme='.urlencode($previewThemeKey);
    }
}
