<?php

namespace Database\Seeders;

use App\Models\Tenant\Exam;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Subject;
use Illuminate\Database\Seeder;

class TenantDemoExamDatesheetSeeder extends Seeder
{
    public function run(): void
    {
        $classes = collect(range(6, 12))
            ->mapWithKeys(function (int $classNumber): array {
                $class = SchoolClass::query()->firstOrCreate(
                    [
                        'name_en' => (string) $classNumber,
                        'section_en' => null,
                    ],
                    [
                        'name' => (string) $classNumber,
                        'name_hi' => (string) $classNumber,
                        'section' => null,
                        'section_hi' => null,
                        'grade' => $this->gradeEn($classNumber),
                        'grade_en' => $this->gradeEn($classNumber),
                        'grade_hi' => $this->gradeHi($classNumber),
                        'teacher_id' => null,
                    ],
                );

                return [(string) $classNumber => $class];
            });

        foreach ($this->datesheetRows() as $row) {
            foreach ($row['subjects'] as $classNumber => $subjectLabels) {
                $class = $classes->get((string) $classNumber);

                if (! $class) {
                    continue;
                }

                $subject = Subject::query()->updateOrCreate(
                    [
                        'class_id' => $class->id,
                        'name_en' => $subjectLabels['en'],
                    ],
                    [
                        'name' => $subjectLabels['en'],
                        'name_hi' => $subjectLabels['hi'],
                        'code' => 'DEMO-'.$classNumber.'-'.substr(md5($subjectLabels['en']), 0, 6),
                        'code_en' => 'DEMO-'.$classNumber,
                        'code_hi' => 'डेमो-'.$classNumber,
                        'credits' => 3,
                    ],
                );

                Exam::query()->updateOrCreate(
                    [
                        'name' => $row['shift_en'],
                        'type' => 'datesheet',
                        'class_id' => $class->id,
                        'subject_id' => $subject->id,
                        'date' => $row['date'],
                    ],
                    [
                        'max_score' => 80,
                        'pass_score' => 27,
                    ],
                );
            }
        }
    }

    protected function gradeEn(int $classNumber): string
    {
        return match (true) {
            $classNumber <= 8 => 'Middle',
            $classNumber <= 10 => 'Secondary',
            default => 'Senior Secondary',
        };
    }

    protected function gradeHi(int $classNumber): string
    {
        return match (true) {
            $classNumber <= 8 => 'मिडिल',
            $classNumber <= 10 => 'माध्यमिक',
            default => 'उच्च माध्यमिक',
        };
    }

    /**
     * @return array<int, array{date: string, shift_en: string, subjects: array<int, array{en: string, hi: string}>}>
     */
    protected function datesheetRows(): array
    {
        return [
            [
                'date' => '2025-11-20',
                'shift_en' => 'First Shift',
                'subjects' => [
                    6 => ['en' => 'Hindi', 'hi' => 'हिंदी'],
                    7 => ['en' => 'English', 'hi' => 'अंग्रेजी'],
                    8 => ['en' => 'Science', 'hi' => 'विज्ञान'],
                    9 => ['en' => 'English', 'hi' => 'अंग्रेजी'],
                    11 => ['en' => 'Compulsory English', 'hi' => 'अंग्रेजी अनिवार्य'],
                ],
            ],
            [
                'date' => '2025-11-20',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    10 => ['en' => 'English', 'hi' => 'अंग्रेजी'],
                    12 => ['en' => 'Compulsory English', 'hi' => 'अंग्रेजी अनिवार्य'],
                ],
            ],
            [
                'date' => '2025-11-21',
                'shift_en' => 'First Shift',
                'subjects' => [
                    6 => ['en' => 'English', 'hi' => 'अंग्रेजी'],
                    7 => ['en' => 'Hindi', 'hi' => 'हिंदी'],
                    8 => ['en' => 'Social Science', 'hi' => 'सामाजिक विज्ञान'],
                    9 => ['en' => 'Science', 'hi' => 'विज्ञान'],
                    11 => ['en' => 'Compulsory Hindi', 'hi' => 'हिंदी अनिवार्य'],
                ],
            ],
            [
                'date' => '2025-11-21',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    10 => ['en' => 'Science', 'hi' => 'विज्ञान'],
                    12 => ['en' => 'Compulsory Hindi', 'hi' => 'हिंदी अनिवार्य'],
                ],
            ],
            [
                'date' => '2025-11-22',
                'shift_en' => 'First Shift',
                'subjects' => [
                    6 => ['en' => 'Science', 'hi' => 'विज्ञान'],
                    7 => ['en' => 'Social Science', 'hi' => 'सामाजिक विज्ञान'],
                    8 => ['en' => 'Sanskrit', 'hi' => 'संस्कृत'],
                    9 => ['en' => 'Vocational Education', 'hi' => 'व्यावसायिक शिक्षा'],
                    10 => ['en' => 'Vocational Education', 'hi' => 'व्यावसायिक शिक्षा'],
                    11 => ['en' => 'Vocational Education', 'hi' => 'व्यावसायिक शिक्षा'],
                    12 => ['en' => 'Vocational Education', 'hi' => 'व्यावसायिक शिक्षा'],
                ],
            ],
            [
                'date' => '2025-11-24',
                'shift_en' => 'First Shift',
                'subjects' => [
                    6 => ['en' => 'Mathematics', 'hi' => 'गणित'],
                    7 => ['en' => 'Science', 'hi' => 'विज्ञान'],
                    8 => ['en' => 'English', 'hi' => 'अंग्रेजी'],
                    9 => ['en' => 'Social Science', 'hi' => 'सामाजिक विज्ञान'],
                    11 => ['en' => 'History', 'hi' => 'इतिहास'],
                ],
            ],
            [
                'date' => '2025-11-24',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    10 => ['en' => 'Social Science', 'hi' => 'सामाजिक विज्ञान'],
                    12 => ['en' => 'History', 'hi' => 'इतिहास'],
                ],
            ],
            [
                'date' => '2025-11-25',
                'shift_en' => 'First Shift',
                'subjects' => [
                    6 => ['en' => 'Social Science', 'hi' => 'सामाजिक विज्ञान'],
                    7 => ['en' => 'Sanskrit', 'hi' => 'संस्कृत'],
                    8 => ['en' => 'Hindi', 'hi' => 'हिंदी'],
                    9 => ['en' => 'Sanskrit', 'hi' => 'संस्कृत'],
                ],
            ],
            [
                'date' => '2025-11-25',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    10 => ['en' => 'Sanskrit', 'hi' => 'संस्कृत'],
                ],
            ],
            [
                'date' => '2025-11-26',
                'shift_en' => 'First Shift',
                'subjects' => [
                    6 => ['en' => 'Sanskrit', 'hi' => 'संस्कृत'],
                    7 => ['en' => 'Mathematics', 'hi' => 'गणित'],
                    8 => ['en' => 'Mathematics', 'hi' => 'गणित'],
                    9 => ['en' => 'Rajasthan Freedom Movement and Heroic Traditions', 'hi' => 'राजस्थान का स्वतंत्रता आंदोलन एवं शौर्य परम्परा'],
                    11 => ['en' => 'Political Science', 'hi' => 'राजनीति विज्ञान'],
                ],
            ],
            [
                'date' => '2025-11-26',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    10 => ['en' => 'History and Culture of Rajasthan', 'hi' => 'राजस्थान का इतिहास एवं संस्कृति'],
                    12 => ['en' => 'Political Science', 'hi' => 'राजनीति विज्ञान'],
                ],
            ],
            [
                'date' => '2025-11-27',
                'shift_en' => 'First Shift',
                'subjects' => [
                    9 => ['en' => 'Mathematics', 'hi' => 'गणित'],
                ],
            ],
            [
                'date' => '2025-11-27',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    6 => ['en' => 'Hindi Competency Assessment', 'hi' => 'हिंदी दक्षता आकलन'],
                    7 => ['en' => 'English Competency Assessment', 'hi' => 'अंग्रेजी दक्षता आकलन'],
                    8 => ['en' => 'Mathematics Competency Assessment', 'hi' => 'गणित दक्षता आकलन'],
                    10 => ['en' => 'Mathematics', 'hi' => 'गणित'],
                ],
            ],
            [
                'date' => '2025-11-28',
                'shift_en' => 'First Shift',
                'subjects' => [
                    9 => ['en' => 'Health and Physical Education', 'hi' => 'स्वास्थ्य शिक्षा एवं शारीरिक शिक्षा'],
                ],
            ],
            [
                'date' => '2025-11-28',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    6 => ['en' => 'Mathematics Competency Assessment', 'hi' => 'गणित दक्षता आकलन'],
                    7 => ['en' => 'Hindi Competency Assessment', 'hi' => 'हिंदी दक्षता आकलन'],
                    8 => ['en' => 'English Competency Assessment', 'hi' => 'अंग्रेजी दक्षता आकलन'],
                    10 => ['en' => 'Health and Physical Education', 'hi' => 'स्वास्थ्य शिक्षा एवं शारीरिक शिक्षा'],
                ],
            ],
            [
                'date' => '2025-11-29',
                'shift_en' => 'First Shift',
                'subjects' => [
                    9 => ['en' => 'Concepts of Information and Technology', 'hi' => 'सूचना व प्रौद्योगिकी की अवधारणा'],
                    11 => ['en' => 'Golden India After Independence - I', 'hi' => 'आजादी के बाद का स्वर्णिम भारत - I'],
                ],
            ],
            [
                'date' => '2025-11-29',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    6 => ['en' => 'English Competency Assessment', 'hi' => 'अंग्रेजी दक्षता आकलन'],
                    7 => ['en' => 'Mathematics Competency Assessment', 'hi' => 'गणित दक्षता आकलन'],
                    8 => ['en' => 'Hindi Competency Assessment', 'hi' => 'हिंदी दक्षता आकलन'],
                    10 => ['en' => 'Concepts of Information and Technology', 'hi' => 'सूचना व प्रौद्योगिकी की अवधारणा'],
                    12 => ['en' => 'Golden India After Independence - II', 'hi' => 'आजादी के बाद का स्वर्णिम भारत - II'],
                ],
            ],
            [
                'date' => '2025-12-02',
                'shift_en' => 'First Shift',
                'subjects' => [
                    9 => ['en' => 'Hindi', 'hi' => 'हिंदी'],
                    11 => ['en' => 'Hindi Literature', 'hi' => 'हिंदी साहित्य'],
                ],
            ],
            [
                'date' => '2025-12-02',
                'shift_en' => 'Second Shift',
                'subjects' => [
                    10 => ['en' => 'Hindi', 'hi' => 'हिंदी'],
                    12 => ['en' => 'Hindi Literature', 'hi' => 'हिंदी साहित्य'],
                ],
            ],
        ];
    }
}
