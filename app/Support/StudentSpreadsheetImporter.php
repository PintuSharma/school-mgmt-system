<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use RuntimeException;
use SimpleXMLElement;
use ZipArchive;

class StudentSpreadsheetImporter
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
        $archive = new ZipArchive();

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
            'srno', 's_r_no', 'student_srno', 'serial_no', 'serialno' => 'srno',
            'doa', 'date_of_admission', 'admission_date' => 'doa',
            'late_status', 'latestatus' => 'late_status',
            'fathername', 'father_name' => 'father_name',
            'mothername', 'mother_name' => 'mother_name',
            'contact_number', 'contact_no', 'mobile', 'mobile_no' => 'contact_number',
            'student_nic_code', 'nic_code', 'student_nic' => 'student_nic_code',
            'apaar_id', 'apa_ar_id', 'apaar' => 'apaar_id',
            'mobile_no_student_father_mother_guardian',
            'mobile_no_student_father_mother_guardian_mobile',
            'mobile_no_student',
            'student_mobile_no',
            'student_phone',
            'phone' => 'phone',
            'dob', 'date_of_birth', 'birth_date' => 'dob',
            'classrollno', 'class_roll_no', 'roll_no', 'rollno' => 'class_roll_no',
            'kamrollnumb', 'exam_roll_no', 'examrollno', 'board_roll_no', 'boardrollno' => 'exam_roll_number',
            'total_working', 'total_working_days', 'totalworkingdays' => 'total_working_days',
            'total_atten', 'total_attendance', 'totalattendance' => 'total_attendance',
            'previous_year_m', 'previous_school_name', 'previous_school', 'name_of_school' => 'previous_school_name',
            'school_udise_code', 'udise_code', 'udise_cod' => 'school_udise_code',
            'aadhar_no_of_student', 'aadhaar_no_of_student', 'aadhar_no', 'aadhaar_no' => 'student_aadhaar_no',
            'permanent_add', 'permanent_address' => 'permanent_address',
            'annual_parent_in', 'annual_parent_income', 'parent_income' => 'annual_parent_income',
            'cwsn_status' => 'cwsn_status',
            'bpl_status' => 'bpl_status',
            'minority_status' => 'minority_status',
            'section_name' => 'section',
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
