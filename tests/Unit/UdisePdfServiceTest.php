<?php

use App\Support\UdisePdfService;

test('udise pdf service parses structured export rows', function () {
    $service = new UdisePdfService();
    $students = [
        [
            'id' => 10,
            'name' => 'Rahul Kumar',
            'admission_number' => 'A-10',
            'father_name' => 'Suresh Kumar',
            'mother_name' => 'Meena Devi',
            'date_of_birth' => '01/01/2012',
        ],
    ];

    $result = $service->parseExtractedText(
        "UDISE_ROW|10|A-10|Rahul Kumar|Suresh Kumar|Meena Devi|01/01/2012|1|85|210|1",
        $students,
    );

    expect($result['matched_count'])->toBe(1);
    expect($result['matches'][0])->toMatchArray([
        'student_id' => 10,
        'udise_progression_status' => 1,
        'udise_marks_percentage' => 85,
        'udise_days_attended' => 210,
        'udise_schooling_status' => 1,
        'match_source' => 'structured',
    ]);
});

test('udise pdf service parses heuristic student lines', function () {
    $service = new UdisePdfService();
    $students = [
        [
            'id' => 11,
            'name' => 'Anita Sharma',
            'admission_number' => 'B-11',
            'father_name' => 'Ramesh Sharma',
            'mother_name' => 'Sunita Sharma',
            'date_of_birth' => '02/02/2011',
        ],
    ];

    $text = <<<'TEXT'
Class 8 Section A
B-11 Anita Sharma Ramesh Sharma 4 76 188 2
TEXT;

    $result = $service->parseExtractedText($text, $students);

    expect($result['matched_count'])->toBe(1);
    expect($result['matches'][0])->toMatchArray([
        'student_id' => 11,
        'udise_progression_status' => 4,
        'udise_marks_percentage' => 76,
        'udise_days_attended' => 188,
        'udise_schooling_status' => 2,
        'match_source' => 'heuristic',
    ]);
});

test('udise pdf service allows partial OCR matches when requested', function () {
    $service = new UdisePdfService();
    $students = [
        [
            'id' => 12,
            'name' => 'Pooja Kumari',
            'admission_number' => '2459',
            'father_name' => 'Deepak Kumar',
            'mother_name' => 'Savita Devi',
            'date_of_birth' => '29/12/2017',
        ],
    ];

    $text = <<<'TEXT'
2459 Pooja Kumari Deepak Kumar Savita Devi 29/12/2017 90 49
TEXT;

    $result = $service->parseExtractedText($text, $students, true);

    expect($result['matched_count'])->toBe(1);
    expect($result['matches'][0])->toMatchArray([
        'student_id' => 12,
        'udise_marks_percentage' => 90,
        'udise_days_attended' => 49,
        'match_source' => 'heuristic',
    ]);
});
