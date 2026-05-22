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
     * @return array{
     *     verdict:string,
     *     feedback:string,
     *     corrected_answer:string,
     *     ai_reply:string,
     *     next_question:string,
     *     scores:array{pronunciation:int,fluency:int,grammar:int,confidence:int}
     * }
     */
    public function reviewAnswer(Student $student, string $question, string $answer): array
    {
        if (! $this->configured()) {
            throw new RuntimeException('AI speaking practice is not configured yet.');
        }

        $response = Http::withToken((string) config('services.openai.api_key'))
            ->acceptJson()
            ->timeout(90)
            ->post('https://api.openai.com/v1/responses', [
                'model' => config('services.openai.model', 'gpt-4.1-mini'),
                'instructions' => 'You are a friendly English speaking tutor for school students. Review the student answer, correct the English gently, encourage the student, and ask one simple follow-up question to continue the conversation. Return strict JSON only with keys: verdict, feedback, corrected_answer, ai_reply, next_question, scores. verdict must be either "correct" or "needs_improvement". scores must include pronunciation, fluency, grammar, confidence as integers from 1 to 10. Keep feedback concise, student-friendly, and supportive.',
                'input' => [
                    [
                        'role' => 'user',
                        'content' => [
                            [
                                'type' => 'input_text',
                                'text' => implode("\n", [
                                    'Student name: '.($student->first_name ?: 'Student'),
                                    'Class: '.($student->schoolClass?->name_en ?: $student->schoolClass?->name ?: 'Unknown'),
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

        return [
            'verdict' => (string) ($decoded['verdict'] ?? 'needs_improvement'),
            'feedback' => (string) ($decoded['feedback'] ?? 'Try again with a clearer and longer answer.'),
            'corrected_answer' => (string) ($decoded['corrected_answer'] ?? $answer),
            'ai_reply' => (string) ($decoded['ai_reply'] ?? 'Nice try. Let us keep practising.'),
            'next_question' => (string) ($decoded['next_question'] ?? 'Can you say that again in a better sentence?'),
            'scores' => [
                'pronunciation' => max(1, min(10, (int) data_get($decoded, 'scores.pronunciation', 6))),
                'fluency' => max(1, min(10, (int) data_get($decoded, 'scores.fluency', 6))),
                'grammar' => max(1, min(10, (int) data_get($decoded, 'scores.grammar', 6))),
                'confidence' => max(1, min(10, (int) data_get($decoded, 'scores.confidence', 6))),
            ],
        ];
    }
}
