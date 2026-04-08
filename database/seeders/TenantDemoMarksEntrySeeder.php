<?php

namespace Database\Seeders;

use App\Models\Tenant\MarkAssessment;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Student;
use App\Models\Tenant\StudentMark;
use App\Models\Tenant\Subject;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class TenantDemoMarksEntrySeeder extends Seeder
{
    public function run(): void
    {
        $class11 = $this->findOrCreateClass('11', 'उच्च माध्यमिक');
        $class12 = $this->findOrCreateClass('12', 'उच्च माध्यमिक');

        $subjects = collect([
            $this->upsertSubject($class12->id, [
                'name_en' => 'Compulsory Hindi',
                'name_hi' => 'हिंदी अनिवार्य',
                'code_en' => 'H',
                'code_hi' => 'हिं',
                'stream' => 'all',
                'pattern_name_en' => null,
                'pattern_name_hi' => null,
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 10,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Compulsory English',
                'name_hi' => 'अंग्रेजी अनिवार्य',
                'code_en' => 'E',
                'code_hi' => 'अं',
                'stream' => 'all',
                'pattern_name_en' => null,
                'pattern_name_hi' => null,
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 20,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Political Science',
                'name_hi' => 'राजनीति विज्ञान',
                'code_en' => 'POL',
                'code_hi' => 'राज',
                'stream' => 'arts',
                'pattern_name_en' => 'Arts Main',
                'pattern_name_hi' => 'कला मुख्य',
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 30,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'History',
                'name_hi' => 'इतिहास',
                'code_en' => 'HIS',
                'code_hi' => 'इति',
                'stream' => 'arts',
                'pattern_name_en' => 'Arts Main',
                'pattern_name_hi' => 'कला मुख्य',
                'subject_type' => 'optional',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 40,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Hindi Literature',
                'name_hi' => 'हिंदी साहित्य',
                'code_en' => 'HL',
                'code_hi' => 'हिंसा',
                'stream' => 'arts',
                'pattern_name_en' => 'Arts Main',
                'pattern_name_hi' => 'कला मुख्य',
                'subject_type' => 'optional',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 50,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Accountancy',
                'name_hi' => 'लेखाशास्त्र',
                'code_en' => 'ACC',
                'code_hi' => 'लेखा',
                'stream' => 'commerce',
                'pattern_name_en' => 'Commerce Main',
                'pattern_name_hi' => 'वाणिज्य मुख्य',
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 30,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Business Studies',
                'name_hi' => 'व्यवसाय अध्ययन',
                'code_en' => 'BST',
                'code_hi' => 'व्यअ',
                'stream' => 'commerce',
                'pattern_name_en' => 'Commerce Main',
                'pattern_name_hi' => 'वाणिज्य मुख्य',
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 40,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Economics',
                'name_hi' => 'अर्थशास्त्र',
                'code_en' => 'ECO',
                'code_hi' => 'अर्थ',
                'stream' => 'commerce',
                'pattern_name_en' => 'Commerce Main',
                'pattern_name_hi' => 'वाणिज्य मुख्य',
                'subject_type' => 'optional',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 50,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Physics',
                'name_hi' => 'भौतिक विज्ञान',
                'code_en' => 'PHY',
                'code_hi' => 'भौ',
                'stream' => 'science',
                'pattern_name_en' => 'Science Bio',
                'pattern_name_hi' => 'विज्ञान जीव',
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 30,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Chemistry',
                'name_hi' => 'रसायन विज्ञान',
                'code_en' => 'CHE',
                'code_hi' => 'रसा',
                'stream' => 'science',
                'pattern_name_en' => 'Science Bio',
                'pattern_name_hi' => 'विज्ञान जीव',
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 40,
            ]),
            $this->upsertSubject($class12->id, [
                'name_en' => 'Biology',
                'name_hi' => 'जीव विज्ञान',
                'code_en' => 'BIO',
                'code_hi' => 'जीव',
                'stream' => 'science',
                'pattern_name_en' => 'Science Bio',
                'pattern_name_hi' => 'विज्ञान जीव',
                'subject_type' => 'optional',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 50,
            ]),
            $this->upsertSubject($class11->id, [
                'name_en' => 'Political Science',
                'name_hi' => 'राजनीति विज्ञान',
                'code_en' => 'POL11',
                'code_hi' => 'राज11',
                'stream' => 'arts',
                'pattern_name_en' => 'Arts Main',
                'pattern_name_hi' => 'कला मुख्य',
                'subject_type' => 'compulsory',
                'max_marks' => 100,
                'pass_marks' => 33,
                'sort_order' => 30,
            ]),
        ])->keyBy(function (Subject $subject): string {
            return implode('|', [
                $subject->class_id,
                $subject->stream ?? 'all',
                $subject->pattern_name_en ?? 'none',
                $subject->name_en,
            ]);
        });

        $students = collect([
            $this->upsertStudent($class12->id, [
                'first_name' => 'Aarju',
                'last_name' => 'Banu',
                'admission_number' => '1941',
                'class_roll_no' => '1',
                'exam_roll_number' => 'RBSE12001',
                'academic_stream' => 'arts',
                'subject_pattern' => 'Arts Main',
            ]),
            $this->upsertStudent($class12->id, [
                'first_name' => 'Alisa',
                'last_name' => 'Banu',
                'admission_number' => '2272',
                'class_roll_no' => '2',
                'exam_roll_number' => 'RBSE12002',
                'academic_stream' => 'arts',
                'subject_pattern' => 'Arts Main',
            ]),
            $this->upsertStudent($class12->id, [
                'first_name' => 'Rohan',
                'last_name' => 'Sharma',
                'admission_number' => '3301',
                'class_roll_no' => '3',
                'exam_roll_number' => 'RBSE12003',
                'academic_stream' => 'commerce',
                'subject_pattern' => 'Commerce Main',
            ]),
            $this->upsertStudent($class12->id, [
                'first_name' => 'Priya',
                'last_name' => 'Meena',
                'admission_number' => '3302',
                'class_roll_no' => '4',
                'exam_roll_number' => 'RBSE12004',
                'academic_stream' => 'science',
                'subject_pattern' => 'Science Bio',
            ]),
            $this->upsertStudent($class11->id, [
                'first_name' => 'Kajal',
                'last_name' => 'Kumari',
                'admission_number' => '2101',
                'class_roll_no' => '1',
                'exam_roll_number' => 'RBSE11001',
                'academic_stream' => 'arts',
                'subject_pattern' => 'Arts Main',
            ]),
        ])->keyBy('admission_number');

        $firstTerm = MarkAssessment::query()->updateOrCreate(
            [
                'session_label' => '2026-27',
                'name_en' => 'First Term Exam',
            ],
            [
                'name' => 'First Term Exam',
                'name_hi' => 'प्रथम परीक्षण',
                'is_active' => true,
            ],
        );

        $halfYearly = MarkAssessment::query()->updateOrCreate(
            [
                'session_label' => '2026-27',
                'name_en' => 'Half Yearly Exam',
            ],
            [
                'name' => 'Half Yearly Exam',
                'name_hi' => 'अर्द्धवार्षिक परीक्षा',
                'is_active' => true,
            ],
        );

        foreach ($this->markRows() as $row) {
            $student = $students->get($row['admission_number']);

            if (! $student instanceof Student) {
                continue;
            }

            $assessment = $row['assessment'] === 'half_yearly' ? $halfYearly : $firstTerm;

            foreach ($row['subjects'] as $subjectLookup => $marks) {
                $subject = $subjects->get($subjectLookup);

                if (! $subject instanceof Subject) {
                    continue;
                }

                StudentMark::query()->updateOrCreate(
                    [
                        'mark_assessment_id' => $assessment->id,
                        'student_id' => $student->id,
                        'subject_id' => $subject->id,
                    ],
                    [
                        'marks_obtained' => $marks,
                        'max_marks' => $subject->max_marks,
                        'pass_marks' => $subject->pass_marks,
                    ],
                );
            }
        }
    }

    protected function findOrCreateClass(string $name, string $gradeHi): SchoolClass
    {
        return SchoolClass::query()->firstOrCreate(
            [
                'name_en' => $name,
                'section_en' => null,
            ],
            [
                'name' => $name,
                'name_hi' => $name,
                'section' => null,
                'section_hi' => null,
                'grade' => 'Senior Secondary',
                'grade_en' => 'Senior Secondary',
                'grade_hi' => $gradeHi,
                'teacher_id' => null,
            ],
        );
    }

    /**
     * @param  array{name_en:string,name_hi:?string,code_en:?string,code_hi:?string,stream:?string,pattern_name_en:?string,pattern_name_hi:?string,subject_type:string,max_marks:int,pass_marks:int,sort_order:int}  $payload
     */
    protected function upsertSubject(int $classId, array $payload): Subject
    {
        return Subject::query()->updateOrCreate(
            [
                'class_id' => $classId,
                'name_en' => $payload['name_en'],
                'stream' => $payload['stream'],
                'pattern_name_en' => $payload['pattern_name_en'],
            ],
            [
                'name' => $payload['name_en'],
                'name_hi' => $payload['name_hi'],
                'code' => $payload['code_en'],
                'code_en' => $payload['code_en'],
                'code_hi' => $payload['code_hi'],
                'credits' => 3,
                'pattern_name' => $payload['pattern_name_en'],
                'pattern_name_hi' => $payload['pattern_name_hi'],
                'subject_type' => $payload['subject_type'],
                'max_marks' => $payload['max_marks'],
                'pass_marks' => $payload['pass_marks'],
                'sort_order' => $payload['sort_order'],
                'is_active' => true,
            ],
        );
    }

    /**
     * @param  array{first_name:string,last_name:string,admission_number:string,class_roll_no:string,exam_roll_number:string,academic_stream:string,subject_pattern:string}  $payload
     */
    protected function upsertStudent(int $classId, array $payload): Student
    {
        $email = strtolower($payload['first_name'].'.'.$payload['admission_number'].'@school.local');

        return Student::query()->updateOrCreate(
            [
                'admission_number' => $payload['admission_number'],
            ],
            [
                'uuid' => (string) Str::uuid(),
                'first_name' => $payload['first_name'],
                'last_name' => $payload['last_name'],
                'email' => $email,
                'class_id' => $classId,
                'class_roll_no' => $payload['class_roll_no'],
                'exam_roll_number' => $payload['exam_roll_number'],
                'academic_stream' => $payload['academic_stream'],
                'subject_pattern' => $payload['subject_pattern'],
                'is_active' => true,
            ],
        );
    }

    /**
     * @return array<int, array{assessment:string,admission_number:string,subjects:array<string,int>}>
     */
    protected function markRows(): array
    {
        return [
            [
                'assessment' => 'first_term',
                'admission_number' => '1941',
                'subjects' => [
                    '12|all|none|Compulsory Hindi' => 72,
                    '12|all|none|Compulsory English' => 68,
                    '12|arts|Arts Main|Political Science' => 77,
                    '12|arts|Arts Main|History' => 74,
                    '12|arts|Arts Main|Hindi Literature' => 81,
                ],
            ],
            [
                'assessment' => 'first_term',
                'admission_number' => '2272',
                'subjects' => [
                    '12|all|none|Compulsory Hindi' => 75,
                    '12|all|none|Compulsory English' => 71,
                    '12|arts|Arts Main|Political Science' => 80,
                    '12|arts|Arts Main|History' => 76,
                    '12|arts|Arts Main|Hindi Literature' => 79,
                ],
            ],
            [
                'assessment' => 'first_term',
                'admission_number' => '3301',
                'subjects' => [
                    '12|all|none|Compulsory Hindi' => 69,
                    '12|all|none|Compulsory English' => 73,
                    '12|commerce|Commerce Main|Accountancy' => 82,
                    '12|commerce|Commerce Main|Business Studies' => 78,
                    '12|commerce|Commerce Main|Economics' => 74,
                ],
            ],
            [
                'assessment' => 'first_term',
                'admission_number' => '3302',
                'subjects' => [
                    '12|all|none|Compulsory Hindi' => 66,
                    '12|all|none|Compulsory English' => 70,
                    '12|science|Science Bio|Physics' => 83,
                    '12|science|Science Bio|Chemistry' => 79,
                    '12|science|Science Bio|Biology' => 88,
                ],
            ],
            [
                'assessment' => 'half_yearly',
                'admission_number' => '1941',
                'subjects' => [
                    '12|all|none|Compulsory Hindi' => 79,
                    '12|all|none|Compulsory English' => 72,
                    '12|arts|Arts Main|Political Science' => 84,
                    '12|arts|Arts Main|History' => 78,
                    '12|arts|Arts Main|Hindi Literature' => 86,
                ],
            ],
            [
                'assessment' => 'half_yearly',
                'admission_number' => '2101',
                'subjects' => [
                    '11|arts|Arts Main|Political Science' => 73,
                ],
            ],
        ];
    }
}
