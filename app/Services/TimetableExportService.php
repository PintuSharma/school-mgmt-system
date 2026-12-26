<?php

namespace App\Services;

use RuntimeException;
use ZipArchive;

class TimetableExportService
{
    /**
     * @param  array<string, mixed>  $timetable
     */
    public function generateXlsx(array $timetable): string
    {
        $printLanguage = (string) ($timetable['print_language'] ?? $timetable['language_mode'] ?? 'bilingual');
        $printType = (string) ($timetable['print_type'] ?? 'class');
        $rows = $timetable['print_rows'] ?? $timetable['class_rows'] ?? [];
        $periods = $timetable['periods'] ?? [];
        $intervals = $timetable['intervals'] ?? [];

        $columns = $this->buildColumns($periods, $intervals);
        $totalCols = max(1, count($columns) + 1);
        $lastColLetter = $this->columnLetter($totalCols);

        $schoolTitle = $this->resolveSchoolHeader($timetable, $printLanguage);
        $titleText = $this->resolveTimetableTitle($timetable, $printLanguage);
        $metaText = $this->resolveMetaText($timetable);

        $sheetRows = [];
        $merges = [];
        $rowNumber = 1;

        if ($schoolTitle !== '') {
            $sheetRows[] = [
                'height' => 24,
                'cells' => [
                    ['col' => 1, 'value' => $schoolTitle, 'style' => 1],
                ],
            ];
            if ($totalCols > 1) {
                $merges[] = "A{$rowNumber}:{$lastColLetter}{$rowNumber}";
            }
            $rowNumber++;
        }

        if ($titleText !== '') {
            $sheetRows[] = [
                'height' => 22,
                'cells' => [
                    ['col' => 1, 'value' => $titleText, 'style' => 1],
                ],
            ];
            if ($totalCols > 1) {
                $merges[] = "A{$rowNumber}:{$lastColLetter}{$rowNumber}";
            }
            $rowNumber++;
        }

        if ($metaText !== '') {
            $sheetRows[] = [
                'height' => 18,
                'cells' => [
                    ['col' => 1, 'value' => $metaText, 'style' => 2],
                ],
            ];
            if ($totalCols > 1) {
                $merges[] = "A{$rowNumber}:{$lastColLetter}{$rowNumber}";
            }
            $rowNumber++;
        }

        // Blank spacer row
        $sheetRows[] = ['height' => 8, 'cells' => []];
        $rowNumber++;

        // Table Header Row
        $headerCells = [
            ['col' => 1, 'value' => $printType === 'teacher' ? 'Teacher' : 'Class', 'style' => 3],
        ];
        $colIndex = 2;
        foreach ($columns as $column) {
            if ($column['kind'] === 'period') {
                $headerCells[] = [
                    'col' => $colIndex,
                    'value' => $this->formatPeriodHeader($column['data'], $printLanguage),
                    'style' => 3,
                ];
            } else {
                $headerCells[] = [
                    'col' => $colIndex,
                    'value' => $this->formatIntervalHeader($column['data'], $printLanguage),
                    'style' => 4,
                ];
            }
            $colIndex++;
        }
        $sheetRows[] = ['height' => 38, 'cells' => $headerCells];
        $rowNumber++;

        // Data Rows
        if (empty($rows)) {
            $sheetRows[] = [
                'height' => 24,
                'cells' => [
                    ['col' => 1, 'value' => 'No entries saved.', 'style' => 6],
                ],
            ];
            if ($totalCols > 1) {
                $merges[] = "A{$rowNumber}:{$lastColLetter}{$rowNumber}";
            }
        } else {
            foreach ($rows as $row) {
                $rowCells = [
                    [
                        'col' => 1,
                        'value' => $this->formatRowLabel($row, $printLanguage),
                        'style' => 5,
                    ],
                ];
                $maxLines = 2;

                $cellsByPeriod = [];
                foreach ($row['cells'] ?? [] as $cell) {
                    $cellsByPeriod[(int) ($cell['period_number'] ?? 0)] = $cell;
                }

                $colIndex = 2;
                foreach ($columns as $column) {
                    if ($column['kind'] === 'period') {
                        $periodNum = (int) ($column['data']['number'] ?? 0);
                        $cell = $cellsByPeriod[$periodNum] ?? ['entries' => []];
                        $text = $this->formatCellEntries($cell['entries'] ?? [], $printLanguage, $printType);
                        $lineCount = substr_count($text, "\n") + 1;
                        if ($lineCount > $maxLines) {
                            $maxLines = $lineCount;
                        }
                        $rowCells[] = [
                            'col' => $colIndex,
                            'value' => $text,
                            'style' => 6,
                        ];
                    } else {
                        $intervalText = $this->formatIntervalCell($column['data'], $printLanguage);
                        $rowCells[] = [
                            'col' => $colIndex,
                            'value' => $intervalText,
                            'style' => 7,
                        ];
                    }
                    $colIndex++;
                }

                $sheetRows[] = [
                    'height' => max(28, min(220, $maxLines * 14 + 8)),
                    'cells' => $rowCells,
                ];
                $rowNumber++;
            }
        }

        // Lunch break note row
        if (! empty($intervals)) {
            $sheetRows[] = ['height' => 8, 'cells' => []];
            $rowNumber++;
            $note = $this->formatIntervalsFooter($intervals);
            $sheetRows[] = [
                'height' => 20,
                'cells' => [
                    ['col' => 1, 'value' => $note, 'style' => 2],
                ],
            ];
            if ($totalCols > 1) {
                $merges[] = "A{$rowNumber}:{$lastColLetter}{$rowNumber}";
            }
        }

        return $this->buildXlsxZip($columns, $sheetRows, $merges);
    }

    /**
     * @param  array<string, mixed>  $timetable
     */
    public function generateDocx(array $timetable): string
    {
        $printLanguage = (string) ($timetable['print_language'] ?? $timetable['language_mode'] ?? 'bilingual');
        $printType = (string) ($timetable['print_type'] ?? 'class');
        $printOrientation = (string) ($timetable['print_orientation'] ?? 'landscape');
        $printPaper = (string) ($timetable['print_paper'] ?? 'A4');
        $printRows = $timetable['print_rows'] ?? $timetable['class_rows'] ?? [];
        $periods = $timetable['periods'] ?? [];
        $intervals = $timetable['intervals'] ?? [];

        $columns = $this->buildColumns($periods, $intervals);
        $pages = $printType === 'class_per_page' && ! empty($printRows)
            ? array_map(fn ($row) => [$row], $printRows)
            : [$printRows];

        $schoolTitle = $this->resolveSchoolHeader($timetable, $printLanguage);
        $titleText = $this->resolveTimetableTitle($timetable, $printLanguage);
        $metaText = $this->resolveMetaText($timetable);

        $bodyXml = '';
        $pageCount = count($pages);

        foreach ($pages as $pageIndex => $pageRows) {
            if ($schoolTitle !== '') {
                foreach (explode("\n", $schoolTitle) as $line) {
                    $bodyXml .= $this->docxParagraph($line, ['align' => 'center', 'bold' => true, 'size' => 26, 'spaceAfter' => 40]);
                }
            }

            if ($titleText !== '') {
                foreach (explode("\n", $titleText) as $idx => $line) {
                    $bodyXml .= $this->docxParagraph($line, [
                        'align' => 'center',
                        'bold' => $idx === 0,
                        'size' => $idx === 0 ? 28 : 20,
                        'color' => $idx === 0 ? '111827' : '4B5563',
                        'spaceAfter' => 40,
                    ]);
                }
            }

            if ($metaText !== '') {
                $bodyXml .= $this->docxParagraph($metaText, ['align' => 'center', 'size' => 18, 'color' => '4B5563', 'spaceAfter' => 80]);
            }

            if ($printType === 'class_per_page' && ! empty($pageRows[0]['class_teacher_en'])) {
                $bodyXml .= $this->docxParagraph(
                    'Class Teacher: '.$pageRows[0]['class_teacher_en'],
                    ['align' => 'center', 'bold' => true, 'size' => 22, 'spaceAfter' => 100]
                );
            }

            $bodyXml .= $this->buildDocxTable($columns, $pageRows, $printLanguage, $printType);

            if (! empty($intervals)) {
                $bodyXml .= $this->docxParagraph(
                    $this->formatIntervalsFooter($intervals),
                    ['align' => 'left', 'size' => 18, 'color' => '374151', 'spaceBefore' => 120, 'spaceAfter' => 60]
                );
            }

            if ($pageIndex < $pageCount - 1) {
                $bodyXml .= '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
            }
        }

        // Page dimensions in twips (1440 twips = 1 inch)
        $width = $printPaper === 'Legal' ? 12240 : 11906;
        $height = $printPaper === 'Legal' ? 20160 : 16838;
        if ($printOrientation === 'landscape') {
            [$width, $height] = [$height, $width];
            $orientAttr = ' w:orient="landscape"';
        } else {
            $orientAttr = '';
        }

        $sectPr = '<w:sectPr>'
            .'<w:pgSz w:w="'.$width.'" w:h="'.$height.'"'.$orientAttr.'/>'
            .'<w:pgMar w:top="567" w:right="567" w:bottom="567" w:left="567" w:header="280" w:footer="280" w:gutter="0"/>'
            .'</w:sectPr>';

        $documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            .'<w:body>'.$bodyXml.$sectPr.'</w:body>'
            .'</w:document>';

        return $this->buildDocxZip($documentXml);
    }

    /**
     * @param  array<int, array<string, mixed>>  $periods
     * @param  array<int, array<string, mixed>>  $intervals
     * @return array<int, array{kind: string, data: array<string, mixed>}>
     */
    private function buildColumns(array $periods, array $intervals): array
    {
        $columns = [];
        foreach ($periods as $period) {
            $columns[] = ['kind' => 'period', 'data' => $period];
            $periodNumber = (int) ($period['number'] ?? 0);
            foreach ($intervals as $interval) {
                if ((int) ($interval['after_period'] ?? 0) === $periodNumber) {
                    $columns[] = ['kind' => 'interval', 'data' => $interval];
                }
            }
        }

        return $columns;
    }

    /**
     * @param  array<string, mixed>  $timetable
     */
    private function resolveSchoolHeader(array $timetable, string $language): string
    {
        $en = trim((string) ($timetable['school_name_en'] ?? $timetable['school_name'] ?? ''));
        $hi = trim((string) ($timetable['school_name_hi'] ?? ''));

        if ($language === 'english') {
            return $en !== '' ? $en : $hi;
        }
        if ($language === 'hindi') {
            return $hi !== '' ? $hi : $en;
        }

        $parts = array_values(array_filter([$en, $hi], fn ($v) => $v !== ''));

        return implode("\n", array_unique($parts));
    }

    /**
     * @param  array<string, mixed>  $timetable
     */
    private function resolveTimetableTitle(array $timetable, string $language): string
    {
        $en = trim((string) ($timetable['title_en'] ?? $timetable['title'] ?? ''));
        $hi = trim((string) ($timetable['title_hi'] ?? ''));

        if ($language === 'english') {
            return $en !== '' ? $en : $hi;
        }
        if ($language === 'hindi') {
            return $hi !== '' ? $hi : $en;
        }

        $parts = array_values(array_filter([$hi, $en], fn ($v) => $v !== ''));

        return implode("\n", array_unique($parts));
    }

    /**
     * @param  array<string, mixed>  $timetable
     */
    private function resolveMetaText(array $timetable): string
    {
        $parts = [];
        if (! empty($timetable['academic_session'])) {
            $parts[] = 'Session: '.$timetable['academic_session'];
        }
        if (! empty($timetable['effective_date'])) {
            $parts[] = 'Effective Date: '.$timetable['effective_date'];
        }

        return implode(' | ', $parts);
    }

    /**
     * @param  array<string, mixed>  $period
     */
    private function formatPeriodHeader(array $period, string $language): string
    {
        $en = trim((string) ($period['label_en'] ?? ''));
        $hi = trim((string) ($period['label_hi'] ?? ''));
        $lines = [];

        if ($language === 'english') {
            $lines[] = $en !== '' ? $en : $hi;
        } elseif ($language === 'hindi') {
            $lines[] = $hi !== '' ? $hi : $en;
        } else {
            if ($hi !== '') {
                $lines[] = $hi;
            }
            if ($en !== '' && $en !== $hi) {
                $lines[] = $en;
            }
        }

        if (! empty($period['time_range'])) {
            $lines[] = (string) $period['time_range'];
        }

        return implode("\n", array_filter($lines, fn ($v) => $v !== ''));
    }

    /**
     * @param  array<string, mixed>  $interval
     */
    private function formatIntervalHeader(array $interval, string $language): string
    {
        $en = trim((string) ($interval['label_en'] ?? 'Lunch Break'));
        $hi = trim((string) ($interval['label_hi'] ?? ''));
        $lines = [
            $language === 'english' ? ($en !== '' ? $en : $hi) : ($hi !== '' ? $hi : $en),
        ];

        if (! empty($interval['start_time']) || ! empty($interval['end_time'])) {
            $lines[] = ($interval['start_time'] ?? '--:--').' - '.($interval['end_time'] ?? '--:--');
        }

        return implode("\n", $lines);
    }

    /**
     * @param  array<string, mixed>  $interval
     */
    private function formatIntervalCell(array $interval, string $language): string
    {
        $en = trim((string) ($interval['label_en'] ?? 'Lunch Break'));
        $hi = trim((string) ($interval['label_hi'] ?? ''));

        return $language === 'english'
            ? ($en !== '' ? $en : $hi)
            : ($hi !== '' ? $hi : $en);
    }

    /**
     * @param  array<string, mixed>  $row
     */
    private function formatRowLabel(array $row, string $language): string
    {
        $en = trim((string) ($row['class_en'] ?? ''));
        $hi = trim((string) ($row['class_hi'] ?? ''));

        if ($language === 'english') {
            return $en !== '' ? $en : $hi;
        }
        if ($language === 'hindi') {
            return $hi !== '' ? $hi : $en;
        }

        $parts = array_values(array_filter([$hi, $en], fn ($v) => $v !== ''));

        return implode("\n", array_unique($parts));
    }

    /**
     * @param  array<int, array<string, mixed>>  $entries
     */
    private function formatCellEntries(array $entries, string $language, string $printType): string
    {
        if (empty($entries)) {
            return '-';
        }

        $blocks = [];
        foreach ($entries as $entry) {
            $lines = [];
            $dayEn = trim((string) ($entry['day_en'] ?? ''));
            $dayHi = trim((string) ($entry['day_hi'] ?? ''));

            if ($language === 'english') {
                if ($dayEn !== '' || $dayHi !== '') {
                    $lines[] = $dayEn !== '' ? $dayEn : $dayHi;
                }
            } elseif ($language === 'hindi') {
                if ($dayHi !== '' || $dayEn !== '') {
                    $lines[] = $dayHi !== '' ? $dayHi : $dayEn;
                }
            } else {
                if ($dayHi !== '' && $dayEn !== '' && $dayHi !== $dayEn) {
                    $lines[] = $dayHi.' ('.$dayEn.')';
                } elseif ($dayHi !== '' || $dayEn !== '') {
                    $lines[] = $dayHi !== '' ? $dayHi : $dayEn;
                }
            }

            $subjEn = trim((string) ($entry['subject_en'] ?? ''));
            $subjHi = trim((string) ($entry['subject_hi'] ?? ''));
            if ($language === 'english') {
                if ($subjEn !== '' || $subjHi !== '') {
                    $lines[] = $subjEn !== '' ? $subjEn : $subjHi;
                }
            } elseif ($language === 'hindi') {
                if ($subjHi !== '' || $subjEn !== '') {
                    $lines[] = $subjHi !== '' ? $subjHi : $subjEn;
                }
            } else {
                if ($subjHi !== '') {
                    $lines[] = $subjHi;
                }
                if ($subjEn !== '' && $subjEn !== $subjHi) {
                    $lines[] = $subjEn;
                }
            }

            if ($printType === 'teacher') {
                $clsEn = trim((string) ($entry['class_en'] ?? ''));
                $clsHi = trim((string) ($entry['class_hi'] ?? ''));
                if ($language === 'english') {
                    if ($clsEn !== '') {
                        $lines[] = $clsEn;
                    }
                } elseif ($language === 'hindi') {
                    if ($clsHi !== '' || $clsEn !== '') {
                        $lines[] = $clsHi !== '' ? $clsHi : $clsEn;
                    }
                } else {
                    if ($clsHi !== '' && $clsEn !== '' && $clsHi !== $clsEn) {
                        $lines[] = $clsHi.' ('.$clsEn.')';
                    } elseif ($clsHi !== '' || $clsEn !== '') {
                        $lines[] = $clsHi !== '' ? $clsHi : $clsEn;
                    }
                }
            } else {
                $tEn = trim((string) ($entry['teacher_en'] ?? ''));
                $tHi = trim((string) ($entry['teacher_hi'] ?? ''));
                if ($language === 'english') {
                    if ($tEn !== '' || $tHi !== '') {
                        $lines[] = $tEn !== '' ? $tEn : $tHi;
                    }
                } elseif ($language === 'hindi') {
                    if ($tHi !== '' || $tEn !== '') {
                        $lines[] = $tHi !== '' ? $tHi : $tEn;
                    }
                } else {
                    if ($tHi !== '') {
                        $lines[] = $tHi;
                    }
                    if ($tEn !== '' && $tEn !== $tHi) {
                        $lines[] = $tEn;
                    }
                }
            }

            $blocks[] = implode("\n", array_filter($lines, fn ($v) => $v !== ''));
        }

        return implode("\n---\n", array_filter($blocks, fn ($v) => $v !== ''));
    }

    /**
     * @param  array<int, array<string, mixed>>  $intervals
     */
    private function formatIntervalsFooter(array $intervals): string
    {
        $parts = [];
        foreach ($intervals as $interval) {
            $label = $interval['label_en'] ?? $interval['label_hi'] ?? 'Interval';
            $time = '';
            if (! empty($interval['start_time']) || ! empty($interval['end_time'])) {
                $time = ' '.($interval['start_time'] ?? '--:--').' - '.($interval['end_time'] ?? '--:--');
            }
            $parts[] = $label.' (after period '.($interval['after_period'] ?? '').')'.$time;
        }

        return 'Lunch break: '.implode(', ', $parts);
    }

    /**
     * @param  array<int, array{kind: string, data: array<string, mixed>}>  $columns
     * @param  array<int, array{height: int, cells: array<int, array{col: int, value: string, style: int}>}>  $sheetRows
     * @param  array<int, string>  $merges
     */
    private function buildXlsxZip(array $columns, array $sheetRows, array $merges): string
    {
        $colsXml = '<cols><col min="1" max="1" width="22" customWidth="1"/>';
        $idx = 2;
        foreach ($columns as $col) {
            $w = $col['kind'] === 'interval' ? '15' : '24';
            $colsXml .= '<col min="'.$idx.'" max="'.$idx.'" width="'.$w.'" customWidth="1"/>';
            $idx++;
        }
        $colsXml .= '</cols>';

        $rowsXml = '<sheetData>';
        foreach ($sheetRows as $rIdx => $row) {
            $rowNum = $rIdx + 1;
            $rowsXml .= '<row r="'.$rowNum.'" ht="'.$row['height'].'" customHeight="1">';
            foreach ($row['cells'] as $cell) {
                $ref = $this->columnLetter($cell['col']).$rowNum;
                $val = $this->xmlEscape($cell['value']);
                $rowsXml .= '<c r="'.$ref.'" s="'.$cell['style'].'" t="inlineStr"><is><t xml:space="preserve">'.$val.'</t></is></c>';
            }
            $rowsXml .= '</row>';
        }
        $rowsXml .= '</sheetData>';

        $mergeXml = '';
        if (! empty($merges)) {
            $mergeXml = '<mergeCells count="'.count($merges).'">';
            foreach ($merges as $ref) {
                $mergeXml .= '<mergeCell ref="'.$ref.'"/>';
            }
            $mergeXml .= '</mergeCells>';
        }

        $sheetXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            .'<sheetViews><sheetView workbookViewId="0"/></sheetViews>'
            .$colsXml
            .$rowsXml
            .$mergeXml
            .'<pageSetup orientation="landscape" paperSize="9"/>'
            .'</worksheet>';

        $stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
            .'<fonts count="4">'
            .'<font><sz val="10"/><name val="Calibri"/></font>'
            .'<font><b/><sz val="13"/><name val="Calibri"/></font>'
            .'<font><b/><sz val="10"/><name val="Calibri"/></font>'
            .'<font><sz val="9"/><name val="Calibri"/></font>'
            .'</fonts>'
            .'<fills count="6">'
            .'<fill><patternFill patternType="none"/></fill>'
            .'<fill><patternFill patternType="gray125"/></fill>'
            .'<fill><patternFill patternType="solid"><fgColor rgb="FFE0E7FF"/></patternFill></fill>'
            .'<fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>'
            .'<fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>'
            .'<fill><patternFill patternType="solid"><fgColor rgb="FFFFFBEB"/></patternFill></fill>'
            .'</fills>'
            .'<borders count="2">'
            .'<border><left/><right/><top/><bottom/><diagonal/></border>'
            .'<border>'
            .'<left style="thin"><color rgb="FF111827"/></left>'
            .'<right style="thin"><color rgb="FF111827"/></right>'
            .'<top style="thin"><color rgb="FF111827"/></top>'
            .'<bottom style="thin"><color rgb="FF111827"/></bottom>'
            .'<diagonal/>'
            .'</border>'
            .'</borders>'
            .'<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>'
            .'<cellXfs count="8">'
            .'<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'
            .'<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            .'<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            .'<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            .'<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            .'<xf numFmtId="0" fontId="2" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            .'<xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="top" wrapText="1"/></xf>'
            .'<xf numFmtId="0" fontId="2" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>'
            .'</cellXfs>'
            .'</styleSheet>';

        $contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            .'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            .'<Default Extension="xml" ContentType="application/xml"/>'
            .'<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'
            .'<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'
            .'<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
            .'</Types>';

        $rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>'
            .'</Relationships>';

        $workbookXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
            .'<sheets><sheet name="Timetable" sheetId="1" r:id="rId1"/></sheets>'
            .'</workbook>';

        $workbookRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>'
            .'<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            .'</Relationships>';

        return $this->createZipBinary([
            '[Content_Types].xml' => $contentTypes,
            '_rels/.rels' => $rels,
            'xl/workbook.xml' => $workbookXml,
            'xl/_rels/workbook.xml.rels' => $workbookRels,
            'xl/styles.xml' => $stylesXml,
            'xl/worksheets/sheet1.xml' => $sheetXml,
        ]);
    }

    /**
     * @param  array<int, array{kind: string, data: array<string, mixed>}>  $columns
     * @param  array<int, array<string, mixed>>  $rows
     */
    private function buildDocxTable(array $columns, array $rows, string $language, string $printType): string
    {
        $tblPr = '<w:tblPr>'
            .'<w:tblW w:w="5000" w:type="pct"/>'
            .'<w:tblBorders>'
            .'<w:top w:val="single" w:sz="6" w:space="0" w:color="111827"/>'
            .'<w:left w:val="single" w:sz="6" w:space="0" w:color="111827"/>'
            .'<w:bottom w:val="single" w:sz="6" w:space="0" w:color="111827"/>'
            .'<w:right w:val="single" w:sz="6" w:space="0" w:color="111827"/>'
            .'<w:insideH w:val="single" w:sz="4" w:space="0" w:color="374151"/>'
            .'<w:insideV w:val="single" w:sz="4" w:space="0" w:color="374151"/>'
            .'</w:tblBorders>'
            .'<w:tblCellMar>'
            .'<w:top w:w="60" w:type="dxa"/>'
            .'<w:left w:w="80" w:type="dxa"/>'
            .'<w:bottom w:w="60" w:type="dxa"/>'
            .'<w:right w:w="80" w:type="dxa"/>'
            .'</w:tblCellMar>'
            .'</w:tblPr>';

        $headerRowXml = '<w:tr><w:trPr><w:tblHeader/></w:trPr>';
        $headerRowXml .= $this->docxCell(
            $printType === 'teacher' ? 'Teacher' : 'Class',
            ['fill' => 'E0E7FF', 'bold' => true, 'size' => 18]
        );

        foreach ($columns as $col) {
            if ($col['kind'] === 'period') {
                $headerRowXml .= $this->docxCell(
                    $this->formatPeriodHeader($col['data'], $language),
                    ['fill' => 'E0E7FF', 'bold' => true, 'size' => 17]
                );
            } else {
                $headerRowXml .= $this->docxCell(
                    $this->formatIntervalHeader($col['data'], $language),
                    ['fill' => 'FEF3C7', 'bold' => true, 'size' => 16, 'color' => '92400E']
                );
            }
        }
        $headerRowXml .= '</w:tr>';

        $dataRowsXml = '';
        if (empty($rows)) {
            $colSpan = count($columns) + 1;
            $dataRowsXml .= '<w:tr><w:tc><w:tcPr><w:gridSpan w:val="'.$colSpan.'"/></w:tcPr>'
                .$this->docxParagraph('No entries saved.', ['align' => 'center', 'size' => 18, 'color' => '6B7280'])
                .'</w:tc></w:tr>';
        } else {
            foreach ($rows as $row) {
                $dataRowsXml .= '<w:tr><w:trPr><w:cantSplit/></w:trPr>';
                $dataRowsXml .= $this->docxCell(
                    $this->formatRowLabel($row, $language),
                    ['fill' => 'F8FAFC', 'bold' => true, 'size' => 18]
                );

                $cellsByPeriod = [];
                foreach ($row['cells'] ?? [] as $cell) {
                    $cellsByPeriod[(int) ($cell['period_number'] ?? 0)] = $cell;
                }

                foreach ($columns as $col) {
                    if ($col['kind'] === 'period') {
                        $periodNum = (int) ($col['data']['number'] ?? 0);
                        $cell = $cellsByPeriod[$periodNum] ?? ['entries' => []];
                        $text = $this->formatCellEntries($cell['entries'] ?? [], $language, $printType);
                        $dataRowsXml .= $this->docxCell($text, ['size' => 16]);
                    } else {
                        $dataRowsXml .= $this->docxCell(
                            $this->formatIntervalCell($col['data'], $language),
                            ['fill' => 'FFFBEB', 'bold' => true, 'size' => 16, 'color' => '92400E']
                        );
                    }
                }
                $dataRowsXml .= '</w:tr>';
            }
        }

        return '<w:tbl>'.$tblPr.$headerRowXml.$dataRowsXml.'</w:tbl>';
    }

    /**
     * @param  array<string, mixed>  $opts
     */
    private function docxCell(string $text, array $opts = []): string
    {
        $tcPr = '<w:tcPr><w:vAlign w:val="center"/>';
        if (! empty($opts['fill'])) {
            $tcPr .= '<w:shd w:val="clear" w:color="auto" w:fill="'.$opts['fill'].'"/>';
        }
        $tcPr .= '</w:tcPr>';

        $lines = explode("\n", $text);
        $paragraphs = '';
        foreach ($lines as $line) {
            $paragraphs .= $this->docxParagraph($line, [
                'align' => 'center',
                'bold' => (bool) ($opts['bold'] ?? false),
                'size' => (int) ($opts['size'] ?? 16),
                'color' => (string) ($opts['color'] ?? '111827'),
                'spaceAfter' => 20,
            ]);
        }

        return '<w:tc>'.$tcPr.$paragraphs.'</w:tc>';
    }

    /**
     * @param  array<string, mixed>  $opts
     */
    private function docxParagraph(string $text, array $opts = []): string
    {
        $align = $opts['align'] ?? 'left';
        $bold = ! empty($opts['bold']);
        $size = (int) ($opts['size'] ?? 20);
        $color = (string) ($opts['color'] ?? '111827');
        $spaceBefore = (int) ($opts['spaceBefore'] ?? 0);
        $spaceAfter = (int) ($opts['spaceAfter'] ?? 0);

        $rPr = '<w:rPr>'
            .'<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Nirmala UI"/>'
            .($bold ? '<w:b/>' : '')
            .'<w:color w:val="'.$color.'"/>'
            .'<w:sz w:val="'.$size.'"/><w:szCs w:val="'.$size.'"/>'
            .'</w:rPr>';

        return '<w:p>'
            .'<w:pPr>'
            .'<w:spacing w:before="'.$spaceBefore.'" w:after="'.$spaceAfter.'"/>'
            .'<w:jc w:val="'.$align.'"/>'
            .'</w:pPr>'
            .'<w:r>'.$rPr.'<w:t xml:space="preserve">'.$this->xmlEscape($text).'</w:t></w:r>'
            .'</w:p>';
    }

    private function buildDocxZip(string $documentXml): string
    {
        $contentTypes = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
            .'<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
            .'<Default Extension="xml" ContentType="application/xml"/>'
            .'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
            .'<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
            .'</Types>';

        $rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            .'</Relationships>';

        $docRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            .'<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'
            .'</Relationships>';

        $stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            .'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
            .'<w:style w:type="paragraph" w:default="1" w:styleId="Normal">'
            .'<w:name w:val="Normal"/>'
            .'<w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Nirmala UI"/></w:rPr>'
            .'</w:style>'
            .'</w:styles>';

        return $this->createZipBinary([
            '[Content_Types].xml' => $contentTypes,
            '_rels/.rels' => $rels,
            'word/_rels/document.xml.rels' => $docRels,
            'word/styles.xml' => $stylesXml,
            'word/document.xml' => $documentXml,
        ]);
    }

    /**
     * @param  array<string, string>  $files
     */
    private function createZipBinary(array $files): string
    {
        $tempPath = tempnam(sys_get_temp_dir(), 'tt_export_');
        if ($tempPath === false) {
            throw new RuntimeException('Unable to create temporary export file.');
        }

        $zip = new ZipArchive;
        if ($zip->open($tempPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            @unlink($tempPath);
            throw new RuntimeException('Unable to initialize export archive.');
        }

        foreach ($files as $name => $content) {
            $zip->addFromString($name, $content);
        }
        $zip->close();

        $binary = file_get_contents($tempPath);
        @unlink($tempPath);

        if ($binary === false) {
            throw new RuntimeException('Unable to read generated export archive.');
        }

        return $binary;
    }

    private function columnLetter(int $index): string
    {
        $letter = '';
        while ($index > 0) {
            $mod = ($index - 1) % 26;
            $letter = chr(65 + $mod).$letter;
            $index = intdiv($index - 1, 26);
        }

        return $letter;
    }

    private function xmlEscape(string $value): string
    {
        $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? $value;

        return htmlspecialchars($cleaned, ENT_XML1 | ENT_COMPAT, 'UTF-8');
    }
}
