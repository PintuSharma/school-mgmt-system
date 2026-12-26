<?php

use App\Services\TimetableExportService;

function sampleTimetablePayload(): array
{
    return [
        'title' => 'Annual Timetable 2026',
        'title_en' => 'Annual Timetable 2026',
        'title_hi' => 'वार्षिक समय-सारणी 2026',
        'school_name' => 'Demo Public School',
        'school_name_en' => 'Demo Public School',
        'school_name_hi' => 'डेमो पब्लिक स्कूल',
        'academic_session' => '2026-27',
        'effective_date' => '2026-04-01',
        'language_mode' => 'bilingual',
        'print_language' => 'bilingual',
        'print_type' => 'class',
        'print_orientation' => 'landscape',
        'print_paper' => 'A4',
        'periods' => [
            [
                'number' => 1,
                'label_en' => 'Period 1',
                'label_hi' => 'प्रथम कालांश',
                'time_range' => '08:00 - 08:40',
            ],
            [
                'number' => 2,
                'label_en' => 'Period 2',
                'label_hi' => 'द्वितीय कालांश',
                'time_range' => '08:40 - 09:20',
            ],
        ],
        'intervals' => [
            [
                'after_period' => 1,
                'label_en' => 'Lunch Break',
                'label_hi' => 'मध्याह्न अवकाश',
                'start_time' => '08:40',
                'end_time' => '09:00',
            ],
        ],
        'print_rows' => [
            [
                'class_en' => 'Class 1',
                'class_hi' => 'कक्षा 1',
                'class_teacher_en' => 'Asha Verma',
                'cells' => [
                    [
                        'period_number' => 1,
                        'entries' => [
                            [
                                'day_en' => 'Mon - Sat',
                                'day_hi' => 'सोम - शनि',
                                'subject_en' => 'Mathematics',
                                'subject_hi' => 'गणित',
                                'teacher_en' => 'R. Sharma',
                                'teacher_hi' => 'आर. शर्मा',
                            ],
                        ],
                    ],
                    [
                        'period_number' => 2,
                        'entries' => [],
                    ],
                ],
            ],
        ],
    ];
}

it('generates a valid xlsx archive with timetable content', function () {
    $service = new TimetableExportService;
    $binary = $service->generateXlsx(sampleTimetablePayload());

    expect($binary)->toStartWith('PK');

    $tmp = tempnam(sys_get_temp_dir(), 'xlsx_test_');
    file_put_contents($tmp, $binary);

    $zip = new ZipArchive;
    expect($zip->open($tmp))->toBeTrue();

    $sheetXml = $zip->getFromName('xl/worksheets/sheet1.xml');
    $stylesXml = $zip->getFromName('xl/styles.xml');
    $workbookXml = $zip->getFromName('xl/workbook.xml');
    $zip->close();
    @unlink($tmp);

    expect($sheetXml)->toBeString()
        ->and($stylesXml)->toBeString()
        ->and($workbookXml)->toBeString()
        ->and(simplexml_load_string($sheetXml))->not->toBeFalse()
        ->and($sheetXml)->toContain('Demo Public School')
        ->and($sheetXml)->toContain('Mathematics')
        ->and($sheetXml)->toContain('गणित')
        ->and($sheetXml)->toContain('मध्याह्न अवकाश');
});

it('generates a valid docx archive with timetable content', function () {
    $service = new TimetableExportService;
    $payload = sampleTimetablePayload();
    $payload['print_type'] = 'class_per_page';
    $binary = $service->generateDocx($payload);

    expect($binary)->toStartWith('PK');

    $tmp = tempnam(sys_get_temp_dir(), 'docx_test_');
    file_put_contents($tmp, $binary);

    $zip = new ZipArchive;
    expect($zip->open($tmp))->toBeTrue();

    $docXml = $zip->getFromName('word/document.xml');
    $stylesXml = $zip->getFromName('word/styles.xml');
    $zip->close();
    @unlink($tmp);

    expect($docXml)->toBeString()
        ->and($stylesXml)->toBeString()
        ->and(simplexml_load_string($docXml))->not->toBeFalse()
        ->and($docXml)->toContain('Demo Public School')
        ->and($docXml)->toContain('Class Teacher: Asha Verma')
        ->and($docXml)->toContain('Mathematics')
        ->and($docXml)->toContain('गणित');
});
