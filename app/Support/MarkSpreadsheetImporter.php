<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use RuntimeException;
use SimpleXMLElement;
use ZipArchive;

class MarkSpreadsheetImporter
{
    protected const XLSX_SPREADSHEET_NAMESPACE = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

    protected const XLSX_RELATIONSHIP_NAMESPACE = 'http://schemas.openxmlformats.org/package/2006/relationships';

    /**
     * @return array<int, array<string, string|null>>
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

    protected function columnIndexFromReference(string $reference): int
    {
        if ($reference === '') {
            return -1;
        }

        preg_match('/^[A-Z]+/i', $reference, $matches);
        $letters = strtoupper((string) ($matches[0] ?? ''));

        if ($letters === '') {
            return -1;
        }

        $index = 0;

        foreach (str_split($letters) as $letter) {
            $index = ($index * 26) + (ord($letter) - 64);
        }

        return $index - 1;
    }

    protected function cellValue(SimpleXMLElement $cell, array $sharedStrings): ?string
    {
        $type = (string) ($cell['t'] ?? '');
        $valueNode = $cell->xpath('./*[local-name()="v"]')[0] ?? null;

        if ($valueNode === null) {
            $inlineTextNode = $cell->xpath('./*[local-name()="is"]/*[local-name()="t"]')[0] ?? null;

            return $inlineTextNode === null ? null : trim((string) $inlineTextNode);
        }

        $value = trim((string) $valueNode);

        if ($value === '') {
            return null;
        }

        if ($type === 's') {
            return $sharedStrings[(int) $value] ?? null;
        }

        return $value;
    }

    /**
     * @param  array<int, array<int, string|null>>  $rows
     * @return array<int, array<string, string|null>>
     */
    protected function normalizeRows(array $rows): array
    {
        if ($rows === []) {
            return [];
        }

        $headerRow = array_shift($rows) ?? [];
        $headers = array_map(
            fn ($header) => $this->normalizeHeader($header),
            $headerRow,
        );

        return collect($rows)
            ->map(function (array $row) use ($headers): array {
                $normalized = [];

                foreach ($headers as $index => $header) {
                    if ($header === '') {
                        continue;
                    }

                    $value = $row[$index] ?? null;
                    $normalized[$header] = $value === null ? null : trim((string) $value);
                }

                return $normalized;
            })
            ->filter(fn (array $row) => collect($row)->filter(fn ($value) => $value !== null && $value !== '')->isNotEmpty())
            ->values()
            ->all();
    }

    protected function normalizeHeader(mixed $header): string
    {
        $value = trim((string) $header);
        $value = mb_strtolower($value, 'UTF-8');

        return preg_replace('/[^\pL\pN]+/u', '_', $value) ?? '';
    }
}
