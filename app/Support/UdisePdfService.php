<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Mpdf\Config\FontVariables;
use Mpdf\Mpdf;
use RuntimeException;
use Symfony\Component\Process\Process;

class UdisePdfService
{
    /**
     * @param  array<int, array<string, mixed>>  $students
     */
    public function generatePdf(array $students, array $filters, string $title, string $subtitle): string
    {
        $mpdf = new Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4-L',
            'margin_top' => 10,
            'margin_right' => 10,
            'margin_bottom' => 10,
            'margin_left' => 10,
            'tempDir' => storage_path('app/mpdf'),
            'fontdata' => (new FontVariables())->getDefaults()['fontdata'] + [
                'dejavusans' => [
                    'R' => 'DejaVuSans.ttf',
                    'B' => 'DejaVuSans-Bold.ttf',
                ],
            ],
            'default_font' => 'dejavusans',
        ]);

        $mpdf->SetTitle($title);
        $mpdf->SetAuthor(config('app.name'));

        MpdfHtmlWriter::writeInChunks($mpdf, $this->buildHtml($students, $filters, $title, $subtitle));

        return $mpdf->Output('udise-students.pdf', 'S');
    }

    /**
     * @param  array<int, array<string, mixed>>  $students
     * @return array<string, mixed>
     */
    public function importFromPdf(UploadedFile $file, array $students): array
    {
        $path = $file->getRealPath() ?: $file->path();
        $pdfText = $this->extractTextFromPdf($path);
        $parsedFromPdfText = $this->parseExtractedText($pdfText, $students);

        if (($parsedFromPdfText['matched_count'] ?? 0) > 0) {
            return [
                ...$parsedFromPdfText,
                'ocr_used' => false,
            ];
        }

        $ocrText = $this->extractTextWithOcr($path);

        if (trim($ocrText) === '') {
            return [
                ...$parsedFromPdfText,
                'ocr_used' => true,
                'warnings' => [
                    ...($parsedFromPdfText['warnings'] ?? []),
                    'OCR could not read any handwriting or scanned text from the uploaded PDF.',
                ],
            ];
        }

        $parsedFromOcr = $this->parseExtractedText($ocrText, $students, true);

        return [
            ...$parsedFromOcr,
            'ocr_used' => true,
            'warnings' => [
                ...($parsedFromOcr['warnings'] ?? []),
                'Imported using OCR from scanned/handwritten PDF.',
            ],
        ];
    }

    /**
     * @param  array<int, array<string, mixed>>  $students
     * @return array<string, mixed>
     */
    public function parseExtractedText(string $text, array $students, bool $allowPartial = false): array
    {
        $structuredMatches = $this->parseStructuredRows($text, $students, $allowPartial);
        $heuristicMatches = $this->parseHeuristicRows($text, $students, array_keys($structuredMatches), $allowPartial);
        $matches = collect($structuredMatches + $heuristicMatches)
            ->sortKeys()
            ->values()
            ->all();

        $matchedIds = array_map(
            static fn (array $row): int => (int) $row['student_id'],
            $matches,
        );

        $unmatchedStudents = collect($students)
            ->reject(fn (array $student): bool => in_array((int) $student['id'], $matchedIds, true))
            ->map(fn (array $student): array => [
                'student_id' => (int) $student['id'],
                'student_name' => (string) ($student['name'] ?? ''),
                'admission_number' => (string) ($student['admission_number'] ?? ''),
            ])
            ->values()
            ->all();

        $warnings = [];

        if ($text === '') {
            $warnings[] = 'No readable text was extracted from the uploaded PDF.';
        } elseif ($matches === []) {
            $warnings[] = 'The PDF text was read, but no student values could be matched.';
        }

        if ($unmatchedStudents !== []) {
            $warnings[] = count($unmatchedStudents).' student record(s) could not be matched from the uploaded PDF.';
        }

        return [
            'matches' => $matches,
            'matched_count' => count($matches),
            'unmatched_students' => $unmatchedStudents,
            'warnings' => $warnings,
            'extracted_text_preview' => Str::limit(trim(preg_replace('/\s+/', ' ', $text) ?? ''), 1000),
        ];
    }

    protected function buildHtml(array $students, array $filters, string $title, string $subtitle): string
    {
        $summary = collect([
            ! empty($filters['class_name']) ? 'Class: '.e((string) $filters['class_name']) : null,
            ! empty($filters['section']) ? 'Section: '.e((string) $filters['section']) : null,
            'Generated: '.e(now()->format('d M Y h:i A')),
        ])->filter()->implode(' | ');

        $rowsHtmlParts = [];

        foreach (array_values($students) as $index => $student) {
            $progressionStatus = $this->renderProgressionStatusTicks(
                $this->nullableInt($student['udise_progression_status'] ?? null),
            );
            $schoolingStatus = $this->renderSchoolingStatusTicks(
                $this->nullableInt($student['udise_schooling_status'] ?? null),
            );

            $rowsHtmlParts[] = sprintf(
                '<tr>
                    <td>%d</td>
                    <td>%s</td>
                    <td>%s</td>
                    <td>%s</td>
                    <td>%s</td>
                    <td>%s</td>
                    <td class="numeric-cell">%s</td>
                    <td class="numeric-cell">%s</td>
                    <td class="status-cell">%s</td>
                    <td class="status-cell">%s</td>
                </tr>',
                $index + 1,
                e((string) ($student['admission_number'] ?? '')),
                e((string) ($student['name'] ?? '')),
                e((string) ($student['father_name'] ?? '')),
                e((string) ($student['mother_name'] ?? '')),
                e((string) ($student['date_of_birth'] ?? '')),
                e((string) ($student['udise_marks_percentage'] ?? '')),
                e((string) ($student['udise_days_attended'] ?? '')),
                $progressionStatus,
                $schoolingStatus,
            );
        }

        $rowsHtml = implode('', $rowsHtmlParts);

        $machineRowParts = [];

        foreach ($students as $student) {
            $machineRowParts[] = implode('|', [
                'UDISE_ROW',
                (string) ($student['id'] ?? ''),
                $this->escapeMachineValue($student['admission_number'] ?? null),
                $this->escapeMachineValue($student['name'] ?? null),
                $this->escapeMachineValue($student['father_name'] ?? null),
                $this->escapeMachineValue($student['mother_name'] ?? null),
                $this->escapeMachineValue($student['date_of_birth'] ?? null),
                (string) ($student['udise_progression_status'] ?? ''),
                (string) ($student['udise_marks_percentage'] ?? ''),
                (string) ($student['udise_days_attended'] ?? ''),
                (string) ($student['udise_schooling_status'] ?? ''),
            ]);
        }

        $machineRows = implode("\n", $machineRowParts);

        return <<<HTML
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: dejavusans, sans-serif; color: #0f172a; font-size: 10px; }
        h1 { font-size: 20px; margin: 0 0 4px; }
        p { margin: 0; }
        .subtitle { color: #475569; margin-bottom: 8px; }
        .summary { margin-bottom: 12px; font-size: 9px; color: #334155; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 14px; table-layout: fixed; }
        th, td { border: 1px solid #cbd5e1; padding: 5px; vertical-align: top; }
        th { background: #e2e8f0; text-align: left; font-size: 8px; }
        .note { font-size: 9px; color: #475569; margin-bottom: 8px; }
        pre { white-space: pre-wrap; word-break: break-word; font-size: 8px; border: 1px solid #cbd5e1; background: #f8fafc; padding: 8px; }
        .id-col { width: 3%; }
        .adm-col { width: 8%; }
        .student-col { width: 14%; }
        .parent-col { width: 12%; }
        .dob-col { width: 8%; }
        .numeric-col { width: 8%; }
        .status-col { width: 13.5%; }
        .numeric-cell { font-size: 11px; font-weight: bold; text-align: center; vertical-align: middle; }
        .tick-group { font-size: 7px; line-height: 1.2; }
        .tick-row { margin-bottom: 2px; }
        .tick-box { display: inline-block; width: 11px; height: 11px; line-height: 11px; text-align: center; font-weight: bold; border: 1px solid #64748b; margin-right: 4px; }
        .tick-label { color: #0f172a; }
        .status-cell { vertical-align: middle; }
    </style>
</head>
<body>
    <h1>{$title}</h1>
    <p class="subtitle">{$subtitle}</p>
    <p class="summary">{$summary}</p>
    <p class="note">This PDF includes both the visible student grid and a machine-readable import block. Uploading a text-based PDF exported from this page will import most reliably.</p>

    <table>
        <thead>
            <tr>
                <th class="id-col">#</th>
                <th class="adm-col">Adm. No.</th>
                <th class="student-col">Student</th>
                <th class="parent-col">Father</th>
                <th class="parent-col">Mother</th>
                <th class="dob-col">DOB</th>
                <th class="numeric-col">Marks %</th>
                <th class="numeric-col">Attend.</th>
                <th class="status-col">Progression Status</th>
                <th class="status-col">Schooling Status (2026-27)</th>
            </tr>
        </thead>
        <tbody>
            {$rowsHtml}
        </tbody>
    </table>

    <h2 style="font-size: 14px; margin: 0 0 6px;">Machine-Readable Import Block</h2>
    <p class="note">Keep this block intact if you want dependable re-import. Each line uses: marker | student id | admission | name | father | mother | dob | progression | marks | attendance | schooling.</p>
    <pre>{$machineRows}</pre>
</body>
</html>
HTML;
    }

    protected function renderProgressionStatusTicks(?int $selected): string
    {
        return $this->renderTickGroup([
            1 => 'Promoted(by Examination)',
            3 => 'Not Promoted/Repeater',
            4 => 'Promoted Without Examination',
        ], $selected);
    }

    protected function renderSchoolingStatusTicks(?int $selected): string
    {
        return $this->renderTickGroup([
            1 => 'Studying in Same School',
            2 => 'Left School with TC/without TC',
        ], $selected);
    }

    /**
     * @param  array<int, string>  $options
     */
    protected function renderTickGroup(array $options, ?int $selected): string
    {
        $rows = [];

        foreach ($options as $value => $label) {
            $rows[] = sprintf(
                '<div class="tick-row"><span class="tick-box">%s</span><span class="tick-label">%s</span></div>',
                $selected === $value ? '&#10003;' : '&nbsp;',
                e($label),
            );
        }

        return '<div class="tick-group">'.implode('', $rows).'</div>';
    }

    protected function escapeMachineValue(mixed $value): string
    {
        $text = trim((string) $value);

        return str_replace('|', '/', $text);
    }

    protected function extractTextFromPdf(string $path): string
    {
        $process = new Process([
            '/usr/bin/pdftotext',
            '-layout',
            '-enc',
            'UTF-8',
            $path,
            '-',
        ]);
        $process->setTimeout(60);
        $process->run();

        if (! $process->isSuccessful()) {
            $output = trim($process->getErrorOutput()."\n".$process->getOutput());

            throw new RuntimeException($output !== '' ? $output : 'Unable to read the uploaded PDF.');
        }

        return trim($process->getOutput());
    }

    protected function extractTextWithOcr(string $path): string
    {
        $tempDir = storage_path('app/tmp/udise-ocr-'.Str::uuid()->toString());

        if (! mkdir($tempDir, 0775, true) && ! is_dir($tempDir)) {
            throw new RuntimeException('Unable to prepare OCR workspace.');
        }

        try {
            $imagePrefix = $tempDir.'/page';
            $renderProcess = new Process([
                '/usr/bin/pdftoppm',
                '-png',
                '-r',
                '300',
                $path,
                $imagePrefix,
            ]);
            $renderProcess->setTimeout(120);
            $renderProcess->run();

            if (! $renderProcess->isSuccessful()) {
                $output = trim($renderProcess->getErrorOutput()."\n".$renderProcess->getOutput());

                throw new RuntimeException($output !== '' ? $output : 'Unable to convert PDF pages for OCR.');
            }

            $pageImages = glob($imagePrefix.'-*.png') ?: [];
            sort($pageImages);

            $ocrSegments = [];

            foreach ($pageImages as $imagePath) {
                $ocrSegments[] = $this->runTesseract($imagePath, 6);

                $tableCropPath = $this->cropImageByRatio($imagePath, $tempDir, 'table', 0.08, 0.27, 0.90, 0.66);

                if ($tableCropPath !== null) {
                    $ocrSegments[] = $this->runTesseract($tableCropPath, 6, [
                        'preserve_interword_spaces' => '1',
                    ]);
                }

                $machineBlockPath = $this->cropImageByRatio($imagePath, $tempDir, 'machine', 0.08, 0.72, 0.90, 0.93);

                if ($machineBlockPath !== null) {
                    $ocrSegments[] = $this->runTesseract($machineBlockPath, 6, [
                        'preserve_interword_spaces' => '1',
                    ]);
                }
            }

            $ocrText = collect($ocrSegments)
                ->map(fn (string $segment): string => trim($segment))
                ->filter()
                ->implode("\n");

            return trim($ocrText);
        } finally {
            $this->deleteDirectory($tempDir);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $students
     * @return array<int, array<string, int|string>>
     */
    protected function parseStructuredRows(string $text, array $students, bool $allowPartial = false): array
    {
        $studentsById = collect($students)->keyBy(fn (array $student): int => (int) $student['id']);
        $matches = [];

        foreach (preg_split('/\R+/', $text) ?: [] as $line) {
            if (! str_starts_with(trim($line), 'UDISE_ROW|')) {
                continue;
            }

            $parts = array_map('trim', explode('|', trim($line)));

            if (count($parts) < 11) {
                continue;
            }

            $studentId = (int) ($parts[1] ?? 0);

            if (! $studentsById->has($studentId)) {
                continue;
            }

            $payload = $this->normalizeMatchedValues([
                'student_id' => $studentId,
                'student_name' => (string) Arr::get($studentsById[$studentId], 'name', ''),
                'udise_progression_status' => $parts[7] ?? null,
                'udise_marks_percentage' => $parts[8] ?? null,
                'udise_days_attended' => $parts[9] ?? null,
                'udise_schooling_status' => $parts[10] ?? null,
                'match_source' => 'structured',
            ], $allowPartial);

            if ($payload !== null) {
                $matches[$studentId] = $payload;
            }
        }

        return $matches;
    }

    /**
     * @param  array<int, array<string, mixed>>  $students
     * @param  array<int, int>  $skipStudentIds
     * @return array<int, array<string, int|string>>
     */
    protected function parseHeuristicRows(string $text, array $students, array $skipStudentIds = [], bool $allowPartial = false): array
    {
        $lines = preg_split('/\R+/', $this->stripMachineReadableBlock($text)) ?: [];
        $normalizedLines = array_map(fn (string $line): string => $this->normalizeText($line), $lines);
        $matches = [];

        foreach ($students as $student) {
            $studentId = (int) ($student['id'] ?? 0);

            if (in_array($studentId, $skipStudentIds, true)) {
                continue;
            }

            $lineIndex = $this->findStudentLineIndex($student, $normalizedLines);

            if ($lineIndex === null) {
                continue;
            }

            $window = implode("\n", array_slice($lines, max(0, $lineIndex - 1), 4));
            $matchedValues = $this->extractValuesFromWindow($window);

            if ($matchedValues === null) {
                continue;
            }

            $payload = $this->normalizeMatchedValues([
                'student_id' => $studentId,
                'student_name' => (string) ($student['name'] ?? ''),
                ...$matchedValues,
                'match_source' => 'heuristic',
            ], $allowPartial);

            if ($payload !== null) {
                $matches[$studentId] = $payload;
            }
        }

        return $matches;
    }

    /**
     * @param  array<string, mixed>  $student
     * @param  array<int, string>  $normalizedLines
     */
    protected function findStudentLineIndex(array $student, array $normalizedLines): ?int
    {
        $admission = $this->normalizeText((string) ($student['admission_number'] ?? ''));
        $name = $this->normalizeText((string) ($student['name'] ?? ''));
        $father = $this->normalizeText((string) ($student['father_name'] ?? ''));

        foreach ($normalizedLines as $index => $line) {
            if ($line === '') {
                continue;
            }

            $hasAdmission = $admission !== '' && str_contains($line, $admission);
            $hasName = $name !== '' && str_contains($line, $name);
            $hasFather = $father !== '' && str_contains($line, $father);

            if ($hasAdmission || ($hasName && $hasFather) || $hasName) {
                return $index;
            }
        }

        return null;
    }

    /**
     * @return array<string, int|null>|null
     */
    protected function extractValuesFromWindow(string $window): ?array
    {
        $compactWindow = preg_replace('/\s+/', ' ', $window) ?? $window;

        if (preg_match('/([134])\s+([0-9]{1,3})\s+([0-9]{1,3})\s+([12])(?:\D|$)/', $compactWindow, $matches) === 1) {
            return [
                'udise_progression_status' => (int) $matches[1],
                'udise_marks_percentage' => (int) $matches[2],
                'udise_days_attended' => (int) $matches[3],
                'udise_schooling_status' => (int) $matches[4],
            ];
        }

        $progression = $this->extractFirstMatch('/PROGRESSION(?: STATUS)?\D*([134])/', $compactWindow);
        $marks = $this->extractFirstMatch('/(?:MARKS?|PERCENTAGE)\D*([0-9]{1,3})/', $compactWindow);
        $attendance = $this->extractFirstMatch('/(?:ATTENDANCE|DAYS(?: SCHOOL)? ATTENDED)\D*([0-9]{1,3})/', $compactWindow);
        $schooling = $this->extractFirstMatch('/SCHOOLING(?: STATUS)?\D*([12])/', $compactWindow);

        if ($marks === null || $attendance === null) {
            [$fallbackMarks, $fallbackAttendance] = $this->extractNumericPairFromWindow($compactWindow);

            $marks ??= $fallbackMarks;
            $attendance ??= $fallbackAttendance;
        }

        $progression ??= $this->inferProgressionStatusFromText($compactWindow);
        $schooling ??= $this->inferSchoolingStatusFromText($compactWindow);

        if ($progression === null && $marks === null && $attendance === null && $schooling === null) {
            return null;
        }

        return [
            'udise_progression_status' => $progression,
            'udise_marks_percentage' => $marks,
            'udise_days_attended' => $attendance,
            'udise_schooling_status' => $schooling,
        ];
    }

    protected function extractFirstMatch(string $pattern, string $subject): ?int
    {
        if (preg_match($pattern, strtoupper($subject), $matches) !== 1) {
            return null;
        }

        return isset($matches[1]) ? (int) $matches[1] : null;
    }

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, int|string>|null
     */
    protected function normalizeMatchedValues(array $payload, bool $allowPartial = false): ?array
    {
        $progression = $this->nullableInt($payload['udise_progression_status'] ?? null);
        $marks = $this->nullableInt($payload['udise_marks_percentage'] ?? null);
        $attendance = $this->nullableInt($payload['udise_days_attended'] ?? null);
        $schooling = $this->nullableInt($payload['udise_schooling_status'] ?? null);

        $progression = in_array($progression, [1, 3, 4], true) ? $progression : null;
        $marks = $marks !== null && $marks >= 0 && $marks <= 100 ? $marks : null;
        $attendance = $attendance !== null && $attendance >= 1 && $attendance <= 250 ? $attendance : null;
        $schooling = in_array($schooling, [1, 2], true) ? $schooling : null;

        if (! $allowPartial) {
            if ($progression === null || $marks === null || $attendance === null || $schooling === null) {
                return null;
            }
        } elseif ($progression === null && $marks === null && $attendance === null && $schooling === null) {
            return null;
        }

        return [
            'student_id' => (int) ($payload['student_id'] ?? 0),
            'student_name' => trim((string) ($payload['student_name'] ?? '')),
            'udise_progression_status' => $progression,
            'udise_marks_percentage' => $marks,
            'udise_days_attended' => $attendance,
            'udise_schooling_status' => $schooling,
            'match_source' => (string) ($payload['match_source'] ?? 'unknown'),
        ];
    }

    protected function nullableInt(mixed $value): ?int
    {
        if ($value === null || $value === '') {
            return null;
        }

        return (int) $value;
    }

    protected function normalizeText(string $value): string
    {
        $value = strtoupper($value);
        $value = preg_replace('/[^A-Z0-9]+/', ' ', $value) ?? $value;

        return trim(preg_replace('/\s+/', ' ', $value) ?? $value);
    }

    protected function stripMachineReadableBlock(string $text): string
    {
        $parts = preg_split('/MACHINE-READABLE IMPORT BLOCK/i', $text, 2);

        return $parts[0] ?? $text;
    }

    /**
     * @return array{0: int|null, 1: int|null}
     */
    protected function extractNumericPairFromWindow(string $window): array
    {
        $segments = preg_split('/\d{2}\/\d{2}\/\d{4}/', $window);
        $tail = trim((string) end($segments));

        if ($tail === '') {
            return [null, null];
        }

        $tokens = preg_split('/\s+/', strtoupper($tail)) ?: [];
        $numbers = [];

        foreach ($tokens as $token) {
            $candidate = $this->normalizeDigitLikeToken($token);

            if ($candidate === null) {
                continue;
            }

            $value = (int) $candidate;

            if ($value >= 0 && $value <= 250) {
                $numbers[] = $value;
            }
        }

        if ($numbers === []) {
            return [null, null];
        }

        $marks = null;
        $attendance = null;

        foreach ($numbers as $value) {
            if ($marks === null && $value <= 100) {
                $marks = $value;
                continue;
            }

            if ($attendance === null) {
                $attendance = $value;
                break;
            }
        }

        return [$marks, $attendance];
    }

    protected function normalizeDigitLikeToken(string $token): ?string
    {
        $token = trim($token);

        if ($token === '') {
            return null;
        }

        $candidate = strtr($token, [
            'O' => '0',
            'Q' => '0',
            'D' => '0',
            'I' => '1',
            'L' => '1',
            '|' => '1',
            'Z' => '2',
            'S' => '5',
            '$' => '5',
            'B' => '8',
            'G' => '6',
            'Y' => '9',
        ]);
        $candidate = preg_replace('/[^0-9]/', '', $candidate) ?? '';

        if ($candidate === '' || strlen($candidate) > 3) {
            return null;
        }

        return $candidate;
    }

    protected function inferProgressionStatusFromText(string $window): ?int
    {
        $text = strtoupper($window);

        if (str_contains($text, 'WITHOUT EXAM')) {
            return 4;
        }

        if (str_contains($text, 'REPEATER') || str_contains($text, 'NOT PROMOTED')) {
            return 3;
        }

        if (str_contains($text, 'EXAMINATION')) {
            return 1;
        }

        return null;
    }

    protected function inferSchoolingStatusFromText(string $window): ?int
    {
        $text = strtoupper($window);

        if (str_contains($text, 'LEFT SCHOOL') || str_contains($text, 'WITHOUT TC') || str_contains($text, 'WITH TC')) {
            return 2;
        }

        if (str_contains($text, 'STUDYING IN SAME SCHOOL')) {
            return 1;
        }

        return null;
    }

    /**
     * Crop an OCR-friendly image area using relative page coordinates.
     */
    protected function cropImageByRatio(
        string $sourcePath,
        string $tempDir,
        string $label,
        float $leftRatio,
        float $topRatio,
        float $rightRatio,
        float $bottomRatio,
    ): ?string {
        $image = @imagecreatefrompng($sourcePath);

        if ($image === false) {
            return null;
        }

        try {
            $width = imagesx($image);
            $height = imagesy($image);

            $crop = imagecrop($image, [
                'x' => max(0, (int) floor($width * $leftRatio)),
                'y' => max(0, (int) floor($height * $topRatio)),
                'width' => max(1, (int) floor($width * ($rightRatio - $leftRatio))),
                'height' => max(1, (int) floor($height * ($bottomRatio - $topRatio))),
            ]);

            if ($crop === false) {
                return null;
            }

            $targetPath = $tempDir.'/'.$label.'-'.basename($sourcePath);
            imagepng($crop, $targetPath);
            imagedestroy($crop);

            return $targetPath;
        } finally {
            imagedestroy($image);
        }
    }

    /**
     * @param  array<string, string>  $config
     */
    protected function runTesseract(string $imagePath, int $pageSegMode = 6, array $config = []): string
    {
        $command = [
            '/usr/bin/tesseract',
            $imagePath,
            'stdout',
            '-l',
            'eng',
            '--psm',
            (string) $pageSegMode,
        ];

        foreach ($config as $key => $value) {
            $command[] = '-c';
            $command[] = $key.'='.$value;
        }

        $process = new Process($command);
        $process->setTimeout(120);
        $process->run();

        if (! $process->isSuccessful()) {
            return '';
        }

        return trim($process->getOutput());
    }

    protected function deleteDirectory(string $path): void
    {
        if (! is_dir($path)) {
            return;
        }

        $items = scandir($path);

        if ($items === false) {
            return;
        }

        foreach ($items as $item) {
            if ($item === '.' || $item === '..') {
                continue;
            }

            $itemPath = $path.DIRECTORY_SEPARATOR.$item;

            if (is_dir($itemPath)) {
                $this->deleteDirectory($itemPath);

                continue;
            }

            @unlink($itemPath);
        }

        @rmdir($path);
    }
}
