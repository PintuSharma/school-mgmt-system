<?php

namespace App\Services\Tenant;

use App\Models\Central\VocabularyWord as CentralVocabularyWord;
use App\Models\Tenant\Student;
use App\Models\Tenant\StudentVocabularyAttempt;
use App\Models\Tenant\StudentVocabularyFavorite;
use App\Models\Tenant\StudentVocabularyProgress;
use App\Models\Tenant\VocabularyWord as TenantVocabularyWord;
use Carbon\Carbon;
use Carbon\CarbonInterface;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class StudentVocabularyService
{
    /**
     * @var array<int, string>
     */
    protected array $dailyWordRotation = [
        'curious',
        'diligent',
        'harmony',
        'abundant',
        'resilient',
        'grateful',
        'inspire',
        'journey',
        'encourage',
        'nurture',
    ];

    public function dailyWord(?CarbonInterface $date = null): ?CentralVocabularyWord
    {
        $referenceDate = ($date ?? now())->copy()->startOfDay();
        $term = $this->dailyWordRotation[
            Carbon::create(2026, 1, 1)->diffInDays($referenceDate) % count($this->dailyWordRotation)
        ] ?? null;

        if ($term === null) {
            return null;
        }

        return $this->findOrFetchCentralWord($term);
    }

    /**
     * @return array<string, mixed>
     */
    public function dashboardPreview(Student $student): array
    {
        $today = now()->startOfDay();
        $word = $this->dailyWord($today);
        $tenantWord = $word ? $this->ensureTenantWordShadow($word) : null;
        $summary = $this->summary($student);

        return [
            'daily_word' => $word ? $this->wordPayload($word) : null,
            'streak' => $summary['streak'],
            'leaderboard_rank' => $summary['leaderboard_rank'],
            'total_points' => $summary['total_points'],
            'pending_reviews' => $summary['pending_reviews'],
            'completed_today' => $tenantWord
                ? StudentVocabularyAttempt::query()
                    ->where('student_id', $student->id)
                    ->where('vocabulary_word_id', $tenantWord->id)
                    ->where('challenge_type', 'daily_challenge')
                    ->whereDate('challenge_date', $today->toDateString())
                    ->exists()
                : false,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function pagePayload(Student $student): array
    {
        $today = now()->startOfDay();
        $word = $this->dailyWord($today);
        $tenantWord = $word ? $this->ensureTenantWordShadow($word) : null;
        $summary = $this->summary($student);
        $todayAttempt = $tenantWord
            ? StudentVocabularyAttempt::query()
                ->where('student_id', $student->id)
                ->where('vocabulary_word_id', $tenantWord->id)
                ->where('challenge_type', 'daily_challenge')
                ->whereDate('challenge_date', $today->toDateString())
                ->first()
            : null;

        return [
            'daily_word' => $word ? $this->wordPayload($word, $student) : null,
            'daily_challenge' => [
                'date' => $today->format('d M Y'),
                'attempted' => $todayAttempt !== null,
                'result' => $todayAttempt ? [
                    'selected_option' => $todayAttempt->selected_option,
                    'is_correct' => $todayAttempt->is_correct,
                    'points' => $todayAttempt->points,
                    'answered_at' => $todayAttempt->answered_at?->format('d M Y, h:i A'),
                ] : null,
            ],
            'summary' => $summary,
            'review_queue' => $this->reviewQueue($student),
            'leaderboard' => $this->leaderboard($student),
            'recent_attempts' => $this->recentAttempts($student),
            'favorites' => $this->favorites($student),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public function searchWords(Student $student, string $term, int $limit = 8, string $direction = 'en_to_hi'): array
    {
        $normalized = trim($term);

        if ($normalized === '') {
            return [];
        }

        $results = CentralVocabularyWord::query()
            ->where('is_active', true)
            ->where(function ($query) use ($normalized): void {
                $query
                    ->where('word', 'like', "%{$normalized}%")
                    ->orWhere('meaning_en', 'like', "%{$normalized}%")
                    ->orWhere('meaning_hi', 'like', "%{$normalized}%");
            })
            ->when(
                $direction === 'hi_to_en',
                fn ($query) => $query->orderByRaw('CASE WHEN meaning_hi = ? THEN 0 ELSE 1 END', [$normalized]),
                fn ($query) => $query->orderByRaw('CASE WHEN lower(word) = ? THEN 0 ELSE 1 END', [strtolower($normalized)]),
            )
            ->orderBy('word')
            ->limit($limit)
            ->get()
            ->map(fn (CentralVocabularyWord $word) => $this->wordPayload($word, $student))
            ->values()
            ->all();

        if ($direction === 'hi_to_en') {
            return $results;
        }

        $exactWord = collect($results)->contains(
            fn (array $result): bool => strtolower((string) $result['word']) === strtolower($normalized)
        );

        if (! $exactWord) {
            $fetched = $this->findOrFetchCentralWord($normalized);

            if ($fetched instanceof CentralVocabularyWord) {
                $fetchedPayload = $this->wordPayload($fetched, $student);

                $results = collect([$fetchedPayload])
                    ->merge($results)
                    ->unique('word')
                    ->take($limit)
                    ->values()
                    ->all();
            }
        }

        return $results;
    }

    /**
     * @return array<string, mixed>
     */
    public function submitDailyChallenge(Student $student, string $selectedOption): array
    {
        $today = now()->startOfDay();
        $word = $this->dailyWord($today);

        if (! $word instanceof CentralVocabularyWord) {
            return ['status' => 'error', 'message' => 'No active vocabulary word is available yet.'];
        }

        $tenantWord = $this->ensureTenantWordShadow($word);

        $alreadyAttempted = StudentVocabularyAttempt::query()
            ->where('student_id', $student->id)
            ->where('vocabulary_word_id', $tenantWord->id)
            ->where('challenge_type', 'daily_challenge')
            ->whereDate('challenge_date', $today->toDateString())
            ->exists();

        if ($alreadyAttempted) {
            return ['status' => 'info', 'message' => 'Today\'s vocabulary challenge is already completed. Come back tomorrow for the next word.'];
        }

        $isCorrect = trim($selectedOption) === trim((string) $word->correct_option);

        DB::transaction(function () use ($student, $word, $tenantWord, $today, $selectedOption, $isCorrect): void {
            $progress = StudentVocabularyProgress::query()->firstOrCreate(
                [
                    'student_id' => $student->id,
                    'vocabulary_word_id' => $tenantWord->id,
                ],
                [
                    'next_review_on' => $today->toDateString(),
                ]
            );

            $correctAttempts = (int) ($progress->correct_attempts ?? 0);
            $wrongAttempts = (int) ($progress->wrong_attempts ?? 0);
            $consecutiveCorrect = (int) ($progress->consecutive_correct ?? 0);
            $masteryScore = (int) ($progress->mastery_score ?? 0);

            $progress->correct_attempts = $isCorrect ? $correctAttempts + 1 : $correctAttempts;
            $progress->wrong_attempts = $isCorrect ? $wrongAttempts : $wrongAttempts + 1;
            $progress->consecutive_correct = $isCorrect ? $consecutiveCorrect + 1 : 0;
            $progress->mastery_score = $isCorrect
                ? min(100, $masteryScore + 15)
                : max(0, $masteryScore - 10);
            $progress->review_interval_days = $this->reviewIntervalForConsecutiveCorrect($progress->consecutive_correct);
            $progress->last_reviewed_on = $today->toDateString();
            $progress->last_challenge_on = $today->toDateString();
            $progress->next_review_on = $today->copy()->addDays($progress->review_interval_days)->toDateString();
            $progress->save();

            $streak = $this->calculateStreakFromAttempts(
                StudentVocabularyAttempt::query()
                    ->where('student_id', $student->id)
                    ->where('challenge_type', 'daily_challenge')
                    ->get(['challenge_date', 'is_correct'])
                    ->push(new StudentVocabularyAttempt([
                        'challenge_date' => $today->toDateString(),
                        'is_correct' => $isCorrect,
                    ]))
            );

            StudentVocabularyAttempt::query()->create([
                'student_id' => $student->id,
                'vocabulary_word_id' => $tenantWord->id,
                'challenge_type' => 'daily_challenge',
                'challenge_date' => $today->toDateString(),
                'selected_option' => $selectedOption,
                'is_correct' => $isCorrect,
                'points' => $isCorrect ? (10 + min($streak, 5) * 2) : 1,
                'answered_at' => now(),
                'meta' => [
                    'correct_option' => $word->correct_option,
                    'word' => $word->word,
                    'spaced_repetition_days' => $progress->review_interval_days,
                ],
            ]);
        });

        return [
            'status' => 'success',
            'message' => $isCorrect
                ? 'Nice work. Your answer is correct and your streak has been updated.'
                : 'Answer saved. Tomorrow the same learning cycle continues, and this word will return sooner for revision.',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function toggleFavorite(Student $student, string $slug): array
    {
        $word = CentralVocabularyWord::query()
            ->where('slug', $slug)
            ->first();

        if (! $word instanceof CentralVocabularyWord) {
            return [
                'status' => 'error',
                'message' => 'This vocabulary word could not be found.',
            ];
        }

        $tenantWord = $this->ensureTenantWordShadow($word);

        $favorite = StudentVocabularyFavorite::query()
            ->where('student_id', $student->id)
            ->where('vocabulary_word_id', $tenantWord->id)
            ->first();

        if ($favorite instanceof StudentVocabularyFavorite) {
            $favorite->delete();

            return [
                'status' => 'success',
                'message' => sprintf('%s was removed from your favorites.', $tenantWord->word),
                'is_favorite' => false,
            ];
        }

        StudentVocabularyFavorite::query()->create([
            'student_id' => $student->id,
            'vocabulary_word_id' => $tenantWord->id,
        ]);

        return [
            'status' => 'success',
            'message' => sprintf('%s was added to your favorites.', $tenantWord->word),
            'is_favorite' => true,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function summary(Student $student): array
    {
        $points = (int) StudentVocabularyAttempt::query()
            ->where('student_id', $student->id)
            ->sum('points');

        $reviewQueueCount = StudentVocabularyProgress::query()
            ->where('student_id', $student->id)
            ->whereDate('next_review_on', '<=', now()->toDateString())
            ->count();

        return [
            'streak' => $this->currentStreak($student),
            'total_points' => $points,
            'words_mastered' => StudentVocabularyProgress::query()
                ->where('student_id', $student->id)
                ->where('mastery_score', '>=', 80)
                ->count(),
            'pending_reviews' => $reviewQueueCount,
            'leaderboard_rank' => $this->leaderboardRank($student),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function reviewQueue(Student $student): array
    {
        return StudentVocabularyProgress::query()
            ->with('word')
            ->where('student_id', $student->id)
            ->whereDate('next_review_on', '<=', now()->toDateString())
            ->orderBy('mastery_score')
            ->orderBy('next_review_on')
            ->limit(6)
            ->get()
            ->map(fn (StudentVocabularyProgress $progress) => [
                'word' => $progress->word?->word,
                'meaning_hi' => $progress->word?->meaning_hi,
                'meaning_en' => $progress->word?->meaning_en,
                'mastery_score' => $progress->mastery_score,
                'next_review_on' => $progress->next_review_on?->format('d M Y'),
                'review_interval_days' => $progress->review_interval_days,
            ])
            ->values()
            ->all();
    }

    /**
     * @return array<string, mixed>
     */
    protected function leaderboard(Student $student): array
    {
        $rows = StudentVocabularyAttempt::query()
            ->selectRaw('student_id, SUM(points) as total_points')
            ->groupBy('student_id')
            ->orderByDesc('total_points')
            ->limit(10)
            ->get();

        $students = Student::query()
            ->whereIn('id', $rows->pluck('student_id'))
            ->get()
            ->keyBy('id');

        return [
            'top_students' => $rows->values()->map(function ($row, int $index) use ($students, $student): array {
                /** @var Student|null $leader */
                $leader = $students->get($row->student_id);

                return [
                    'rank' => $index + 1,
                    'name' => $leader ? trim($leader->first_name.' '.$leader->last_name) : 'Student',
                    'points' => (int) $row->total_points,
                    'is_current_student' => (int) $row->student_id === $student->id,
                ];
            })->all(),
            'current_student_rank' => $this->leaderboardRank($student),
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function recentAttempts(Student $student): array
    {
        return StudentVocabularyAttempt::query()
            ->with('word')
            ->where('student_id', $student->id)
            ->latest('challenge_date')
            ->limit(7)
            ->get()
            ->map(fn (StudentVocabularyAttempt $attempt) => [
                'word' => $attempt->word?->word,
                'challenge_date' => $attempt->challenge_date?->format('d M Y'),
                'is_correct' => $attempt->is_correct,
                'points' => $attempt->points,
                'selected_option' => $attempt->selected_option,
            ])
            ->values()
            ->all();
    }

    protected function currentStreak(Student $student): int
    {
        $attempts = StudentVocabularyAttempt::query()
            ->where('student_id', $student->id)
            ->where('challenge_type', 'daily_challenge')
            ->get(['challenge_date', 'is_correct']);

        return $this->calculateStreakFromAttempts($attempts);
    }

    /**
     * @param Collection<int, StudentVocabularyAttempt> $attempts
     */
    protected function calculateStreakFromAttempts(Collection $attempts): int
    {
        $records = $attempts
            ->sortByDesc(fn (StudentVocabularyAttempt $attempt) => optional($attempt->challenge_date)->toDateString() ?? (string) $attempt->challenge_date)
            ->unique(fn (StudentVocabularyAttempt $attempt) => optional($attempt->challenge_date)->toDateString() ?? (string) $attempt->challenge_date)
            ->values();

        if ($records->isEmpty() || ! $records->first()?->is_correct) {
            return 0;
        }

        $expected = Carbon::parse((string) $records->first()?->challenge_date);
        $streak = 0;

        foreach ($records as $attempt) {
            $attemptDate = Carbon::parse((string) $attempt->challenge_date);

            if (! $attempt->is_correct || ! $attemptDate->isSameDay($expected)) {
                break;
            }

            $streak++;
            $expected = $expected->copy()->subDay();
        }

        return $streak;
    }

    protected function leaderboardRank(Student $student): ?int
    {
        $rows = StudentVocabularyAttempt::query()
            ->selectRaw('student_id, SUM(points) as total_points')
            ->groupBy('student_id')
            ->orderByDesc('total_points')
            ->get();

        $rank = $rows->search(fn ($row) => (int) $row->student_id === $student->id);

        return $rank === false ? null : $rank + 1;
    }

    protected function reviewIntervalForConsecutiveCorrect(int $consecutiveCorrect): int
    {
        return match (true) {
            $consecutiveCorrect >= 5 => 21,
            $consecutiveCorrect === 4 => 14,
            $consecutiveCorrect === 3 => 7,
            $consecutiveCorrect === 2 => 3,
            default => 1,
        };
    }

    /**
     * @return array<string, mixed>
     */
    protected function wordPayload(CentralVocabularyWord|TenantVocabularyWord $word, ?Student $student = null): array
    {
        $favoriteSlug = $student ? Str::slug($word->word) : null;

        return [
            'id' => $word->id,
            'word' => $word->word,
            'slug' => Str::slug($word->word),
            'pronunciation' => $word->pronunciation,
            'part_of_speech' => $word->part_of_speech,
            'meaning_en' => $word->meaning_en,
            'meaning_hi' => $word->meaning_hi,
            'synonyms' => $word->synonyms ?? [],
            'antonyms' => $word->antonyms ?? [],
            'example_sentences' => $word->example_sentences ?? [],
            'quiz_question' => $word->quiz_question,
            'quiz_options' => $word->quiz_options ?? [],
            'difficulty_level' => $word->difficulty_level,
            'source' => data_get($word->meta, 'source', 'dictionaryapi.dev'),
            'is_favorite' => $student && $favoriteSlug
                ? StudentVocabularyFavorite::query()
                    ->where('student_id', $student->id)
                    ->whereHas('word', fn ($query) => $query->where('slug', $favoriteSlug))
                    ->exists()
                : false,
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    protected function favorites(Student $student): array
    {
        return StudentVocabularyFavorite::query()
            ->with('word')
            ->where('student_id', $student->id)
            ->latest('id')
            ->limit(8)
            ->get()
            ->map(fn (StudentVocabularyFavorite $favorite) => $favorite->word ? [
                'word' => $favorite->word->word,
                'slug' => $favorite->word->slug,
                'meaning_en' => $favorite->word->meaning_en,
                'meaning_hi' => $favorite->word->meaning_hi,
            ] : null)
            ->filter()
            ->values()
            ->all();
    }

    protected function ensureTenantWordShadow(CentralVocabularyWord $word): TenantVocabularyWord
    {
        return tap(TenantVocabularyWord::query()->updateOrCreate(
            ['slug' => $word->slug],
            [
                'word' => $word->word,
                'pronunciation' => $word->pronunciation,
                'part_of_speech' => $word->part_of_speech,
                'meaning_en' => $word->meaning_en,
                'meaning_hi' => $word->meaning_hi,
                'synonyms' => $word->synonyms,
                'antonyms' => $word->antonyms,
                'example_sentences' => $word->example_sentences,
                'quiz_question' => $word->quiz_question,
                'quiz_options' => $word->quiz_options,
                'correct_option' => $word->correct_option,
                'difficulty_level' => $word->difficulty_level,
                'sort_order' => $word->sort_order,
                'is_active' => true,
                'meta' => [
                    'source' => 'central_vocabulary_cache',
                    'central_word_id' => $word->id,
                ],
            ]
        ), function (TenantVocabularyWord $tenantWord): void {
            $tenantWord->save();
        });
    }

    protected function findOrFetchCentralWord(string $term): ?CentralVocabularyWord
    {
        $normalizedWord = trim($term);
        $slug = Str::slug($normalizedWord);

        if ($slug === '') {
            return null;
        }

        $cached = CentralVocabularyWord::query()
            ->where('slug', $slug)
            ->orWhereRaw('lower(word) = ?', [strtolower($normalizedWord)])
            ->first();

        if ($cached instanceof CentralVocabularyWord) {
            return $this->enrichCentralWordWithHindi($cached);
        }

        $payload = $this->fetchWordFromDictionaryApi($normalizedWord);

        if ($payload === null) {
            return null;
        }

        $word = CentralVocabularyWord::query()->updateOrCreate(
            ['slug' => $payload['slug']],
            $payload,
        );

        return $this->enrichCentralWordWithHindi($word);
    }

    /**
     * @return array<string, mixed>|null
     */
    protected function fetchWordFromDictionaryApi(string $term): ?array
    {
        try {
            $response = Http::baseUrl((string) config('services.dictionary_api.base_url', 'https://api.dictionaryapi.dev'))
                ->acceptJson()
                ->timeout((int) config('services.dictionary_api.timeout', 10))
                ->get('/api/v2/entries/en/'.rawurlencode($term));
        } catch (\Throwable) {
            return null;
        }

        if ($response->status() === 404) {
            return null;
        }

        try {
            $entries = $response->throw()->json();
        } catch (RequestException) {
            return null;
        }

        if (! is_array($entries) || $entries === [] || ! is_array($entries[0] ?? null)) {
            return null;
        }

        $entry = $entries[0];
        $word = trim((string) data_get($entry, 'word', $term));
        $phonetics = collect(data_get($entry, 'phonetics', []))->filter(fn ($item) => is_array($item));
        $meanings = collect(data_get($entry, 'meanings', []))->filter(fn ($item) => is_array($item));
        $definitions = $meanings
            ->flatMap(fn ($meaning) => collect(data_get($meaning, 'definitions', []))->filter(fn ($item) => is_array($item)))
            ->values();

        $synonyms = $meanings
            ->flatMap(fn ($meaning) => array_merge(
                data_get($meaning, 'synonyms', []),
                $definitions->flatMap(fn ($definition) => data_get($definition, 'synonyms', []))->all(),
            ))
            ->filter(fn ($value) => is_string($value) && trim($value) !== '')
            ->map(fn (string $value) => trim($value))
            ->unique()
            ->take(8)
            ->values()
            ->all();

        $antonyms = $meanings
            ->flatMap(fn ($meaning) => array_merge(
                data_get($meaning, 'antonyms', []),
                $definitions->flatMap(fn ($definition) => data_get($definition, 'antonyms', []))->all(),
            ))
            ->filter(fn ($value) => is_string($value) && trim($value) !== '')
            ->map(fn (string $value) => trim($value))
            ->unique()
            ->take(8)
            ->values()
            ->all();

        $exampleSentences = $definitions
            ->map(fn ($definition) => trim((string) data_get($definition, 'example', '')))
            ->filter()
            ->take(3)
            ->map(fn (string $example) => ['en' => $example, 'hi' => null])
            ->values()
            ->all();

        if ($exampleSentences === []) {
            $exampleSentences = [[
                'en' => sprintf('Use "%s" in your own sentence to remember its meaning.', $word),
                'hi' => null,
            ]];
        }

        $meaningEn = trim((string) data_get($definitions->first(), 'definition', ''));

        if ($meaningEn === '') {
            $meaningEn = 'Meaning is available from the dictionary source but could not be simplified yet.';
        }

        $correctOption = $synonyms[0] ?? $meaningEn;
        $quizQuestion = count($synonyms) > 0
            ? sprintf('Which option is closest in meaning to "%s"?', $word)
            : sprintf('Which option best matches the meaning of "%s"?', $word);

        $quizOptions = $this->buildQuizOptions($correctOption, $synonyms, $antonyms);

        return [
            'word' => $word,
            'slug' => Str::slug($word),
            'pronunciation' => trim((string) ($phonetics->pluck('text')->filter()->first() ?: data_get($entry, 'phonetic'))),
            'part_of_speech' => data_get($meanings->first(), 'partOfSpeech'),
            'meaning_en' => $meaningEn,
            'meaning_hi' => null,
            'synonyms' => $synonyms,
            'antonyms' => $antonyms,
            'example_sentences' => $exampleSentences,
            'quiz_question' => $quizQuestion,
            'quiz_options' => $quizOptions,
            'correct_option' => $correctOption,
            'difficulty_level' => $this->difficultyLevelForWord($word),
            'sort_order' => 0,
            'is_active' => true,
            'meta' => [
                'source' => 'dictionaryapi.dev',
                'fetched_at' => now()->toIso8601String(),
                'license' => 'free_dictionary_api',
            ],
        ];
    }

    protected function enrichCentralWordWithHindi(CentralVocabularyWord $word): CentralVocabularyWord
    {
        if (filled($word->meaning_hi) || blank($word->meaning_en)) {
            return $word;
        }

        $meaningHi = $this->translateEnglishToHindi((string) $word->meaning_en);

        if (blank($meaningHi)) {
            return $word;
        }

        $word->forceFill([
            'meaning_hi' => $meaningHi,
            'meta' => array_merge($word->meta ?? [], [
                'translated_with' => 'mymemory',
                'translated_at' => now()->toIso8601String(),
                'example_translation_skipped' => true,
            ]),
        ])->save();

        return $word->fresh() ?? $word;
    }

    protected function translateEnglishToHindi(string $text): ?string
    {
        $normalized = trim($text);

        if ($normalized === '') {
            return null;
        }

        try {
            $response = Http::baseUrl((string) config('services.mymemory.base_url', 'https://api.mymemory.translated.net'))
                ->acceptJson()
                ->timeout((int) config('services.mymemory.timeout', 3))
                ->get('/get', array_filter([
                    'q' => $normalized,
                    'langpair' => 'en|hi',
                    'de' => config('services.mymemory.contact_email'),
                ], fn ($value) => filled($value)));
        } catch (\Throwable) {
            return null;
        }

        if (! $response->successful()) {
            return null;
        }

        $translatedText = trim((string) data_get($response->json(), 'responseData.translatedText', ''));

        return $translatedText !== '' ? $translatedText : null;
    }

    /**
     * @param array<int, string> $synonyms
     * @param array<int, string> $antonyms
     * @return array<int, string>
     */
    protected function buildQuizOptions(string $correctOption, array $synonyms, array $antonyms): array
    {
        $fallbackDistractors = [
            'A type of weather',
            'A school building',
            'A musical instrument',
            'A cooking method',
            'A transport vehicle',
        ];

        return collect([$correctOption])
            ->merge($antonyms)
            ->merge(array_slice($synonyms, 1))
            ->merge($fallbackDistractors)
            ->filter(fn ($value) => is_string($value) && trim($value) !== '')
            ->map(fn (string $value) => trim($value))
            ->unique()
            ->take(4)
            ->shuffle()
            ->values()
            ->all();
    }

    protected function difficultyLevelForWord(string $word): int
    {
        $length = Str::length($word);

        return match (true) {
            $length <= 5 => 1,
            $length <= 8 => 2,
            default => 3,
        };
    }
}
