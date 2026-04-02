<?php

namespace App\Support;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class RbseLiveResultService
{
    protected const BASE_URL = 'https://rajeduboard.rajasthan.gov.in';

    protected const MAX_SCHOOL_ROWS = 200;

    protected const MAX_DIRECTION_ATTEMPTS = 25;

    /**
     * @return array<string, array<string, int|string|null>>
     */
    protected function endpointMap(): array
    {
        return [
            'SEV' => [
                'path' => 'RESULT2026/SEV/Roll_Output.asp',
                'class_name' => '10th',
                'group_name' => null,
                'range_start' => 1100001,
                'range_end' => 2350000,
            ],
            'SCIENCE' => [
                'path' => 'RESULT2026/SCIENCE/Roll_Output.asp',
                'class_name' => '12th',
                'group_name' => 'Science',
                'range_start' => 2500001,
                'range_end' => 2787093,
            ],
            'COMM' => [
                'path' => 'RESULT2026/COMM/Roll_Output.asp',
                'class_name' => '12th',
                'group_name' => 'Commerce',
                'range_start' => 2800001,
                'range_end' => 2830800,
            ],
            'ARTS' => [
                'path' => 'RESULT2026/ARTS/Roll_Output.asp',
                'class_name' => '12th',
                'group_name' => 'Arts',
                'range_start' => 2900001,
                'range_end' => 3491090,
            ],
        ];
    }

    public function supports(string $board, string|int $year): bool
    {
        $normalizedBoard = Str::lower(trim($board));

        return in_array($normalizedBoard, ['rbse', 'bser', 'rajasthan', 'rajasthan board'], true)
            && (int) preg_replace('/\D+/', '', (string) $year) === 2026;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function fetchSingleResult(string $board, string|int $year, string $className, string $rollNumber): ?array
    {
        if (! $this->supports($board, $year)) {
            return null;
        }

        $endpoint = $this->resolveEndpoint($className, $rollNumber);

        if ($endpoint === null) {
            return null;
        }

        $student = $this->fetchStudentResult($endpoint, $rollNumber);

        if ($student === null) {
            return null;
        }

        return [
            'endpoint' => $endpoint,
            'row' => $student,
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    public function fetchSchoolResults(string $board, string|int $year, string $className, string $rollNumber): ?array
    {
        if (! $this->supports($board, $year)) {
            return null;
        }

        $endpoint = $this->resolveEndpoint($className, $rollNumber);

        if ($endpoint === null) {
            return null;
        }

        $anchor = $this->fetchStudentResult($endpoint, $rollNumber);

        if ($anchor === null) {
            return null;
        }

        $rows = [
            $anchor['roll_number'] => $anchor,
        ];

        foreach ([-1, 1] as $direction) {
            $currentRoll = ((int) $anchor['roll_number']) + $direction;
            $mismatchCount = 0;
            $emptyCount = 0;
            $attempts = 0;

            while ($currentRoll >= $endpoint['range_start'] && $currentRoll <= $endpoint['range_end']) {
                $attempts++;

                if ($attempts > self::MAX_DIRECTION_ATTEMPTS) {
                    break;
                }

                $fetched = $this->fetchStudentResult($endpoint, (string) $currentRoll);

                if ($fetched === null) {
                    $emptyCount++;

                    if ($emptyCount >= 4) {
                        break;
                    }

                    $currentRoll += $direction;

                    continue;
                }

                $emptyCount = 0;

                if (($fetched['school_code'] ?? null) !== ($anchor['school_code'] ?? null)) {
                    $mismatchCount++;

                    if ($mismatchCount >= 1) {
                        break;
                    }

                    $currentRoll += $direction;

                    continue;
                }

                $mismatchCount = 0;
                $rows[$fetched['roll_number']] = $fetched;

                if (count($rows) >= self::MAX_SCHOOL_ROWS) {
                    break;
                }

                $currentRoll += $direction;
            }
        }

        uasort($rows, fn (array $left, array $right) => (int) $left['roll_number'] <=> (int) $right['roll_number']);

        return [
            'endpoint' => $endpoint,
            'rows' => array_values($rows),
        ];
    }

    /**
     * @param  array<int, array{start:string, end:string}>  $ranges
     * @return array<string, mixed>|null
     */
    public function fetchResultsByRollRanges(string $board, string|int $year, string $className, array $ranges): ?array
    {
        if (! $this->supports($board, $year) || $ranges === []) {
            return null;
        }

        $rows = [];
        $resolvedEndpoint = null;

        foreach ($ranges as $range) {
            $start = (int) preg_replace('/\D+/', '', $range['start']);
            $end = (int) preg_replace('/\D+/', '', $range['end']);

            if ($start <= 0 || $end <= 0 || $start > $end) {
                continue;
            }

            $endpoint = $this->resolveEndpoint($className, (string) $start);

            if ($endpoint === null) {
                continue;
            }

            $resolvedEndpoint ??= $endpoint;

            for ($roll = $start; $roll <= $end; $roll++) {
                $fetched = $this->fetchStudentResult($endpoint, (string) $roll);

                if ($fetched === null) {
                    continue;
                }

                $rows[$fetched['roll_number']] = $fetched;
            }
        }

        if ($rows === [] || $resolvedEndpoint === null) {
            return null;
        }

        uasort($rows, fn (array $left, array $right) => (int) $left['roll_number'] <=> (int) $right['roll_number']);

        return [
            'endpoint' => $resolvedEndpoint,
            'rows' => array_values($rows),
        ];
    }

    /**
     * @param  array<string, mixed>  $endpoint
     * @return array<string, mixed>|null
     */
    protected function fetchStudentResult(array $endpoint, string $rollNumber): ?array
    {
        try {
            $response = Http::asForm()
                ->timeout(8)
                ->withHeaders([
                    'User-Agent' => 'Mozilla/5.0 (compatible; SchoolMgmtSystem/1.0; +https://example.test)',
                    'Referer' => self::BASE_URL.'/'.str_replace('Roll_Output.asp', 'Roll_Input.htm', (string) $endpoint['path']),
                    'Accept' => 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                ])
                ->post(self::BASE_URL.'/'.(string) $endpoint['path'], [
                    'roll_no' => $rollNumber,
                ]);
        } catch (ConnectionException $exception) {
            throw new RuntimeException('Unable to connect to the official RBSE result server right now.');
        }

        if (! $response->successful()) {
            throw new RuntimeException('Official RBSE result server returned an unexpected response.');
        }

        $html = $response->body();

        if (! str_contains($html, 'Detailed Mark Sheet') || ! str_contains($html, 'Roll No.')) {
            return null;
        }

        return $this->parseStudentResultHtml($html, $endpoint, $rollNumber);
    }

    /**
     * @param  array<string, mixed>  $endpoint
     * @return array<string, mixed>
     */
    protected function parseStudentResultHtml(string $html, array $endpoint, string $rollNumber): array
    {
        [$roll, $schoolRaw] = $this->extractSchoolBlock($html, $rollNumber);
        preg_match('/\((\d+)\)\s*(.+)/', trim((string) $schoolRaw), $schoolMatches);

        [$subjectMarks, $subjectLabels, $subjectRows] = $this->parseSubjectRowsFromHtml($html);

        $resultText = $this->extractSimpleValue($html, '/Result:\s*&nbsp;\s*([^<]+)/is');

        return [
            'board' => 'RBSE',
            'result_year' => 2026,
            'class_name' => (string) $endpoint['class_name'],
            'school_code' => $schoolMatches[1] ?? null,
            'school_name' => trim($schoolMatches[2] ?? preg_replace('/^\(\d+\)\s*/', '', (string) $schoolRaw) ?? ''),
            'group_name' => $endpoint['group_name'],
            'roll_number' => trim((string) $roll),
            'student_name' => $this->extractSimpleValue($html, '/Examinee Name.*?:\s*&nbsp;([^<]+)/is'),
            'father_name' => $this->extractSimpleValue($html, '/Father\'s Name.*?:\s*&nbsp;([^<]+)/is'),
            'mother_name' => $this->extractSimpleValue($html, '/Mother\'s Name.*?:\s*&nbsp;([^<]+)/is'),
            'subject_marks' => $subjectMarks,
            'total_marks' => $this->extractSimpleValue($html, '/Total marks obtain:\s*&nbsp;\s*([^<]+)/is'),
            'total_marks_numeric' => $this->numericValue($this->extractSimpleValue($html, '/Total marks obtain:\s*&nbsp;\s*([^<]+)/is')),
            'percentage' => $this->extractSimpleValue($html, '/Percentage:\s*&nbsp;\s*([^<]+)/is'),
            'percentage_numeric' => $this->numericValue($this->extractSimpleValue($html, '/Percentage:\s*&nbsp;\s*([^<]+)/is')),
            'result_status' => $resultText,
            'division' => $this->extractDivision($resultText),
            'result_meta' => [
                'source' => 'rbse_live',
                'endpoint' => $endpoint['path'],
                'subject_labels' => $subjectLabels,
                'subject_rows' => $subjectRows,
                'fetched_at' => now()->toIso8601String(),
            ],
        ];
    }

    /**
     * @return array<string, mixed>|null
     */
    protected function resolveEndpoint(string $className, string $rollNumber): ?array
    {
        $numericRoll = (int) preg_replace('/\D+/', '', $rollNumber);
        $normalizedClass = Str::lower(trim($className));

        foreach ($this->endpointMap() as $endpoint) {
            if ($numericRoll < $endpoint['range_start'] || $numericRoll > $endpoint['range_end']) {
                continue;
            }

            if (str_contains($normalizedClass, '10') && $endpoint['class_name'] !== '10th') {
                continue;
            }

            if (str_contains($normalizedClass, '12') && $endpoint['class_name'] !== '12th') {
                continue;
            }

            return $endpoint;
        }

        return null;
    }

    protected function extractSimpleValue(string $html, string $pattern): ?string
    {
        if (! preg_match($pattern, $html, $matches)) {
            return null;
        }

        $value = html_entity_decode(strip_tags((string) ($matches[1] ?? '')), ENT_QUOTES | ENT_HTML5);
        $value = preg_replace('/\s+/', ' ', $value) ?? $value;
        $value = trim(str_replace(':', '', $value));

        return $value === '' ? null : $value;
    }

    /**
     * @return array{0:string,1:?string}
     */
    protected function extractSchoolBlock(string $html, string $fallbackRoll): array
    {
        if (preg_match(
            '/Roll No\.\s*<\/font><\/td>\s*.*?School\s*<\/font><\/td>\s*<\/tr>\s*<tr>\s*<td[^>]*>\s*<font[^>]*>([^<]+)<\/font>\s*<\/td>\s*<td[^>]*>\s*<font[^>]*>(.*?)<\/font>/is',
            $html,
            $matches,
        )) {
            $roll = $this->cleanHtmlText($matches[1] ?? '') ?? $fallbackRoll;
            $school = $this->cleanHtmlText($matches[2] ?? '');

            return [$roll, $school];
        }

        $roll = $this->extractSimpleValue($html, '/Roll No\.<\/font><\/td>.*?<tr>\s*<td[^>]*>\s*<font[^>]*>([^<]+)<\/font>/is') ?? $fallbackRoll;
        $school = $this->extractSimpleValue($html, '/School<\/font><\/td>.*?<tr>.*?<td[^>]*>\s*<font[^>]*>(.*?)<\/font>/is');

        return [$roll, $school];
    }

    protected function cleanHtmlText(string $value): ?string
    {
        $cleaned = html_entity_decode(strip_tags($value), ENT_QUOTES | ENT_HTML5);
        $cleaned = str_replace("\xc2\xa0", ' ', $cleaned);
        $cleaned = preg_replace('/\s+/', ' ', $cleaned) ?? $cleaned;
        $cleaned = trim($cleaned);

        return $cleaned === '' ? null : $cleaned;
    }

    /**
     * @return array{0: array<string, string>, 1: array<string, string>, 2: array<string, array<string, string>>}
     */
    protected function parseSubjectRowsFromHtml(string $html): array
    {
        $subjectMarks = [];
        $subjectLabels = [];
        $subjectRows = [];

        if (! preg_match_all('/<tr\b[^>]*>(.*?)<\/tr>/is', $html, $rowMatches)) {
            return [$subjectMarks, $subjectLabels, $subjectRows];
        }

        foreach ($rowMatches[1] as $rowHtml) {
            if (! preg_match_all('/<td\b[^>]*>(.*?)<\/td>/is', $rowHtml, $cellMatches)) {
                continue;
            }

            $cells = collect($cellMatches[1] ?? [])
                ->map(fn (string $value) => $this->cleanHtmlText($value))
                ->filter(fn (?string $value) => $value !== null)
                ->values()
                ->all();

            if (count($cells) < 2) {
                continue;
            }

            $subjectName = trim((string) array_shift($cells));
            $normalizedSubject = Str::lower($subjectName);

            if (
                $subjectName === ''
                || in_array($normalizedSubject, ['subject', 'roll no.', 'school', 'result', 'examinee name', "father's name", "mother's name"], true)
            ) {
                continue;
            }

            if (count($cells) < 4) {
                continue;
            }

            $normalizedCells = collect($cells)
                ->map(fn (string $value) => Str::lower(trim($value)))
                ->all();

            if ($this->looksLikeSubjectHeaderRow($normalizedSubject, $normalizedCells)) {
                continue;
            }

            $row = $this->normalizeSubjectRow($cells);

            $subjectMarks[$subjectName] = $row['total'] !== '' ? $row['total'] : '-';
            $subjectLabels[$subjectName] = $subjectName;
            $subjectRows[$subjectName] = $row;
        }

        return [$subjectMarks, $subjectLabels, $subjectRows];
    }

    /**
     * @param  array<int, string>  $normalizedCells
     */
    protected function looksLikeSubjectHeaderRow(string $normalizedSubject, array $normalizedCells): bool
    {
        $headerTokens = ['th', 'pr', 'ss', 'ss1', 'ss2', 'th+ss', 'th ss', 'total', 'subject'];
        $subjectIsHeader = in_array($normalizedSubject, $headerTokens, true);
        $headerCellCount = collect($normalizedCells)
            ->filter(fn (string $value) => in_array($value, $headerTokens, true))
            ->count();

        return $subjectIsHeader && $headerCellCount >= 2;
    }

    /**
     * @param  array<int, string>  $cells
     * @return array<string, string>
     */
    protected function normalizeSubjectRow(array $cells): array
    {
        $cells = array_values(array_map(
            fn (string $value) => trim($value) !== '' ? trim($value) : '-',
            $cells,
        ));

        if (count($cells) === 4) {
            return [
                'th1' => $cells[0],
                'th2' => $cells[1],
                'ss1' => '-',
                'ss2' => '-',
                'th_ss' => $cells[2],
                'pr' => '-',
                'total' => $cells[3],
            ];
        }

        if (count($cells) === 5) {
            return [
                'th1' => $cells[0],
                'th2' => $cells[1],
                'ss1' => '-',
                'ss2' => '-',
                'th_ss' => $cells[2],
                'pr' => $cells[3],
                'total' => $cells[4],
            ];
        }

        $cells = array_slice(array_pad($cells, 7, '-'), 0, 7);

        return [
            'th1' => $cells[0] ?? '-',
            'th2' => $cells[1] ?? '-',
            'ss1' => $cells[2] ?? '-',
            'ss2' => $cells[3] ?? '-',
            'th_ss' => $cells[4] ?? '-',
            'pr' => $cells[5] ?? '-',
            'total' => $cells[6] ?? '-',
        ];
    }

    protected function numericValue(?string $value): ?float
    {
        $normalized = preg_replace('/[^0-9.]+/', '', (string) $value);

        if ($normalized === null || $normalized === '' || ! is_numeric($normalized)) {
            return null;
        }

        return round((float) $normalized, 2);
    }

    protected function extractDivision(?string $resultText): ?string
    {
        $value = trim((string) $resultText);

        if ($value === '') {
            return null;
        }

        if (Str::contains(Str::lower($value), 'division')) {
            return $value;
        }

        return null;
    }
}
