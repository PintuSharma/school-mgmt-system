<?php

namespace Database\Seeders;

use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Timetable;
use App\Models\Tenant\User;
use Illuminate\Database\Seeder;

class TenantDemoTimetableSeeder extends Seeder
{
    public function run(): void
    {
        $creator = User::query()->orderBy('id')->first();
        $classes = collect($this->classes())
            ->mapWithKeys(function (array $class): array {
                $model = SchoolClass::query()->firstOrCreate(
                    [
                        'name_en' => $class['name_en'],
                        'section_en' => $class['section_en'],
                    ],
                    [
                        'name' => $class['name_en'],
                        'name_hi' => $class['name_hi'],
                        'section' => $class['section_en'],
                        'section_hi' => $class['section_hi'],
                        'grade' => $class['grade_en'],
                        'grade_en' => $class['grade_en'],
                        'grade_hi' => $class['grade_hi'],
                        'teacher_id' => null,
                    ],
                );

                return [$class['key'] => $model];
            });

        $teachers = collect($this->teachers())
            ->mapWithKeys(function (array $teacher): array {
                $model = Staff::query()->updateOrCreate(
                    [
                        'employee_id' => $teacher['employee_id'],
                    ],
                    [
                        'name' => $teacher['name'],
                        'post' => 'Teacher',
                        'subject' => $teacher['subject'],
                        'mobile_no' => $teacher['mobile_no'],
                        'email' => $teacher['email'],
                    ],
                );

                return [$teacher['code'] => $model];
            });

        $periods = [
            ['number' => 1, 'label_en' => 'Period 1', 'label_hi' => 'पीरियड 1', 'start_time' => '08:00', 'end_time' => '08:40'],
            ['number' => 2, 'label_en' => 'Period 2', 'label_hi' => 'पीरियड 2', 'start_time' => '08:40', 'end_time' => '09:20'],
            ['number' => 3, 'label_en' => 'Period 3', 'label_hi' => 'पीरियड 3', 'start_time' => '09:20', 'end_time' => '10:00'],
            ['number' => 4, 'label_en' => 'Period 4', 'label_hi' => 'पीरियड 4', 'start_time' => '10:00', 'end_time' => '10:40'],
            ['number' => 5, 'label_en' => 'Period 5', 'label_hi' => 'पीरियड 5', 'start_time' => '11:00', 'end_time' => '11:40'],
            ['number' => 6, 'label_en' => 'Period 6', 'label_hi' => 'पीरियड 6', 'start_time' => '11:40', 'end_time' => '12:20'],
            ['number' => 7, 'label_en' => 'Period 7', 'label_hi' => 'पीरियड 7', 'start_time' => '12:20', 'end_time' => '13:00'],
            ['number' => 8, 'label_en' => 'Period 8', 'label_hi' => 'पीरियड 8', 'start_time' => '13:00', 'end_time' => '13:40'],
        ];

        $timetable = Timetable::query()->updateOrCreate(
            [
                'title_en' => 'Time Division Cycle 2025-26 Saturday',
            ],
            [
                'title' => 'समय विभाजन चक्र 2025-26 शनिवार',
                'title_hi' => 'समय विभाजन चक्र 2025-26 शनिवार',
                'language_mode' => 'bilingual',
                'academic_session' => '2025-26',
                'days' => [
                    [
                        'key' => 'saturday',
                        'label_en' => 'Saturday',
                        'label_hi' => 'शनिवार',
                    ],
                ],
                'periods' => $periods,
                'created_by' => $creator?->id,
                'updated_by' => $creator?->id,
            ],
        );

        $timetable->entries()->delete();

        $sortOrder = 1;
        foreach ($this->scheduleMatrix() as $classKey => $lessons) {
            /** @var SchoolClass|null $class */
            $class = $classes->get($classKey);

            if (! $class) {
                continue;
            }

            foreach ($lessons as $periodNumber => $lesson) {
                $teacher = $teachers->get($lesson['teacher_code']);
                $period = collect($periods)->firstWhere('number', $periodNumber);

                $timetable->entries()->create([
                    'class_id' => $class->id,
                    'class_label' => $this->classLabel($class, 'en'),
                    'class_label_en' => $this->classLabel($class, 'en'),
                    'class_label_hi' => $this->classLabel($class, 'hi'),
                    'day_key' => 'saturday',
                    'day_label_en' => 'Saturday',
                    'day_label_hi' => 'शनिवार',
                    'period_number' => $periodNumber,
                    'period_label_en' => $period['label_en'],
                    'period_label_hi' => $period['label_hi'],
                    'start_time' => $period['start_time'],
                    'end_time' => $period['end_time'],
                    'subject_id' => null,
                    'subject_label' => $lesson['subject_hi'],
                    'subject_label_en' => $lesson['subject_en'],
                    'subject_label_hi' => $lesson['subject_hi'],
                    'teacher_id' => $teacher?->id,
                    'teacher_label' => $lesson['teacher_code'],
                    'teacher_label_en' => $lesson['teacher_code'],
                    'teacher_label_hi' => $lesson['teacher_code'],
                    'notes_en' => $lesson['note_en'] ?? null,
                    'notes_hi' => $lesson['note_hi'] ?? null,
                    'sort_order' => $sortOrder++,
                ]);
            }
        }
    }

    protected function classLabel(SchoolClass $class, string $language = 'en'): string
    {
        $name = $language === 'hi'
            ? ($class->name_hi ?: $class->name_en ?: $class->name)
            : ($class->name_en ?: $class->name_hi ?: $class->name);
        $section = $language === 'hi'
            ? ($class->section_hi ?: $class->section_en ?: $class->section)
            : ($class->section_en ?: $class->section_hi ?: $class->section);

        return collect([$name, $section])->filter()->join(' ');
    }

    /**
     * @return array<int, array{key: string, name_en: string, name_hi: string, section_en: string|null, section_hi: string|null, grade_en: string, grade_hi: string}>
     */
    protected function classes(): array
    {
        return [
            ['key' => '1', 'name_en' => 'I', 'name_hi' => 'I', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['key' => '2', 'name_en' => 'II', 'name_hi' => 'II', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['key' => '3', 'name_en' => 'III', 'name_hi' => 'III', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['key' => '4', 'name_en' => 'IV', 'name_hi' => 'IV', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['key' => '5', 'name_en' => 'V', 'name_hi' => 'V', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Primary', 'grade_hi' => 'प्राथमिक'],
            ['key' => '6', 'name_en' => 'VI', 'name_hi' => 'VI', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Middle', 'grade_hi' => 'मिडिल'],
            ['key' => '7', 'name_en' => 'VII', 'name_hi' => 'VII', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Middle', 'grade_hi' => 'मिडिल'],
            ['key' => '8', 'name_en' => 'VIII', 'name_hi' => 'VIII', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Middle', 'grade_hi' => 'मिडिल'],
            ['key' => '9A', 'name_en' => 'IX', 'name_hi' => 'IX', 'section_en' => 'A', 'section_hi' => 'A', 'grade_en' => 'Secondary', 'grade_hi' => 'माध्यमिक'],
            ['key' => '9B', 'name_en' => 'IX', 'name_hi' => 'IX', 'section_en' => 'B', 'section_hi' => 'B', 'grade_en' => 'Secondary', 'grade_hi' => 'माध्यमिक'],
            ['key' => '10', 'name_en' => 'X', 'name_hi' => 'X', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Secondary', 'grade_hi' => 'माध्यमिक'],
            ['key' => '11', 'name_en' => 'XI', 'name_hi' => 'XI', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Senior Secondary', 'grade_hi' => 'उच्च माध्यमिक'],
            ['key' => '12', 'name_en' => 'XII', 'name_hi' => 'XII', 'section_en' => null, 'section_hi' => null, 'grade_en' => 'Senior Secondary', 'grade_hi' => 'उच्च माध्यमिक'],
        ];
    }

    /**
     * @return array<int, array{employee_id: string, code: string, name: string, subject: string, email: string, mobile_no: string}>
     */
    protected function teachers(): array
    {
        return [
            ['employee_id' => 'TT-LXM', 'code' => 'LXM', 'name' => 'Laxmi Parihar', 'subject' => 'Hindi', 'email' => 'lxm@demo-school.test', 'mobile_no' => '9000000001'],
            ['employee_id' => 'TT-DR', 'code' => 'DR', 'name' => 'Daya Ram', 'subject' => 'English / Reading', 'email' => 'dr@demo-school.test', 'mobile_no' => '9000000002'],
            ['employee_id' => 'TT-NR', 'code' => 'NR', 'name' => 'Narayan Ram', 'subject' => 'EVS', 'email' => 'nr@demo-school.test', 'mobile_no' => '9000000003'],
            ['employee_id' => 'TT-VSM', 'code' => 'VSM', 'name' => 'Vijay Singh Meena', 'subject' => 'Math / Science', 'email' => 'vsm@demo-school.test', 'mobile_no' => '9000000004'],
            ['employee_id' => 'TT-S', 'code' => 'S', 'name' => 'Suman', 'subject' => 'Hindi / Vocational', 'email' => 's@demo-school.test', 'mobile_no' => '9000000005'],
            ['employee_id' => 'TT-P', 'code' => 'P', 'name' => 'Pintu', 'subject' => 'Computer', 'email' => 'p@demo-school.test', 'mobile_no' => '9000000006'],
            ['employee_id' => 'TT-RJ', 'code' => 'RJ', 'name' => 'Rajesh Kumar', 'subject' => 'Social Science', 'email' => 'rj@demo-school.test', 'mobile_no' => '9000000007'],
            ['employee_id' => 'TT-AP', 'code' => 'AP', 'name' => 'Amit Patawa', 'subject' => 'English', 'email' => 'ap@demo-school.test', 'mobile_no' => '9000000008'],
            ['employee_id' => 'TT-MN', 'code' => 'MN', 'name' => 'Mamta Nagar', 'subject' => 'Sanskrit / Polity', 'email' => 'mn@demo-school.test', 'mobile_no' => '9000000009'],
            ['employee_id' => 'TT-MK', 'code' => 'MK', 'name' => 'Mahesh Kumar', 'subject' => 'Science', 'email' => 'mk@demo-school.test', 'mobile_no' => '9000000010'],
            ['employee_id' => 'TT-JK', 'code' => 'JK', 'name' => 'Jitendra Kumar', 'subject' => 'Math / English', 'email' => 'jk@demo-school.test', 'mobile_no' => '9000000011'],
            ['employee_id' => 'TT-RDK', 'code' => 'RDK', 'name' => 'Radheshyam Kumari', 'subject' => 'Hindi', 'email' => 'rdk@demo-school.test', 'mobile_no' => '9000000012'],
            ['employee_id' => 'TT-RK', 'code' => 'RK', 'name' => 'Rajendra Kumar', 'subject' => 'History', 'email' => 'rk@demo-school.test', 'mobile_no' => '9000000013'],
            ['employee_id' => 'TT-KRG', 'code' => 'KRG', 'name' => 'Karnaram Gurjar', 'subject' => 'Political Science', 'email' => 'krg@demo-school.test', 'mobile_no' => '9000000014'],
        ];
    }

    /**
     * @return array<string, array<int, array{subject_en: string, subject_hi: string, teacher_code: string, note_en?: string, note_hi?: string}>>
     */
    protected function scheduleMatrix(): array
    {
        return [
            '1' => [
                1 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                2 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                3 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'DR'],
                4 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'DR'],
                5 => ['subject_en' => 'Environment 1-6', 'subject_hi' => 'पर्यावरण 1-6', 'teacher_code' => 'NR'],
                6 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'NR'],
                7 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'VSM'],
                8 => ['subject_en' => 'Reading Work 1-6', 'subject_hi' => 'वाचन / गृह कार्य 1-6', 'teacher_code' => 'LXM'],
            ],
            '2' => [
                1 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                2 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                3 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'DR'],
                4 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'DR'],
                5 => ['subject_en' => 'Environment 1-6', 'subject_hi' => 'पर्यावरण 1-6', 'teacher_code' => 'NR'],
                6 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'NR'],
                7 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'VSM'],
                8 => ['subject_en' => 'Reading Work 1-6', 'subject_hi' => 'वाचन / गृह कार्य 1-6', 'teacher_code' => 'LXM'],
            ],
            '3' => [
                1 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'DR'],
                2 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'DR'],
                3 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                4 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                5 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'S'],
                6 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'VSM'],
                7 => ['subject_en' => 'Craft Activity', 'subject_hi' => 'कार्यात्मक / कलाकृति', 'teacher_code' => 'DR'],
                8 => ['subject_en' => 'Reading Work 1-6', 'subject_hi' => 'वाचन / गृह कार्य 1-6', 'teacher_code' => 'LXM'],
            ],
            '4' => [
                1 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'DR'],
                2 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'DR'],
                3 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                4 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'LXM'],
                5 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'S'],
                6 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'VSM'],
                7 => ['subject_en' => 'Craft Activity', 'subject_hi' => 'कार्यात्मक / कलाकृति', 'teacher_code' => 'DR'],
                8 => ['subject_en' => 'Reading Work 1-6', 'subject_hi' => 'वाचन / गृह कार्य 1-6', 'teacher_code' => 'LXM'],
            ],
            '5' => [
                1 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'DR'],
                2 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'DR'],
                3 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'S'],
                4 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'S'],
                5 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'DR'],
                6 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'DR'],
                7 => ['subject_en' => 'Environment 1-6', 'subject_hi' => 'पर्यावरण 1-6', 'teacher_code' => 'NR'],
                8 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'VSM'],
            ],
            '6' => [
                1 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'VSM'],
                2 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'VSM'],
                3 => ['subject_en' => 'Sanskrit 1-6', 'subject_hi' => 'संस्कृत 1-6', 'teacher_code' => 'MN'],
                4 => ['subject_en' => 'Science 1-6', 'subject_hi' => 'विज्ञान 1-6', 'teacher_code' => 'VSM'],
                5 => ['subject_en' => 'Mathematics 1-4 / Computer 5-6', 'subject_hi' => 'गणित 1-4 / कम्प्यूटर 5-6', 'teacher_code' => 'P'],
                6 => ['subject_en' => 'Social Science 1-6', 'subject_hi' => 'सामाजिक विज्ञान 1-6', 'teacher_code' => 'RJ'],
                7 => ['subject_en' => 'Craft / Art', 'subject_hi' => 'कार्यकुशल / कला', 'teacher_code' => 'RJ'],
                8 => ['subject_en' => 'English 1-3 / Drawing 4-6', 'subject_hi' => 'अंग्रेजी 1-3 / चित्रकला 4-6', 'teacher_code' => 'AP'],
            ],
            '7' => [
                1 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'VSM'],
                2 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'VSM'],
                3 => ['subject_en' => 'Mathematics 1-4 / Computer 5-6', 'subject_hi' => 'गणित 1-4 / कम्प्यूटर 5-6', 'teacher_code' => 'P'],
                4 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'AP'],
                5 => ['subject_en' => 'Science 1-6', 'subject_hi' => 'विज्ञान 1-6', 'teacher_code' => 'MK'],
                6 => ['subject_en' => 'Sanskrit 1-6', 'subject_hi' => 'संस्कृत 1-6', 'teacher_code' => 'MN'],
                7 => ['subject_en' => 'Drawing 1-4', 'subject_hi' => 'चित्रकला 1-4', 'teacher_code' => 'S'],
                8 => ['subject_en' => 'Social Science 1-6', 'subject_hi' => 'सामाजिक विज्ञान 1-6', 'teacher_code' => 'RJ'],
            ],
            '8' => [
                1 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'VSM'],
                2 => ['subject_en' => 'Oral Reading Fluency', 'subject_hi' => 'ओरल रीडिंग फ्लुएंसी', 'teacher_code' => 'VSM'],
                3 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'VSM'],
                4 => ['subject_en' => 'Science 1-6', 'subject_hi' => 'विज्ञान 1-6', 'teacher_code' => 'MK'],
                5 => ['subject_en' => 'Social Science 1-6', 'subject_hi' => 'सामाजिक विज्ञान 1-6', 'teacher_code' => 'RJ'],
                6 => ['subject_en' => 'Mathematics 1-4 / Computer 5-6', 'subject_hi' => 'गणित 1-4 / कम्प्यूटर 5-6', 'teacher_code' => 'P'],
                7 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'AP'],
                8 => ['subject_en' => 'Sanskrit 1-6', 'subject_hi' => 'संस्कृत 1-6', 'teacher_code' => 'MN'],
            ],
            '9A' => [
                1 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'JK'],
                2 => ['subject_en' => 'Science 1-6', 'subject_hi' => 'विज्ञान 1-6', 'teacher_code' => 'RJ'],
                3 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'AP'],
                4 => ['subject_en' => 'Sanskrit 1-5 / Civics 6', 'subject_hi' => 'संस्कृत 1-5 / राज.अध्ययन 6', 'teacher_code' => 'MN'],
                5 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'RDK'],
                6 => ['subject_en' => 'Social Science 1-6', 'subject_hi' => 'सामाजिक विज्ञान 1-6', 'teacher_code' => 'KRG'],
                7 => ['subject_en' => 'Mathematics 1-4 / Computer 5-6', 'subject_hi' => 'गणित 1-4 / कम्प्यूटर 5-6', 'teacher_code' => 'P'],
                8 => ['subject_en' => 'Vocational Education 1-6', 'subject_hi' => 'व्यावसायिक शिक्षा 1-6', 'teacher_code' => 'S'],
            ],
            '9B' => [
                1 => ['subject_en' => 'Social Science 1-6', 'subject_hi' => 'सामाजिक विज्ञान 1-6', 'teacher_code' => 'RK'],
                2 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'AP'],
                3 => ['subject_en' => 'Science 1-6', 'subject_hi' => 'विज्ञान 1-6', 'teacher_code' => 'RJ'],
                4 => ['subject_en' => 'Mathematics 1-4 / Computer 5-6', 'subject_hi' => 'गणित 1-4 / कम्प्यूटर 5-6', 'teacher_code' => 'P'],
                5 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'JK'],
                6 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'RDK'],
                7 => ['subject_en' => 'Sanskrit 1-5 / Civics 6', 'subject_hi' => 'संस्कृत 1-5 / राज.अध्ययन 6', 'teacher_code' => 'MN'],
                8 => ['subject_en' => 'Vocational Education 1-6', 'subject_hi' => 'व्यावसायिक शिक्षा 1-6', 'teacher_code' => 'S'],
            ],
            '10' => [
                1 => ['subject_en' => 'Social Science 1-6', 'subject_hi' => 'सामाजिक विज्ञान 1-6', 'teacher_code' => 'KRG'],
                2 => ['subject_en' => 'Mathematics 1-6', 'subject_hi' => 'गणित 1-6', 'teacher_code' => 'JK'],
                3 => ['subject_en' => 'Hindi 1-6', 'subject_hi' => 'हिंदी 1-6', 'teacher_code' => 'RDK'],
                4 => ['subject_en' => 'Science 1-6', 'subject_hi' => 'विज्ञान 1-6', 'teacher_code' => 'RJ'],
                5 => ['subject_en' => 'Sanskrit 1-4 / Civics 5-6', 'subject_hi' => 'संस्कृत 1-4 / राज.अध्ययन 5-6', 'teacher_code' => 'MN'],
                6 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'JK'],
                7 => ['subject_en' => 'Drawing 1-4 / Vocational 5-6', 'subject_hi' => 'चित्रकला 1-4 / व्यावसायिक शिक्षा 5-6', 'teacher_code' => 'MK'],
                8 => ['subject_en' => 'Mathematics 1-4 / Computer 5-6', 'subject_hi' => 'गणित 1-4 / कम्प्यूटर 5-6', 'teacher_code' => 'P'],
            ],
            '11' => [
                1 => ['subject_en' => 'Hindi Literature 1-6', 'subject_hi' => 'हिंदी साहित्य 1-6', 'teacher_code' => 'RK'],
                2 => ['subject_en' => 'Hindi Literature 1-4 / Vocational 5-6', 'subject_hi' => 'हिंदी साहित्य 1-4 / व्यावसायिक शिक्षा 5-6', 'teacher_code' => 'RK'],
                3 => ['subject_en' => 'Political Science 1-6', 'subject_hi' => 'राज.वि. 1-6', 'teacher_code' => 'KRG'],
                4 => ['subject_en' => 'Political Science 1-5 / Life Skills 6', 'subject_hi' => 'राज.वि. 1-5 / जीवन कौशल 6', 'teacher_code' => 'KRG'],
                5 => ['subject_en' => 'History 1-6', 'subject_hi' => 'इतिहास 1-6', 'teacher_code' => 'RK'],
                6 => ['subject_en' => 'History 1-4 / India Study 5-6', 'subject_hi' => 'इतिहास 1-4 / भारत अध्ययन 5-6', 'teacher_code' => 'RK'],
                7 => ['subject_en' => 'Hindi Core 1-6', 'subject_hi' => 'हिंदी अनिवार्य 1-6', 'teacher_code' => 'RDK'],
                8 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'JK'],
            ],
            '12' => [
                1 => ['subject_en' => 'Hindi Core 1-6', 'subject_hi' => 'हिंदी अनिवार्य 1-6', 'teacher_code' => 'RDK'],
                2 => ['subject_en' => 'History 1-6', 'subject_hi' => 'इतिहास 1-6', 'teacher_code' => 'RK'],
                3 => ['subject_en' => 'History 1-5 / India Study 6', 'subject_hi' => 'इतिहास 1-5 / भारत अध्ययन 6', 'teacher_code' => 'RK'],
                4 => ['subject_en' => 'English 1-6', 'subject_hi' => 'अंग्रेजी 1-6', 'teacher_code' => 'JK'],
                5 => ['subject_en' => 'Hindi Literature 1-6', 'subject_hi' => 'हिंदी साहित्य 1-6', 'teacher_code' => 'RK'],
                6 => ['subject_en' => 'Hindi Literature 1-5 / Vocational 6', 'subject_hi' => 'हिंदी साहित्य 1-5 / व्यावसायिक शिक्षा 6', 'teacher_code' => 'RK'],
                7 => ['subject_en' => 'Political Science 1-6', 'subject_hi' => 'राज.वि. 1-6', 'teacher_code' => 'KRG'],
                8 => ['subject_en' => 'Political Science 1-5 / Life Skills 6', 'subject_hi' => 'राज.वि. 1-5 / जीवन कौशल 6', 'teacher_code' => 'KRG'],
            ],
        ];
    }
}
