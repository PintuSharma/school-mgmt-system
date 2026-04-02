<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use RuntimeException;
use SimpleXMLElement;
use ZipArchive;

class BoardResultSpreadsheetImporter
{
    protected const XLSX_SPREADSHEET_NAMESPACE = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

    protected const XLSX_RELATIONSHIP_NAMESPACE = 'http://schemas.openxmlformats.org/package/2006/relationships';

    /**
     * @return array<int, array<string, string|null|int>>
     */
    public function rows(UploadedFile $file): array
    {
        $extension = strtolower($file->getClientOriginalExtension());

        return match ($extension) {
            'csv', 'txt' => $this->normalizeRows($this->parseCsv($file)),
            'xlsx' => $this->normalizeRows($this->parseXlsx($file)),
            default => throw new RuntimeException('Unsupported file format. Please upload a CSV or XLSX file.'),
        };
    }

    /**
     * @return array<int, array<int, string|null>>
     */
    protected function parseCsv(UploadedFile $file): array
    {
        $handle = fopen($file->getRealPath(), 'rb');

        if ($handle === false) {
            throw new RuntimeException('Unable to read the uploaded CSV file.');
        }

        $rows = [];

        while (($row = fgetcsv($handle)) !== false) {
            $rows[] = array_map(
                static fn ($value) => $value === null ? null : trim((string) $value),
                $row,
            );
        }

        fclose($handle);

        return $rows;
    }

    /**
     * @return array<int, array<int, string|null>>
     */
    protected function parseXlsx(UploadedFile $file): array
    {
        $archive = new ZipArchive;

        if ($archive->open($file->getRealPath()) !== true) {
            throw new RuntimeException('Unable to open the uploaded XLSX file.');
        }

        $sharedStrings = $this->sharedStrings($archive);
        $worksheetPath = $this->firstWorksheetPath($archive);
        $worksheetXml = $archive->getFromName($worksheetPath);

        if ($worksheetXml === false) {
            $archive->close();

            throw new RuntimeException('Unable to read the first worksheet from the uploaded XLSX file.');
        }

        $worksheet = simplexml_load_string($worksheetXml);

        if (! $worksheet instanceof SimpleXMLElement) {
            $archive->close();

            throw new RuntimeException('The uploaded XLSX worksheet could not be parsed.');
        }

        $rows = [];
        $rowItems = $worksheet->xpath('./*[local-name()="sheetData"]/*[local-name()="row"]') ?: [];

        foreach ($rowItems as $row) {
            $parsedRow = [];
            $maxColumnIndex = -1;
            $cells = $row->xpath('./*[local-name()="c"]') ?: [];

            foreach ($cells as $cell) {
                $reference = (string) ($cell['r'] ?? '');
                $columnIndex = $this->columnIndexFromReference($reference);

                if ($columnIndex < 0) {
                    continue;
                }

                $parsedRow[$columnIndex] = $this->cellValue($cell, $sharedStrings);
                $maxColumnIndex = max($maxColumnIndex, $columnIndex);
            }

            if ($parsedRow === []) {
                continue;
            }

            ksort($parsedRow);
            $normalizedRow = [];

            for ($index = 0; $index <= $maxColumnIndex; $index++) {
                $normalizedRow[$index] = $parsedRow[$index] ?? null;
            }

            $rows[] = $normalizedRow;
        }

        $archive->close();

        return $rows;
    }

    /**
     * @return array<int, string>
     */
    protected function sharedStrings(ZipArchive $archive): array
    {
        $sharedStringsXml = $archive->getFromName('xl/sharedStrings.xml');

        if ($sharedStringsXml === false) {
            return [];
        }

        $sharedStrings = simplexml_load_string($sharedStringsXml);

        if (! $sharedStrings instanceof SimpleXMLElement) {
            return [];
        }

        $values = [];
        $sharedStringItems = $sharedStrings->xpath('./*[local-name()="si"]') ?: [];

        foreach ($sharedStringItems as $index => $item) {
            $text = '';
            $textNodes = $item->xpath('./*[local-name()="t"]') ?: [];

            if ($textNodes !== []) {
                $text = (string) $textNodes[0];
            } else {
                $runs = $item->xpath('./*[local-name()="r"]') ?: [];

                foreach ($runs as $run) {
                    $runTextNodes = $run->xpath('./*[local-name()="t"]') ?: [];
                    $text .= (string) ($runTextNodes[0] ?? '');
                }
            }

            $values[(int) $index] = trim($text);
        }

        return $values;
    }

    protected function firstWorksheetPath(ZipArchive $archive): string
    {
        $workbookXml = $archive->getFromName('xl/workbook.xml');
        $relationshipsXml = $archive->getFromName('xl/_rels/workbook.xml.rels');

        if ($workbookXml === false || $relationshipsXml === false) {
            return 'xl/worksheets/sheet1.xml';
        }

        $workbook = simplexml_load_string($workbookXml);
        $relationships = simplexml_load_string($relationshipsXml);

        if (! $workbook instanceof SimpleXMLElement || ! $relationships instanceof SimpleXMLElement) {
            return 'xl/worksheets/sheet1.xml';
        }

        $workbookNamespaces = $workbook->getNamespaces(true);
        $relationshipNamespace = $workbookNamespaces['r'] ?? null;

        if ($relationshipNamespace) {
            $workbook->registerXPathNamespace('r', $relationshipNamespace);
        }

        $sheetId = null;
        $sheetItems = $workbook->xpath('./*[local-name()="sheets"]/*[local-name()="sheet"]') ?: [];

        foreach ($sheetItems as $sheet) {
            $attributes = $relationshipNamespace ? $sheet->attributes($relationshipNamespace, true) : $sheet->attributes();
            $sheetId = (string) ($attributes['id'] ?? '');

            if ($sheetId !== '') {
                break;
            }
        }

        if ($sheetId === null || $sheetId === '') {
            return 'xl/worksheets/sheet1.xml';
        }

        $relationshipItems = $relationships->children(self::XLSX_RELATIONSHIP_NAMESPACE)->Relationship ?? [];

        foreach ($relationshipItems as $relationship) {
            if ((string) ($relationship['Id'] ?? '') !== $sheetId) {
                continue;
            }

            $target = ltrim((string) ($relationship['Target'] ?? ''), '/');

            if ($target === '') {
                break;
            }

            return str_starts_with($target, 'xl/') ? $target : 'xl/'.$target;
        }

        return 'xl/worksheets/sheet1.xml';
    }

    /**
     * @param  array<int, string>  $sharedStrings
     */
    protected function cellValue(SimpleXMLElement $cell, array $sharedStrings): ?string
    {
        $type = (string) ($cell['t'] ?? '');
        $valueNodes = $cell->xpath('./*[local-name()="v"]') ?: [];

        if ($type === 'inlineStr') {
            $inlineNodes = $cell->xpath('./*[local-name()="is"]/*[local-name()="t"]') ?: [];

            return $this->cleanValue((string) ($inlineNodes[0] ?? ''));
        }

        if ($type === 's') {
            $sharedIndex = (int) ((string) ($valueNodes[0] ?? 0));

            return $this->cleanValue($sharedStrings[$sharedIndex] ?? '');
        }

        if ($type === 'b') {
            return ((string) ($valueNodes[0] ?? '0')) === '1' ? '1' : '0';
        }

        return $this->cleanValue((string) ($valueNodes[0] ?? ''));
    }

    protected function columnIndexFromReference(string $reference): int
    {
        if (! preg_match('/([A-Z]+)/i', $reference, $matches)) {
            return -1;
        }

        $columnLetters = strtoupper($matches[1]);
        $index = 0;

        foreach (str_split($columnLetters) as $letter) {
            $index = ($index * 26) + (ord($letter) - 64);
        }

        return $index - 1;
    }

    /**
     * @param  array<int, array<int, string|null>>  $rows
     * @return array<int, array<string, string|null|int>>
     */
    protected function normalizeRows(array $rows): array
    {
        if ($rows === []) {
            return [];
        }

        $headerRow = array_shift($rows) ?? [];
        $headers = array_map(fn ($header) => $this->normalizeHeader($header), $headerRow);
        $normalizedRows = [];

        foreach ($rows as $index => $row) {
            $payload = ['__row' => $index + 2];
            $hasData = false;

            foreach ($headers as $columnIndex => $header) {
                if ($header === '') {
                    continue;
                }

                $value = $this->cleanValue($row[$columnIndex] ?? null);
                $payload[$header] = $value;
                $hasData = $hasData || $value !== null;
            }

            if ($hasData) {
                $normalizedRows[] = $payload;
            }
        }

        return $normalizedRows;
    }

    protected function normalizeHeader(?string $header): string
    {
        $normalized = strtolower((string) $header);
        $normalized = preg_replace('/[^a-z0-9]+/', '_', $normalized) ?? '';
        $normalized = trim($normalized, '_');

        return match ($normalized) {
            'year', 'result_year', 'session_year', 'exam_year' => 'result_year',
            'class', 'class_label', 'exam_class' => 'class_name',
            'schoolcode', 'school_code', 'school_id', 'udise', 'udise_code' => 'school_code',
            'school', 'school_name', 'schoolname', 'institution_name' => 'school_name',
            'group', 'stream', 'faculty', 'group_name' => 'group_name',
            'rollno', 'roll_no', 'rollnumber', 'roll_number', 'board_roll_number', 'exam_roll_number' => 'roll_number',
            'name', 'student_name', 'student', 'studentname' => 'student_name',
            'fathername', 'father_name', 'fathers_name' => 'father_name',
            'mothername', 'mother_name', 'mothers_name' => 'mother_name',
            'total', 'total_marks', 'marks_total', 'grand_total' => 'total_marks',
            'percentage', 'percent', 'per' => 'percentage',
            'result', 'status', 'result_status' => 'result_status',
            'division', 'grade', 'division_grade' => 'division',
            default => $normalized,
        };
    }

    protected function cleanValue(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $cleaned = trim($value);

        return $cleaned === '' ? null : $cleaned;
    }
}
