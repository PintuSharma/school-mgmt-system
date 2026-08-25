<?php

namespace Database\Seeders;

use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Subject;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TenantSubjectSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function (): void {
            $classIdsByName = SchoolClass::query()
                ->get()
                ->groupBy(fn (SchoolClass $class): string => (string) ($class->name_en ?: $class->name))
                ->map(fn ($classes) => $classes->pluck('id')->all());

            foreach ($this->subjectCatalog() as $subjectData) {
                $subject = Subject::query()->updateOrCreate(
                    [
                        'name_en' => $subjectData['name_en'],
                        'stream' => $subjectData['stream'],
                    ],
                    [
                        'name' => $subjectData['name_en'],
                        'name_hi' => $subjectData['name_hi'],
                        'code' => $subjectData['code'],
                        'code_en' => $subjectData['code'],
                        'code_hi' => $subjectData['code_hi'],
                        'credits' => 3,
                        'class_id' => null,
                        'stream' => $subjectData['stream'],
                        'pattern_name' => $subjectData['pattern_name_en'],
                        'pattern_name_en' => $subjectData['pattern_name_en'],
                        'pattern_name_hi' => $subjectData['pattern_name_hi'],
                        'subject_type' => $subjectData['subject_type'],
                        'max_marks' => 100,
                        'pass_marks' => 33,
                        'sort_order' => $subjectData['sort_order'],
                        'is_active' => true,
                    ],
                );

                // Keep one catalog subject per name/stream. Old class-specific
                // subject rows are replaced by class_subject assignments below.
                Subject::query()
                    ->where('name_en', $subjectData['name_en'])
                    ->where('stream', $subjectData['stream'])
                    ->whereKeyNot($subject->id)
                    ->delete();

                $classIds = collect($subjectData['classes'])
                    ->flatMap(fn (string $className): array => $classIdsByName->get($className, []))
                    ->unique()
                    ->values()
                    ->all();

                // sync() writes the actual class_subject pivot and removes
                // stale assignments, while remaining safe to run repeatedly.
                $subject->classes()->sync($classIds);
            }
        });
    }

    /**
     * @return array<int, array{name_en: string, name_hi: string, code: string, code_hi: string, stream: ?string, pattern_name_en: ?string, pattern_name_hi: ?string, subject_type: string, sort_order: int, classes: array<int, string> }>
     */
    protected function subjectCatalog(): array
    {
        return [
            $this->subject('Hindi', 'हिंदी', 'HIN', 'हिं', 10, range(1, 10)),
            $this->subject('English', 'अंग्रेजी', 'ENG', 'अं', 20, range(1, 10)),
            $this->subject('Mathematics', 'गणित', 'MAT', 'गणि', 30, range(1, 10)),
            $this->subject('Environmental Studies', 'पर्यावरण अध्ययन', 'EVS', 'पर्या', 40, range(1, 5)),
            $this->subject('Science', 'विज्ञान', 'SCI', 'विज्ञा', 50, range(6, 10)),
            $this->subject('Social Science', 'सामाजिक विज्ञान', 'SST', 'सास', 60, range(6, 10)),
            $this->subject('Sanskrit', 'संस्कृत', 'SAN', 'सं', 70, range(6, 10), null, null, 'optional'),
            $this->subject('Urdu', 'उर्दू', 'URD', 'उर्दू', 71, range(6, 10), null, null, 'optional'),
            $this->subject('Sindhi', 'सिंधी', 'SIN', 'सिं', 72, range(6, 10), null, null, 'optional'),
            $this->subject('Gujarati', 'गुजराती', 'GUJ', 'गुज', 73, range(6, 10), null, null, 'optional'),
            $this->subject('Punjabi', 'पंजाबी', 'PUN', 'पं', 74, range(6, 10), null, null, 'optional'),

            // These remain available in the catalog but are not assigned by
            // this curriculum unless they appear in the class mapping below.
            $this->subject('Vocational Education', 'व्यावसायिक शिक्षा', 'VOC', 'व्याव', 80, []),
            $this->subject('Life Skills', 'जीवन कौशल', 'LIFE', 'जीवन', 81, []),
            $this->subject('Computer', 'कंप्यूटर', 'COM', 'कंप्यू', 82, []),
            $this->subject('Oral Reading Fluency', 'मौखिक पठन प्रवाह', 'ORF', 'मौपप्र', 83, []),
            $this->subject('Reading / Homework', 'वाचन / गृह कार्य', 'RH', 'वागृका', 84, []),
            $this->subject('Work Experience', 'कार्यानुभव', 'WE', 'कार्या', 85, [1, 2, 3, 4, 5, 9, 10]),
            $this->subject('Art Education', 'कला शिक्षा', 'ART', 'कलाशि', 86, range(1, 8)),
            $this->subject('Physical Education', 'शारीरिक शिक्षा', 'PE', 'शाशि', 87, range(6, 8)),
            $this->subject('Health and Physical Education', 'शारीरिक एवं स्वास्थ्य शिक्षा', 'HPE', 'शाशास्वाशि', 88, [9, 10]),
            $this->subject('S.U.P.W & C.S', 'S.U.P.W & C.S', 'SUPW-CS', 'SUPW-CS', 89, []),
            $this->subject('Information Technology', 'सूचना प्रौद्योगिकी', 'IT', 'सू.प्रौ.', 89, [9, 10], null, null, 'optional'),
            $this->subject('Rajasthan Studies', 'राजस्थान अध्ययन', 'RAJ', 'राजस्था', 90, []),

            $this->subject('Compulsory Hindi', 'हिंदी अनिवार्य', 'HIN-C', 'हिं-अ', 10, [11, 12], 'all', 'Compulsory', 'compulsory'),
            $this->subject('Compulsory English', 'अंग्रेजी अनिवार्य', 'ENG-C', 'अं-अ', 20, [11, 12], 'all', 'Compulsory', 'compulsory'),
            $this->subject('Golden India After Independence', 'आजादी के बाद स्वर्णिम भारत', 'GIAI', 'स्वभा', 91, [], 'all', 'Compulsory', 'compulsory'),

            $this->subject('Physics', 'भौतिक विज्ञान', 'PHY', 'भौति', 30, [11, 12], 'science', 'Science', 'compulsory'),
            $this->subject('Chemistry', 'रसायन विज्ञान', 'CHE', 'रसा', 40, [11, 12], 'science', 'Science', 'compulsory'),
            $this->subject('Biology', 'जीव विज्ञान', 'BIO', 'जीव', 50, [11, 12], 'science', 'Science', 'optional'),
            $this->subject('Mathematics', 'गणित', 'MAT-S', 'गणि', 60, [11, 12], 'science', 'Science', 'optional'),

            $this->subject('History', 'इतिहास', 'HIS', 'इति', 30, [11, 12], 'arts', 'Arts', 'compulsory'),
            $this->subject('Geography', 'भूगोल', 'GEO', 'भूगो', 40, [11, 12], 'arts', 'Arts', 'compulsory'),
            $this->subject('Political Science', 'राजनीति विज्ञान', 'POL', 'राज', 50, [11, 12], 'arts', 'Arts', 'compulsory'),
            $this->subject('Economics', 'अर्थशास्त्र', 'ECO-A', 'अर्थ', 60, [11, 12], 'arts', 'Arts', 'optional'),
            $this->subject('Sociology', 'समाजशास्त्र', 'SOC', 'समाज', 70, [11, 12], 'arts', 'Arts', 'optional'),
            $this->subject('Hindi Literature', 'हिंदी साहित्य', 'HL', 'हिसा', 80, [11, 12], 'arts', 'Arts', 'optional'),

            $this->subject('Accountancy', 'लेखाशास्त्र', 'ACC', 'लेखा', 30, [11, 12], 'commerce', 'Commerce', 'compulsory'),
            $this->subject('Business Studies', 'व्यावसायिक अध्ययन', 'BST', 'व्यव', 40, [11, 12], 'commerce', 'Commerce', 'compulsory'),
            $this->subject('Economics', 'अर्थशास्त्र', 'ECO-C', 'अर्थ', 50, [11, 12], 'commerce', 'Commerce', 'optional'),
        ];
    }

    /**
     * @param array<int, int> $classes
     * @return array{name_en: string, name_hi: string, code: string, code_hi: string, stream: ?string, pattern_name_en: ?string, pattern_name_hi: ?string, subject_type: string, sort_order: int, classes: array<int, string>}
     */
    protected function subject(
        string $name,
        string $nameHi,
        string $code,
        string $codeHi,
        int $sortOrder,
        array $classes,
        ?string $stream = null,
        ?string $patternName = null,
        string $subjectType = 'compulsory',
    ): array
    {
        return [
            'name_en' => $name,
            'name_hi' => $nameHi,
            'code' => $code,
            'code_hi' => $codeHi,
            'stream' => $stream,
            'pattern_name_en' => $patternName,
            'pattern_name_hi' => $patternName === 'Science' ? 'विज्ञान' : ($patternName === 'Arts' ? 'कला' : ($patternName === 'Commerce' ? 'वाणिज्य' : null)),
            'subject_type' => $subjectType,
            'sort_order' => $sortOrder,
            'classes' => array_map(static fn (int $class): string => (string) $class, $classes),
        ];
    }
}
