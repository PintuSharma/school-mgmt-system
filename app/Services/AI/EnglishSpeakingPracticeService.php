<?php

namespace App\Services\AI;

use App\Models\Tenant\Student;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class EnglishSpeakingPracticeService
{
    public function configured(): bool
    {
        return filled(config('services.openai.api_key'));
    }

    /**
     * @param array<int, string> $subjectNames
     * @return array{
     *     verdict:string,
     *     feedback:string,
     *     corrected_answer:string,
     *     ideal_answer:string,
     *     ai_reply:string,
     *     subject:string,
     *     next_subject:string,
     *     next_question:string,
     *     mistakes:array<int, string>,
     *     scores:array{pronunciation:int,fluency:int,grammar:int,confidence:int}
     * }
     */
    public function reviewAnswer(
        Student $student,
        string $question,
        string $answer,
        array $subjectNames = [],
        ?string $currentSubject = null,
    ): array
    {
        if (! $this->configured()) {
            throw new RuntimeException('AI speaking practice is not configured yet.');
        }

        $allowedSubjects = array_values(array_unique(array_filter(array_map(
            static fn ($subject): string => trim((string) $subject),
            $subjectNames,
        ))));

        if ($allowedSubjects === []) {
            $allowedSubjects = ['English', 'Mathematics', 'Science', 'Social Science'];
        }

        $response = Http::withToken((string) config('services.openai.api_key'))
            ->acceptJson()
            ->timeout(90)
            ->post('https://api.openai.com/v1/responses', [
                'model' => config('services.openai.model', 'gpt-4.1-mini'),
                'instructions' => 'You are a friendly spoken Q&A tutor for school students. Ask only academic questions suitable for the student class and only from the allowed school subjects. Review the student answer gently, identify the main mistakes, provide a short corrected answer and a short ideal answer, encourage the student, and then ask one new academic question from the allowed subjects. Return strict JSON only with keys: verdict, feedback, corrected_answer, ideal_answer, ai_reply, subject, next_subject, next_question, mistakes, scores. verdict must be either "correct" or "needs_improvement". mistakes must be an array with 0 to 3 short student-friendly bullet texts. subject and next_subject must be from the allowed subjects when possible. scores must include pronunciation, fluency, grammar, confidence as integers from 1 to 10. Keep the tone supportive, concise, and easy for a school student.',
                'input' => [
                    [
                        'role' => 'user',
                        'content' => [
                            [
                                'type' => 'input_text',
                                'text' => implode("\n", [
                                    'Student name: '.($student->first_name ?: 'Student'),
                                    'Class: '.($student->schoolClass?->name_en ?: $student->schoolClass?->name ?: 'Unknown'),
                                    'Allowed subjects: '.implode(', ', $allowedSubjects),
                                    'Current subject: '.($currentSubject ?: 'Not specified'),
                                    'Question: '.$question,
                                    'Student answer: '.$answer,
                                ]),
                            ],
                        ],
                    ],
                ],
            ])
            ->throw()
            ->json();

        $outputText = trim((string) data_get($response, 'output_text', ''));

        if ($outputText === '') {
            throw new RuntimeException('AI speaking review could not be generated right now.');
        }

        $decoded = json_decode($outputText, true);

        if (! is_array($decoded)) {
            throw new RuntimeException('AI speaking review returned an invalid response.');
        }

        $mistakes = array_values(array_filter(array_map(
            static fn ($mistake): string => trim((string) $mistake),
            is_array($decoded['mistakes'] ?? null) ? $decoded['mistakes'] : [],
        )));

        return [
            'verdict' => (string) ($decoded['verdict'] ?? 'needs_improvement'),
            'feedback' => (string) ($decoded['feedback'] ?? 'Try again with a clearer and longer answer.'),
            'corrected_answer' => (string) ($decoded['corrected_answer'] ?? $answer),
            'ideal_answer' => (string) ($decoded['ideal_answer'] ?? $answer),
            'ai_reply' => (string) ($decoded['ai_reply'] ?? 'Nice try. Let us keep practising.'),
            'subject' => (string) ($decoded['subject'] ?? ($currentSubject ?: $allowedSubjects[0])),
            'next_subject' => (string) ($decoded['next_subject'] ?? ($decoded['subject'] ?? ($currentSubject ?: $allowedSubjects[0]))),
            'next_question' => (string) ($decoded['next_question'] ?? 'Can you say that again in a better sentence?'),
            'mistakes' => array_slice($mistakes, 0, 3),
            'scores' => [
                'pronunciation' => max(1, min(10, (int) data_get($decoded, 'scores.pronunciation', 6))),
                'fluency' => max(1, min(10, (int) data_get($decoded, 'scores.fluency', 6))),
                'grammar' => max(1, min(10, (int) data_get($decoded, 'scores.grammar', 6))),
                'confidence' => max(1, min(10, (int) data_get($decoded, 'scores.confidence', 6))),
            ],
        ];
    }
}
