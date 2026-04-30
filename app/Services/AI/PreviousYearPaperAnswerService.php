<?php

namespace App\Services\AI;

use App\Models\Central\PreviousYearPaper;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class PreviousYearPaperAnswerService
{
    public function configured(): bool
    {
        return filled(config('services.openai.api_key'));
    }

    /**
     * @return array{answer:string, language:string, model:string}
     */
    public function generateAnswers(PreviousYearPaper $paper, string $targetLanguage): array
    {
        if (! $this->configured()) {
            throw new RuntimeException('AI answer service is not configured yet.');
        }

        $resolvedLanguage = match ($targetLanguage) {
            'english' => 'English',
            'hindi' => 'Hindi',
            default => $paper->language === 'hindi' ? 'Hindi' : 'English',
        };

        $response = Http::withToken((string) config('services.openai.api_key'))
            ->acceptJson()
            ->timeout(90)
            ->post('https://api.openai.com/v1/responses', [
                'model' => config('services.openai.model', 'gpt-4.1-mini'),
                'instructions' => 'You are a school exam answer assistant. Generate clear, student-friendly answers for the supplied previous year question paper. Preserve question numbering when possible. If the paper language is Hindi, answer naturally in Hindi. If the requested language is English, answer in English. Do not mention policies, APIs, or internal reasoning.',
                'input' => [
                    [
                        'role' => 'user',
                        'content' => [
                            [
                                'type' => 'input_text',
                                'text' => implode("\n\n", array_filter([
                                    'Paper title: '.$paper->title,
                                    'Board: '.$paper->board,
                                    'Year: '.$paper->exam_year,
                                    'Session: '.str_replace('_', ' ', $paper->exam_session),
                                    'Subject: '.($paper->subject_name ?: 'Not specified'),
                                    'Requested answer language: '.$resolvedLanguage,
                                    'Paper content:',
                                    $paper->paper_text,
                                ])),
                            ],
                        ],
                    ],
                ],
            ])
            ->throw()
            ->json();

        $answer = trim((string) data_get($response, 'output_text', ''));

        if ($answer === '') {
            throw new RuntimeException('AI answer could not be generated right now.');
        }

        return [
            'answer' => $answer,
            'language' => strtolower($resolvedLanguage),
            'model' => (string) config('services.openai.model', 'gpt-4.1-mini'),
        ];
    }
}
