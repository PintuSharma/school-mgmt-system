<?php

namespace Database\Seeders;

use App\Models\Central\PreviousYearPaper;
use Illuminate\Database\Seeder;

class PreviousYearPaperDemoSeeder extends Seeder
{
    public function run(): void
    {
        $papers = [
            [
                'title' => 'Class 10 Science Board Paper',
                'board' => 'Rajasthan State Board',
                'exam_year' => 2025,
                'exam_session' => 'yearly',
                'language' => 'hindi',
                'class_name' => 'Class 10',
                'subject_name' => 'Science',
                'description' => 'Demo previous year science paper for board-practice preview and AI answer generation.',
                'paper_text' => "खंड A\n1. प्रकाश संश्लेषण की परिभाषा लिखिए।\n2. धातु और अधातु में दो अंतर लिखिए।\n\nखंड B\n3. मानव पाचन तंत्र का नामांकित चित्र बनाइए।\n4. ओम के नियम को उदाहरण सहित समझाइए।\n\nखंड C\n5. रासायनिक अभिक्रिया क्या है? दो उदाहरण दीजिए।\n6. अम्ल, क्षार और लवण पर संक्षिप्त टिप्पणी लिखिए।",
                'pdf_file_path' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'is_published' => true,
                'sort_order' => 10,
            ],
            [
                'title' => 'Class 12 Mathematics Half Yearly Paper',
                'board' => 'CBSE',
                'exam_year' => 2024,
                'exam_session' => 'half_yearly',
                'language' => 'english',
                'class_name' => 'Class 12',
                'subject_name' => 'Mathematics',
                'description' => 'Demo CBSE mathematics paper to test board filter, list preview, and solve flow.',
                'paper_text' => "Section A\n1. Evaluate lim x->0 (sin x)/x.\n2. Find the derivative of x^3 + 2x^2 - 5x.\n\nSection B\n3. Solve the system using matrices.\n4. Find the area under the curve y = x^2 from x = 0 to x = 2.\n\nSection C\n5. Prove that the tangent at any point of a circle is perpendicular to the radius through the point of contact.",
                'pdf_file_path' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'is_published' => true,
                'sort_order' => 20,
            ],
            [
                'title' => 'Class 8 English First Term Paper',
                'board' => 'Rajasthan State Board',
                'exam_year' => 2023,
                'exam_session' => 'first_term',
                'language' => 'english',
                'class_name' => 'Class 8',
                'subject_name' => 'English',
                'description' => 'Demo English paper for easy testing of filters, preview tabs, and paid AI unlock messaging.',
                'paper_text' => "Section A: Reading\n1. Read the passage and answer the questions below.\n\nSection B: Writing\n2. Write a short paragraph on your school library.\n\nSection C: Grammar\n3. Fill in the blanks with the correct form of the verb.\n\nSection D: Literature\n4. Answer any two questions from the prescribed lesson.",
                'pdf_file_path' => 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
                'is_published' => true,
                'sort_order' => 30,
            ],
        ];

        foreach ($papers as $paper) {
            PreviousYearPaper::query()->updateOrCreate(
                [
                    'title' => $paper['title'],
                    'board' => $paper['board'],
                    'exam_year' => $paper['exam_year'],
                    'exam_session' => $paper['exam_session'],
                ],
                $paper,
            );
        }
    }
}
