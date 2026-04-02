<?php

use App\Support\StudentSpreadsheetImporter;
use Illuminate\Http\UploadedFile;

it('normalizes student phone headers into importable rows', function () {
    $file = UploadedFile::fake()->createWithContent(
        'students.csv',
        <<<CSV
        Class,Section,SRNO,Name,Mobile No Student(Father/Mother/Guardian),Email
        10,A,STU001,Rahul Kumar,9876543210,rahul@example.com
        CSV,
    );

    $rows = app(StudentSpreadsheetImporter::class)->rows($file);

    expect($rows)->toHaveCount(1)
        ->and($rows[0])->toMatchArray([
            '__row' => 2,
            'class' => '10',
            'section' => 'A',
            'srno' => 'STU001',
            'name' => 'Rahul Kumar',
            'phone' => '9876543210',
            'email' => 'rahul@example.com',
        ]);
});
