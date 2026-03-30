<?php

use App\Support\StaffSpreadsheetImporter;
use Illuminate\Http\UploadedFile;

it('normalizes csv staff sheets into importable rows', function () {
    $file = UploadedFile::fake()->createWithContent(
        'staff.csv',
        <<<CSV
        Name,EmployeeID,FatherName,Gender,DOB,Post,Subject,Date Of Joining,Address,Aadhar No,PAN No,Mobile No,Blood Group
        AMIT PAYAL,JRSR20233404,BHAN SINGH,M,22-05-1996,Teacher,English,06/10/2023,Village,111122223333,ABCDE1234F,9876543210,O+

        PINTU,,RAM KHILADI,M,20-03-1996,Clerk,,06/06/2023,Indra Colony,,,9999999999,
        CSV,
    );

    $rows = app(StaffSpreadsheetImporter::class)->rows($file);

    expect($rows)->toHaveCount(2)
        ->and($rows[0])->toMatchArray([
            '__row' => 2,
            'name' => 'AMIT PAYAL',
            'employee_id' => 'JRSR20233404',
            'father_name' => 'BHAN SINGH',
            'gender' => 'M',
            'dob' => '22-05-1996',
            'date_of_joining' => '06/10/2023',
            'blood_group' => 'O+',
        ])
        ->and($rows[1])->toMatchArray([
            '__row' => 4,
            'name' => 'PINTU',
            'post' => 'Clerk',
            'mobile_no' => '9999999999',
        ]);
});

it('reads namespaced xlsx staff sheets into importable rows', function () {
    $path = storage_path('framework/testing/staff-import.xlsx');
    @mkdir(dirname($path), 0777, true);

    $archive = new ZipArchive();
    $opened = $archive->open($path, ZipArchive::CREATE | ZipArchive::OVERWRITE);

    expect($opened)->toBeTrue();

    $archive->addFromString(
        '[Content_Types].xml',
        <<<'XML'
        <?xml version="1.0" encoding="UTF-8"?>
        <Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
            <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
            <Default Extension="xml" ContentType="application/xml"/>
            <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
            <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
            <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
        </Types>
        XML,
    );
    $archive->addFromString(
        '_rels/.rels',
        <<<'XML'
        <?xml version="1.0" encoding="UTF-8"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
            <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
        </Relationships>
        XML,
    );
    $archive->addFromString(
        'xl/workbook.xml',
        <<<'XML'
        <?xml version="1.0" encoding="UTF-8"?>
        <workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
            <sheets>
                <sheet name="Sheet1" sheetId="1" r:id="rId1"/>
            </sheets>
        </workbook>
        XML,
    );
    $archive->addFromString(
        'xl/_rels/workbook.xml.rels',
        <<<'XML'
        <?xml version="1.0" encoding="UTF-8"?>
        <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
            <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
        </Relationships>
        XML,
    );
    $archive->addFromString(
        'xl/sharedStrings.xml',
        <<<'XML'
        <?xml version="1.0" encoding="UTF-8"?>
        <sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="4" uniqueCount="4">
            <si><t>Name</t></si>
            <si><t>EmployeeID</t></si>
            <si><t>Post</t></si>
            <si><t>AMIT PAYAL</t></si>
        </sst>
        XML,
    );
    $archive->addFromString(
        'xl/worksheets/sheet1.xml',
        <<<'XML'
        <?xml version="1.0" encoding="UTF-8"?>
        <worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
            <sheetData>
                <row r="1">
                    <c r="A1" t="s"><v>0</v></c>
                    <c r="B1" t="s"><v>1</v></c>
                    <c r="C1" t="s"><v>2</v></c>
                </row>
                <row r="2">
                    <c r="A2" t="s"><v>3</v></c>
                    <c r="B2"><v>JRSR20233404</v></c>
                    <c r="C2"><v>Teacher</v></c>
                </row>
            </sheetData>
        </worksheet>
        XML,
    );
    $archive->close();

    $file = new UploadedFile($path, 'staff.xlsx', null, null, true);

    $rows = app(StaffSpreadsheetImporter::class)->rows($file);

    expect($rows)->toHaveCount(1)
        ->and($rows[0])->toMatchArray([
            '__row' => 2,
            'name' => 'AMIT PAYAL',
            'employee_id' => 'JRSR20233404',
            'post' => 'Teacher',
        ]);
});
