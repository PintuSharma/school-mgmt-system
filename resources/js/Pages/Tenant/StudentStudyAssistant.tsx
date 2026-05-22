import { Link } from '@inertiajs/react';
import {
    AudioLines,
    BadgeHelp,
    Bot,
    BriefcaseBusiness,
    Check,
    Languages,
    MessageCircle,
    Mic,
    NotebookPen,
    ScanSearch,
    Square,
    Trash2,
    Upload,
    UserRound,
    Volume2,
} from 'lucide-react';
import React from 'react';
import StudentLayout from '@/Layouts/StudentLayout';

type SpeechRecognitionResultAlternativeLike = {
    transcript?: string;
};

type SpeechRecognitionResultLike = {
    0?: SpeechRecognitionResultAlternativeLike;
    isFinal?: boolean;
    length: number;
};

type SpeechRecognitionEventLike = {
    resultIndex: number;
    results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionInstance = {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: ((event: SpeechRecognitionEventLike) => void) | null;
    onend: (() => void) | null;
    onerror: (() => void) | null;
    start: () => void;
    stop: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;
type VoicePreference = 'male' | 'female';

type Props = {
    student: {
        name: string;
        first_name: string;
        class_name: string;
        class_teacher: string | null;
    };
    speaking_practice: {
        hero: {
            title: string;
            subtitle: string;
        };
        question: {
            greeting: string;
            prompt: string;
            asked_at: string;
        };
        answer: {
            transcript: string;
            duration: string;
            answered_at: string;
        };
        feedback: {
            headline: string;
            summary: string;
            metrics: Array<{
                label: string;
                value: string;
                tone: 'green' | 'blue' | 'emerald' | 'amber';
            }>;
            suggestion: string;
        };
        streak: {
            count: number;
            message: string;
            days: Array<{
                label: string;
                active: boolean;
                date: string;
            }>;
        };
        tools: Array<{
            title: string;
            subtitle: string;
            tone: 'green' | 'violet' | 'amber' | 'blue' | 'pink' | 'cyan';
        }>;
        quiz: {
            headline: string;
            questions: Array<{
                question: string;
                expected_keywords: string[];
                sample_answer: string;
            }>;
        };
        voice_preference: VoicePreference;
        recent_sessions: Array<{
            title: string;
            time: string;
        }>;
        progress: {
            stats: Array<{
                label: string;
                value: string;
                change: string;
            }>;
            chart: Array<{
                label: string;
                this_week: number;
                last_week: number;
            }>;
        };
    };
    routes: {
        dashboard: string;
        e_content: string;
        chat: string;
        speaking_converse: string;
        speaking_voice: string;
    };
};

const moduleCards = [
    {
        title: 'Speaking Practice',
        subtitle: 'Talk with AI in real time',
        icon: Mic,
        iconClassName: 'text-violet-600',
        bgClassName: 'bg-violet-100',
        active: true,
    },
    {
        title: 'AI Q&A',
        subtitle: 'Answer AI questions',
        icon: BadgeHelp,
        iconClassName: 'text-teal-600',
        bgClassName: 'bg-teal-100',
    },
    {
        title: 'Debate Arena',
        subtitle: 'Debate with AI',
        icon: AudioLines,
        iconClassName: 'text-orange-600',
        bgClassName: 'bg-orange-100',
    },
    {
        title: 'Group Discussion',
        subtitle: 'Discuss with AI',
        icon: UserRound,
        iconClassName: 'text-blue-600',
        bgClassName: 'bg-blue-100',
    },
    {
        title: 'Interview Practice',
        subtitle: 'Mock interviews',
        icon: BriefcaseBusiness,
        iconClassName: 'text-fuchsia-600',
        bgClassName: 'bg-fuchsia-100',
    },
    {
        title: 'Translator',
        subtitle: 'Eng → Hindi',
        icon: Languages,
        iconClassName: 'text-cyan-600',
        bgClassName: 'bg-cyan-100',
    },
] as const;

const toolToneMap = {
    green: 'bg-green-100 text-green-600',
    violet: 'bg-violet-100 text-violet-600',
    amber: 'bg-amber-100 text-amber-600',
    blue: 'bg-blue-100 text-blue-600',
    pink: 'bg-pink-100 text-pink-600',
    cyan: 'bg-cyan-100 text-cyan-600',
} as const;

const metricValueToneMap = {
    green: 'text-green-600',
    blue: 'text-blue-600',
    emerald: 'text-emerald-600',
    amber: 'text-amber-500',
} as const;

export default function StudentStudyAssistant({
    student,
    speaking_practice,
    routes,
}: Props) {
    const speechSynthesisRef = React.useRef<SpeechSynthesis | null>(null);
    const speechRecognitionRef = React.useRef<SpeechRecognitionInstance | null>(null);
    const availableVoicesRef = React.useRef<SpeechSynthesisVoice[]>([]);
    const chartMax = Math.max(
        ...speaking_practice.progress.chart.flatMap((entry) => [entry.this_week, entry.last_week]),
        1,
    );
    const quizQuestions = speaking_practice.quiz.questions;
    const [activeQuestionIndex, setActiveQuestionIndex] = React.useState(0);
    const [studentAnswer, setStudentAnswer] = React.useState('');
    const [answerState, setAnswerState] = React.useState<null | {
        correct: boolean;
        message: string;
    }>(null);
    const [isReviewing, setIsReviewing] = React.useState(false);
    const [speechSupported, setSpeechSupported] = React.useState(false);
    const [isSpeaking, setIsSpeaking] = React.useState(false);
    const [speechInputSupported, setSpeechInputSupported] = React.useState(false);
    const [isListening, setIsListening] = React.useState(false);
    const [voicePreference, setVoicePreference] = React.useState<VoicePreference>(speaking_practice.voice_preference);
    const [isSavingVoice, setIsSavingVoice] = React.useState(false);
    const [currentQuestionText, setCurrentQuestionText] = React.useState(
        quizQuestions[0]?.question ?? speaking_practice.question.prompt,
    );
    const [pendingNextQuestion, setPendingNextQuestion] = React.useState<string | null>(null);
    const [aiReply, setAiReply] = React.useState<string | null>(null);
    const [correctedAnswer, setCorrectedAnswer] = React.useState<string | null>(null);
    const [liveMetrics, setLiveMetrics] = React.useState(speaking_practice.feedback.metrics);
    const activeQuestion = quizQuestions[activeQuestionIndex] ?? null;

    const pickVoiceForPreference = React.useCallback((preference: VoicePreference) => {
        const englishVoices = availableVoicesRef.current.filter((voice) =>
            voice.lang.toLowerCase().startsWith('en'),
        );
        const pool = (englishVoices.length > 0 ? englishVoices : availableVoicesRef.current)
            .slice()
            .sort((left, right) => left.name.localeCompare(right.name));
        const malePattern = /male|david|daniel|george|alex|thomas|fred|guy|james|liam|ryan|aaron/i;
        const femalePattern = /female|zira|susan|hazel|samantha|victoria|karen|moira|ava|siri|aria|jenny|emma/i;
        const matcher = preference === 'male' ? malePattern : femalePattern;
        const matchedVoice = pool.find((voice) => matcher.test(`${voice.name} ${voice.voiceURI}`));

        if (matchedVoice) {
            return matchedVoice;
        }

        if (pool.length > 1) {
            return preference === 'female' ? pool[0] : pool[1];
        }

        return pool[0] ?? null;
    }, []);

    const speakQuestion = React.useCallback((question: string) => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            setSpeechSupported(false);

            return;
        }

        const synth = window.speechSynthesis;
        speechSynthesisRef.current = synth;
        setSpeechSupported(true);
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(question);
        utterance.rate = voicePreference === 'male' ? 0.88 : 0.97;
        utterance.pitch = voicePreference === 'male' ? 0.82 : 1.18;
        utterance.lang = 'en-US';
        const selectedVoice = pickVoiceForPreference(voicePreference);

        if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang || 'en-US';
        }

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        synth.speak(utterance);
    }, [pickVoiceForPreference, voicePreference]);

    React.useEffect(() => {
        if (!activeQuestion?.question) {
            return;
        }

        if (currentQuestionText.trim() === '') {
            setCurrentQuestionText(activeQuestion.question);
        }
    }, [activeQuestion?.question, currentQuestionText]);

    React.useEffect(() => {
        if (!currentQuestionText.trim()) {
            return;
        }

        speakQuestion(currentQuestionText);
    }, [currentQuestionText, speakQuestion]);

    React.useEffect(() => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
            return;
        }

        setSpeechSupported(true);
        const syncVoices = () => {
            availableVoicesRef.current = window.speechSynthesis.getVoices();
        };

        syncVoices();
        window.speechSynthesis.onvoiceschanged = syncVoices;
        const recognitionApi = (
            window as Window & {
                SpeechRecognition?: SpeechRecognitionConstructor;
                webkitSpeechRecognition?: SpeechRecognitionConstructor;
            }
        ).SpeechRecognition
            ?? (
                window as Window & {
                    webkitSpeechRecognition?: SpeechRecognitionConstructor;
                }
            ).webkitSpeechRecognition;
        setSpeechInputSupported(Boolean(recognitionApi));

        return () => {
            window.speechSynthesis.cancel();
            window.speechSynthesis.onvoiceschanged = null;
            speechRecognitionRef.current?.stop();
        };
    }, []);

    const checkAnswer = () => {
        if (!activeQuestion && !currentQuestionText.trim()) {
            return;
        }

        const normalizedAnswer = studentAnswer.trim().toLowerCase();

        if (normalizedAnswer === '') {
            setAnswerState({
                correct: false,
                message: 'Please answer the question first.',
            });

            return;
        }

        void (async () => {
            setIsReviewing(true);

            try {
                const response = await fetch(routes.speaking_converse, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        'X-CSRF-TOKEN': (
                            document
                                .querySelector('meta[name="csrf-token"]')
                                ?.getAttribute('content') ?? ''
                        ).toString(),
                    },
                    body: JSON.stringify({
                        question: currentQuestionText,
                        answer: studentAnswer.trim(),
                    }),
                });

                const payload = await response.json();

                if (!response.ok) {
                    throw new Error(payload.message || 'AI could not review this answer right now.');
                }

                const scores = payload.scores ?? {};
                setAnswerState({
                    correct: payload.verdict === 'correct',
                    message: payload.feedback || 'AI reviewed your answer.',
                });
                setCorrectedAnswer(payload.corrected_answer || null);
                setAiReply(payload.ai_reply || null);
                setPendingNextQuestion(payload.next_question || null);
                setLiveMetrics([
                    {
                        label: 'Pronunciation',
                        value: `${scores.pronunciation ?? 6}/10`,
                        tone: 'green',
                    },
                    {
                        label: 'Fluency',
                        value: `${scores.fluency ?? 6}/10`,
                        tone: 'blue',
                    },
                    {
                        label: 'Grammar',
                        value: `${scores.grammar ?? 6}/10`,
                        tone: 'emerald',
                    },
                    {
                        label: 'Confidence',
                        value: `${scores.confidence ?? 6}/10`,
                        tone: 'amber',
                    },
                ]);

                return;
            } catch {
                const matchedKeywords = activeQuestion?.expected_keywords.filter((keyword) =>
                    normalizedAnswer.includes(keyword.toLowerCase()),
                ) ?? [];
                const requiredMatches = Math.min(2, activeQuestion?.expected_keywords.length ?? 0);
                const isCorrect = matchedKeywords.length >= requiredMatches;
                const wordCount = normalizedAnswer.split(/\s+/).filter(Boolean).length;
                const fluencyNote = wordCount >= 8
                    ? 'Your answer is long enough for speaking practice.'
                    : 'Try answering in a longer complete sentence.';
                const grammarNote = normalizedAnswer.includes(' i ')
                    || normalizedAnswer.startsWith('i ')
                    || normalizedAnswer.startsWith('my ')
                    ? 'Sentence opening looks natural.'
                    : 'Start with “I”, “My”, or a full sentence for better spoken English.';

                setAnswerState({
                    correct: isCorrect,
                    message: isCorrect
                        ? `Correct answer. Good job! ${fluencyNote}`
                        : `Needs improvement. ${grammarNote} Sample answer: ${activeQuestion?.sample_answer ?? ''}`,
                });
            } finally {
                setIsReviewing(false);
            }
        })();

    };

    const nextQuestion = () => {
        if (pendingNextQuestion) {
            setStudentAnswer('');
            setAnswerState(null);
            setAiReply(null);
            setCorrectedAnswer(null);
            setLiveMetrics(speaking_practice.feedback.metrics);
            setCurrentQuestionText(pendingNextQuestion);
            setPendingNextQuestion(null);

            if (speechRecognitionRef.current) {
                speechRecognitionRef.current.stop();
                setIsListening(false);
            }

            return;
        }

        if (quizQuestions.length === 0) {
            return;
        }

        setActiveQuestionIndex((current) => (current + 1) % quizQuestions.length);
        setStudentAnswer('');
        setAnswerState(null);
        setAiReply(null);
        setCorrectedAnswer(null);
        setPendingNextQuestion(null);
        setLiveMetrics(speaking_practice.feedback.metrics);
        setCurrentQuestionText(quizQuestions[(activeQuestionIndex + 1) % quizQuestions.length]?.question ?? speaking_practice.question.prompt);

        if (speechRecognitionRef.current) {
            speechRecognitionRef.current.stop();
            setIsListening(false);
        }
    };

    const toggleQuestionAudio = () => {
        if (!activeQuestion?.question || typeof window === 'undefined' || !('speechSynthesis' in window)) {
            return;
        }

        const synth = window.speechSynthesis;

        if (synth.speaking) {
            synth.cancel();
            setIsSpeaking(false);

            return;
        }

        speakQuestion(activeQuestion.question);
    };

    const updateVoicePreference = async (voice: VoicePreference) => {
        setVoicePreference(voice);
        setIsSavingVoice(true);

        try {
            await fetch(routes.speaking_voice, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': (
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') ?? ''
                    ).toString(),
                },
                body: JSON.stringify({ voice }),
            });
        } finally {
            setIsSavingVoice(false);
        }
    };

    const toggleSpeechInput = () => {
        const recognitionApi = (
            window as Window & {
                SpeechRecognition?: SpeechRecognitionConstructor;
                webkitSpeechRecognition?: SpeechRecognitionConstructor;
            }
        ).SpeechRecognition
            ?? (
                window as Window & {
                    webkitSpeechRecognition?: SpeechRecognitionConstructor;
                }
            ).webkitSpeechRecognition;

        if (!recognitionApi) {
            setSpeechInputSupported(false);
            setAnswerState({
                correct: false,
                message: 'Speech-to-text is not supported in this browser.',
            });

            return;
        }

        if (isListening) {
            speechRecognitionRef.current?.stop();
            setIsListening(false);

            return;
        }

        const recognition = new recognitionApi();
        recognition.lang = 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
            let transcript = '';

            for (let index = event.resultIndex; index < event.results.length; index += 1) {
                transcript += event.results[index]?.[0]?.transcript ?? '';
            }

            setStudentAnswer(transcript.trim());
            setAnswerState(null);
        };
        recognition.onend = () => {
            setIsListening(false);
        };
        recognition.onerror = () => {
            setIsListening(false);
            setAnswerState({
                correct: false,
                message: 'Could not capture voice clearly. Please try again.',
            });
        };

        speechRecognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
    };

    return (
        <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
                {moduleCards.map((card) => (
                    <button
                        key={card.title}
                        type="button"
                        className={`rounded-[22px] border px-4 py-4 text-left shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 ${
                            card.active
                                ? 'border-violet-200 bg-[linear-gradient(180deg,#ffffff,rgba(246,242,255,0.95))]'
                                : 'border-[var(--dashboard-line)] bg-white'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`flex size-10 shrink-0 items-center justify-center rounded-2xl ${card.bgClassName}`}>
                                <card.icon className={`size-5 ${card.iconClassName}`} />
                            </div>
                            <div className="min-w-0">
                                <div className="truncate text-[15px] font-semibold text-[var(--dashboard-heading)]">
                                    {card.title}
                                </div>
                                <div className="mt-0.5 line-clamp-2 text-[12px] leading-5 text-[var(--dashboard-muted)]">
                                    {card.subtitle}
                                </div>
                            </div>
                        </div>
                    </button>
                ))}
            </div>

            <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.68fr)_340px]">
                <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(99,102,241,0.07),transparent_28%),linear-gradient(180deg,#ffffff,#fdfdff)] shadow-[0_18px_42px_rgba(15,23,42,0.06)]">
                    <div className="flex items-center justify-between gap-3 border-b border-[var(--dashboard-line)] px-5 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-5 text-violet-600" />
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                <h2 className="text-[18px] font-semibold text-[var(--dashboard-heading)]">
                                    {speaking_practice.hero.title}
                                </h2>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--dashboard-muted)]">
                                        AI Voice
                                    </span>
                                    {(['female', 'male'] as VoicePreference[]).map((voice) => (
                                        <button
                                            key={voice}
                                            type="button"
                                            onClick={() => void updateVoicePreference(voice)}
                                            disabled={isSavingVoice}
                                            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold capitalize ${
                                                voicePreference === voice
                                                    ? 'bg-violet-600 text-white'
                                                    : 'border border-violet-200 bg-white text-violet-700'
                                            }`}
                                        >
                                            {voice}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                            <button
                                type="button"
                                className="inline-flex items-center gap-2 rounded-2xl border border-[var(--dashboard-line)] bg-white px-4 py-2 text-[13px] font-medium text-[var(--dashboard-heading)]"
                            >
                                <Trash2 className="size-3.5" />
                                Clear Chat
                            </button>
                            <p className="text-[13px] text-[var(--dashboard-muted)]">
                                {speaking_practice.hero.subtitle}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4 px-5 py-4">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-4 text-violet-600" />
                            </div>
                            <div className="max-w-[410px] rounded-[20px] rounded-tl-md border border-violet-100 bg-[linear-gradient(180deg,#f6f3ff,#ffffff)] px-4 py-4 shadow-[0_12px_28px_rgba(99,102,241,0.08)]">
                                <div className="flex items-start justify-between gap-3">
                                    <p className="text-[14px] text-[var(--dashboard-heading)]">
                                        {speaking_practice.question.greeting}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={toggleQuestionAudio}
                                        disabled={!speechSupported}
                                        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-semibold text-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Volume2 className="size-3.5" />
                                        {isSpeaking ? 'Stop' : 'Play'}
                                    </button>
                                </div>
                                <p className="mt-2 text-[18px] font-semibold leading-7 text-[var(--dashboard-heading)]">
                                    {currentQuestionText}
                                </p>
                                <p className="mt-2 text-[12px] font-medium text-violet-600">
                                    {speaking_practice.quiz.headline}{speechSupported ? ' • audio enabled' : ' • audio not supported'}
                                </p>
                                <div className="mt-2 text-right text-[11px] text-[var(--dashboard-muted)]">
                                    {speaking_practice.question.asked_at}
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end">
                            <div className="w-full max-w-[470px] rounded-[22px] rounded-tr-md border border-sky-100 bg-[linear-gradient(180deg,#edf6ff,#ffffff)] px-4 py-3.5 shadow-[0_14px_30px_rgba(59,130,246,0.08)]">
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white"
                                        onClick={toggleQuestionAudio}
                                    >
                                        <Volume2 className="size-4" />
                                    </button>

                                    <div className="flex flex-1 items-end gap-1">
                                        {Array.from({ length: 34 }).map((_, index) => {
                                            const heights = [7, 13, 19, 12, 20, 16, 10, 18];

                                            return (
                                                <span
                                                    key={index}
                                                    className="w-1 rounded-full bg-blue-500/85"
                                                    style={{ height: heights[index % heights.length] }}
                                                />
                                            );
                                        })}
                                    </div>

                                    <span className="text-[12px] font-medium text-[var(--dashboard-heading)]">
                                        {speaking_practice.answer.duration}
                                    </span>
                                </div>

                                <textarea
                                    value={studentAnswer}
                                    onChange={(event) => {
                                        setStudentAnswer(event.target.value);
                                        setAnswerState(null);
                                    }}
                                    className="mt-3 min-h-[88px] w-full resize-none rounded-[16px] border border-sky-100 bg-white px-3 py-3 text-[14px] leading-6 text-[var(--dashboard-heading)] outline-none"
                                    placeholder={`Type ${student.first_name || 'your'} answer here...`}
                                />

                                <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={toggleSpeechInput}
                                        disabled={!speechInputSupported}
                                        className="rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-[12px] font-semibold text-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {isListening ? 'Stop Listening' : 'Answer by Voice'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={checkAnswer}
                                        disabled={isReviewing}
                                        className="rounded-full bg-blue-600 px-4 py-2 text-[12px] font-semibold text-white"
                                    >
                                        {isReviewing ? 'AI Reviewing...' : 'Check Answer'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextQuestion}
                                        className="rounded-full border border-[var(--dashboard-line)] px-4 py-2 text-[12px] font-semibold text-[var(--dashboard-heading)]"
                                    >
                                        {pendingNextQuestion ? 'Continue' : 'Next Question'}
                                    </button>
                                </div>

                                {answerState ? (
                                    <div
                                        className={`mt-3 rounded-[16px] px-3 py-3 text-[13px] font-medium ${
                                            answerState.correct
                                                ? 'bg-emerald-50 text-emerald-700'
                                                : 'bg-red-50 text-red-600'
                                        }`}
                                    >
                                        {answerState.message}
                                    </div>
                                ) : (
                                    <p className="mt-3 text-[14px] leading-6 text-[var(--dashboard-heading)]">
                                        {speaking_practice.answer.transcript}
                                    </p>
                                )}

                                {correctedAnswer ? (
                                    <div className="mt-3 rounded-[16px] bg-violet-50 px-3 py-3 text-[13px] text-violet-700">
                                        <span className="font-semibold">Correct English:</span> {correctedAnswer}
                                    </div>
                                ) : null}

                                {aiReply ? (
                                    <div className="mt-3 rounded-[16px] bg-sky-50 px-3 py-3 text-[13px] text-sky-700">
                                        <span className="font-semibold">AI Tutor:</span> {aiReply}
                                    </div>
                                ) : null}

                                {pendingNextQuestion ? (
                                    <div className="mt-3 rounded-[16px] bg-amber-50 px-3 py-3 text-[13px] text-amber-700">
                                        <span className="font-semibold">Next AI Question Ready:</span> {pendingNextQuestion}
                                    </div>
                                ) : null}

                                <div className="mt-2 text-right text-[11px] text-[var(--dashboard-muted)]">
                                    {isListening ? 'Listening...' : speaking_practice.answer.answered_at} <span className="text-blue-600">✓✓</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="mt-1 flex size-9 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#eef2ff,#ede9fe)]">
                                <Bot className="size-4 text-violet-600" />
                            </div>

                            <div className="max-w-[500px] rounded-[20px] rounded-tl-md border border-emerald-100 bg-[linear-gradient(180deg,#fcfffd,#ffffff)] px-4 py-4 shadow-[0_14px_30px_rgba(16,185,129,0.07)]">
                                <div className="text-[14px] font-semibold text-[var(--dashboard-heading)]">
                                    {speaking_practice.feedback.headline} <span className="text-amber-500">🎉</span> {speaking_practice.feedback.summary}
                                </div>

                                <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                                    {liveMetrics.map((metric) => (
                                        <div
                                            key={metric.label}
                                            className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-3 py-2.5"
                                        >
                                            <div className="text-[11px] text-[var(--dashboard-muted)]">
                                                {metric.label}
                                            </div>
                                            <div className={`mt-1 text-[14px] font-semibold ${metricValueToneMap[metric.tone]}`}>
                                                {metric.value}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="mt-3 text-[13px] text-[var(--dashboard-heading)]">
                                    Suggestion: {speaking_practice.feedback.suggestion}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-[var(--dashboard-line)] px-4 py-3.5">
                        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-white px-4 py-3.5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                            <div className="text-[13px] text-[var(--dashboard-muted)]">
                                Tap the mic and start speaking...
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3.5 py-2 text-[12px] font-medium text-[var(--dashboard-heading)]"
                                    >
                                        <Upload className="size-3.5 text-slate-500" />
                                        Upload File
                                    </button>
                                    <button
                                        type="button"
                                        onClick={toggleSpeechInput}
                                        disabled={!speechInputSupported}
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3.5 py-2 text-[12px] font-medium text-[var(--dashboard-heading)]"
                                    >
                                        <AudioLines className="size-3.5 text-blue-500" />
                                        {isListening ? 'Listening...' : 'Voice Note'}
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={toggleSpeechInput}
                                    className="relative flex size-[74px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,#8b5cf6,#4f46e5)] text-white shadow-[0_18px_36px_rgba(79,70,229,0.28)]"
                                >
                                    <span className="absolute inset-[-8px] rounded-full border border-violet-200" />
                                    <Mic className="size-7" />
                                </button>

                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3.5 py-2 text-[12px] font-medium text-[var(--dashboard-heading)]"
                                    >
                                        <NotebookPen className="size-3.5 text-slate-500" />
                                        Type Message
                                    </button>
                                    <button
                                        type="button"
                                        className="inline-flex items-center gap-2 rounded-full border border-red-100 bg-red-50 px-3.5 py-2 text-[12px] font-medium text-red-500"
                                    >
                                        <Square className="size-3.5 fill-current" />
                                        End Session
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <SideCard className="p-5">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <div className="text-[17px] font-semibold text-[var(--dashboard-heading)]">
                                    <span className="mr-1.5 text-orange-500">🔥</span>Speaking Streak
                                </div>
                                <div className="mt-3 flex items-end gap-2">
                                    <span className="text-[42px] font-bold leading-none text-[var(--dashboard-heading)]">
                                        {speaking_practice.streak.count}
                                    </span>
                                    <span className="pb-1 text-[15px] text-[var(--dashboard-heading)]">Days</span>
                                </div>
                                <p className="mt-2 max-w-[190px] text-[12px] leading-5 text-[var(--dashboard-muted)]">
                                    {speaking_practice.streak.message}
                                </p>
                            </div>

                            <Link href={routes.dashboard} className="text-[12px] font-semibold text-violet-600 no-underline">
                                View Stats
                            </Link>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2">
                            {speaking_practice.streak.days.map((day) => (
                                <div key={day.date} className="flex flex-col items-center gap-1.5">
                                    <div
                                        className={`flex size-6 items-center justify-center rounded-full border ${
                                            day.active
                                                ? 'border-violet-500 bg-violet-500 text-white'
                                                : 'border-dashed border-violet-300 bg-white text-violet-300'
                                        }`}
                                    >
                                        {day.active ? <Check className="size-3" /> : null}
                                    </div>
                                    <span className="text-[11px] text-[var(--dashboard-muted)]">{day.label}</span>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                    <SideCard className="p-5">
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-[16px] font-semibold text-[var(--dashboard-heading)]">AI Tools</h3>
                            <Link href={routes.e_content} className="text-[12px] font-semibold text-violet-600 no-underline">
                                View All
                            </Link>
                        </div>

                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {speaking_practice.tools.map((tool) => (
                                <div
                                    key={tool.title}
                                    className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-3 py-3"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className={`flex size-9 items-center justify-center rounded-[12px] ${toolToneMap[tool.tone]}`}>
                                            <ScanSearch className="size-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="truncate text-[12px] font-semibold text-[var(--dashboard-heading)]">
                                                {tool.title}
                                            </div>
                                            <div className="line-clamp-2 text-[11px] leading-4 text-[var(--dashboard-muted)]">
                                                {tool.subtitle}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                    <SideCard className="p-5">
                        <div className="flex items-center justify-between gap-3">
                            <h3 className="text-[16px] font-semibold text-[var(--dashboard-heading)]">Recent Sessions</h3>
                            <Link href={routes.chat} className="text-[12px] font-semibold text-violet-600 no-underline">
                                View All
                            </Link>
                        </div>

                        <div className="mt-3.5 space-y-3">
                            {speaking_practice.recent_sessions.map((session) => (
                                <div key={`${session.title}-${session.time}`} className="flex items-center justify-between gap-3">
                                    <div className="flex min-w-0 items-center gap-2.5">
                                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                                            <MessageCircle className="size-3.5" />
                                        </div>
                                        <span className="truncate text-[13px] text-[var(--dashboard-heading)]">
                                            {session.title}
                                        </span>
                                    </div>
                                    <span className="shrink-0 text-[12px] text-[var(--dashboard-muted)]">{session.time}</span>
                                </div>
                            ))}
                        </div>
                    </SideCard>

                </div>
            </div>

            <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-white px-5 py-4 shadow-[0_18px_42px_rgba(15,23,42,0.06)]">
                <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.28fr)_minmax(320px,0.92fr)]">
                    <div>
                        <div className="text-[17px] font-semibold text-[var(--dashboard-heading)]">
                            Your Progress This Week
                        </div>

                        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                            {speaking_practice.progress.stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-[18px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,#ffffff,#fbfbff)] px-4 py-3"
                                >
                                    <div className="text-[12px] text-[var(--dashboard-muted)]">{stat.label}</div>
                                    <div className="mt-2 text-[28px] font-bold leading-none text-[var(--dashboard-heading)]">
                                        {stat.value}
                                    </div>
                                    <div className="mt-2 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">
                                        {stat.change}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="text-[15px] font-semibold text-[var(--dashboard-heading)]">
                                    Speaking Time (mins)
                                </div>
                                <p className="mt-1 text-[12px] text-[var(--dashboard-muted)]">
                                    This Week vs Last Week
                                </p>
                            </div>
                            <div className="flex items-center gap-3 text-[11px] text-[var(--dashboard-muted)]">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-violet-500" />
                                    This Week
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-violet-200" />
                                    Last Week
                                </span>
                            </div>
                        </div>

                        <div className="mt-4 flex h-[126px] items-end justify-between gap-3 rounded-[18px] bg-[linear-gradient(180deg,#ffffff,#fcfbff)] px-2 py-2">
                            {speaking_practice.progress.chart.map((item) => (
                                <div key={item.label} className="flex flex-1 flex-col items-center gap-2">
                                    <div className="flex h-[100px] items-end gap-1">
                                        <div
                                            className="w-3 rounded-full bg-violet-500"
                                            style={{ height: `${(item.this_week / chartMax) * 100}%` }}
                                        />
                                        <div
                                            className="w-3 rounded-full bg-violet-200"
                                            style={{ height: `${(item.last_week / chartMax) * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-[11px] text-[var(--dashboard-muted)]">{item.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

StudentStudyAssistant.layout = (page: React.ReactNode) => (
    <StudentLayout title="AI Speaking Agent">{page}</StudentLayout>
);

function SideCard({
    children,
    className = '',
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={`rounded-[24px] border border-[var(--dashboard-line)] bg-white shadow-[0_14px_34px_rgba(15,23,42,0.06)] ${className}`}>
            {children}
        </div>
    );
}
