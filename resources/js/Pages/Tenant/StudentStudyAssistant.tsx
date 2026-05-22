import { Link } from '@inertiajs/react';
import {
    AudioLines,
    BadgeHelp,
    Bot,
    Check,
    MessageCircle,
    Mic,
    NotebookPen,
    ScanSearch,
    Square,
    Trash2,
    Upload,
    Volume2,
} from 'lucide-react';
import React from 'react';
import StudentLayout from '@/Layouts/StudentLayout';
import { studyAssistantModuleCards } from './aiStudyAssistantModules';
import type { StudyAssistantModuleKey } from './aiStudyAssistantModules';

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
    active_module: StudyAssistantModuleKey;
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
            subject: string;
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
            mistakes: string[];
            ideal_answer: string;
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
            subject_pool: string[];
            current_subject: string;
            initial_question: string;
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
        assistant_home: string;
        e_content: string;
        chat: string;
        speaking_converse: string;
        speaking_voice: string;
        modules: Record<StudyAssistantModuleKey, string>;
    };
};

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

const buildFallbackQuestion = (subject: string, firstName: string, round: number) => {
    const subjectKey = subject.toLowerCase();

    if (subjectKey.includes('english')) {
        return round % 2 === 0
            ? `What is an adjective? Explain with one example, ${firstName || 'student'}.`
            : 'Make two simple sentences about your school.';
    }

    if (subjectKey.includes('math')) {
        return round % 2 === 0
            ? 'What is the difference between area and perimeter?'
            : 'What is a fraction? Give one example.';
    }

    if (subjectKey.includes('science')) {
        return round % 2 === 0
            ? 'Why do plants need sunlight?'
            : 'Explain photosynthesis in simple words.';
    }

    if (subjectKey.includes('social')) {
        return round % 2 === 0
            ? 'What is democracy?'
            : 'Why are rules important in society?';
    }

    return `Tell me one important thing you learned in ${subject}.`;
};

const metricScore = (value: string) => {
    const match = value.match(/(\d+)/);

    return match ? Number(match[1]) : 0;
};

const waveformBars = [20, 36, 28, 42, 24, 48, 34, 18, 30, 44, 26, 40];

export default function StudentStudyAssistant({
    active_module,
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
    const [currentQuestionText, setCurrentQuestionText] = React.useState(speaking_practice.quiz.initial_question);
    const [currentSubject, setCurrentSubject] = React.useState(speaking_practice.quiz.current_subject);
    const [pendingNextQuestion, setPendingNextQuestion] = React.useState<string | null>(null);
    const [pendingNextSubject, setPendingNextSubject] = React.useState<string | null>(null);
    const [aiReply, setAiReply] = React.useState<string | null>(null);
    const [correctedAnswer, setCorrectedAnswer] = React.useState<string | null>(null);
    const [idealAnswer, setIdealAnswer] = React.useState<string | null>(speaking_practice.feedback.ideal_answer || null);
    const [mistakes, setMistakes] = React.useState<string[]>(speaking_practice.feedback.mistakes ?? []);
    const [liveMetrics, setLiveMetrics] = React.useState(speaking_practice.feedback.metrics);
    const [questionRound, setQuestionRound] = React.useState(0);
    const overallScore = Math.round(
        liveMetrics.reduce((total, metric) => total + metricScore(metric.value), 0) / Math.max(liveMetrics.length, 1),
    );
    const activeCard = studyAssistantModuleCards.find((card) => card.key === active_module) ?? studyAssistantModuleCards[0];
    const isAiQnaPage = active_module === 'ai-qna';
    const isSpeakingPage = active_module === 'speaking-practice';

    const resetAnswerReview = React.useCallback(() => {
        setStudentAnswer('');
        setAnswerState(null);
        setAiReply(null);
        setCorrectedAnswer(null);
        setIdealAnswer(null);
        setMistakes([]);
        setLiveMetrics(speaking_practice.feedback.metrics);
    }, [speaking_practice.feedback.metrics]);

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
        if (!currentQuestionText.trim()) {
            return;
        }

        if (studentAnswer.trim() === '') {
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
                        subject: currentSubject,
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
                setIdealAnswer(payload.ideal_answer || null);
                setAiReply(payload.ai_reply || null);
                setMistakes(Array.isArray(payload.mistakes) ? payload.mistakes : []);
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
                setPendingNextSubject(payload.next_subject || currentSubject);
                setPendingNextQuestion(payload.next_question || currentQuestionText);

                return;
            } catch {
                setAnswerState({
                    correct: false,
                    message: 'AI could not review this answer right now. Please try again in a moment.',
                });
            } finally {
                setIsReviewing(false);
            }
        })();

    };

    const nextQuestion = () => {
        if (pendingNextQuestion) {
            resetAnswerReview();
            setCurrentSubject(pendingNextSubject || currentSubject);
            setCurrentQuestionText(pendingNextQuestion);
            setPendingNextQuestion(null);
            setPendingNextSubject(null);
            setQuestionRound((current) => current + 1);

            if (speechRecognitionRef.current) {
                speechRecognitionRef.current.stop();
                setIsListening(false);
            }

            return;
        }

        if (speaking_practice.quiz.subject_pool.length === 0) {
            return;
        }

        const nextIndex = (questionRound + 1) % speaking_practice.quiz.subject_pool.length;
        const nextSubject = speaking_practice.quiz.subject_pool[nextIndex] ?? speaking_practice.quiz.current_subject;
        resetAnswerReview();
        setCurrentSubject(nextSubject);
        setCurrentQuestionText(buildFallbackQuestion(nextSubject, student.first_name, questionRound + 1));
        setQuestionRound((current) => current + 1);

        if (speechRecognitionRef.current) {
            speechRecognitionRef.current.stop();
            setIsListening(false);
        }
    };

    const toggleQuestionAudio = () => {
        if (!currentQuestionText.trim() || typeof window === 'undefined' || !('speechSynthesis' in window)) {
            return;
        }

        const synth = window.speechSynthesis;

        if (synth.speaking) {
            synth.cancel();
            setIsSpeaking(false);

            return;
        }

        speakQuestion(currentQuestionText);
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
                {studyAssistantModuleCards.map((card) => (
                    <Link
                        key={`${card.title}-${card.key}`}
                        href={routes.modules[card.key]}
                        className={`rounded-[22px] border px-4 py-4 text-left shadow-[0_12px_28px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 ${
                            active_module === card.key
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
                    </Link>
                ))}
            </div>

            <div className={`grid items-start gap-4 ${isAiQnaPage ? '' : 'xl:grid-cols-[minmax(0,1.68fr)_340px]'}`}>
                {isAiQnaPage ? (
                    <div className="overflow-hidden rounded-[30px] border border-[#223169] bg-[radial-gradient(circle_at_top,rgba(79,70,229,0.28),transparent_28%),linear-gradient(180deg,#0d1735,#091127)] text-white shadow-[0_24px_70px_rgba(4,10,30,0.55)]">
                        <div className="border-b border-white/10 px-5 py-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-11 items-center justify-center rounded-full bg-[linear-gradient(135deg,#6d5efc,#28d7b2)] shadow-[0_0_20px_rgba(109,94,252,0.4)]">
                                        <BadgeHelp className="size-5 text-white" />
                                    </div>
                                    <div>
                                        <h2 className="text-[19px] font-semibold text-white">AI Q&amp;A Interview</h2>
                                        <p className="text-[13px] text-slate-300">
                                            Class-based questions, voice answer, and instant AI analysis.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="rounded-full border border-violet-400/30 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-200">
                                        {currentSubject}
                                    </span>
                                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                                        {isListening ? 'Listening...' : pendingNextQuestion ? 'Reviewed' : 'Waiting for answer'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-5 px-5 py-5">
                            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_320px]">
                                <div className="rounded-[24px] border border-[#2a3c78] bg-[linear-gradient(180deg,rgba(16,28,63,0.98),rgba(10,18,44,0.98))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <span className="flex size-8 items-center justify-center rounded-full bg-[#5b5af6] text-[13px] font-semibold text-white">1</span>
                                            <span className="text-[18px] font-semibold text-white">AI Question</span>
                                        </div>
                                        <span className="rounded-full bg-violet-500/15 px-3 py-1 text-[11px] font-semibold text-violet-200">
                                            {student.class_name}
                                        </span>
                                    </div>

                                    <div className="mt-5 flex items-start gap-3">
                                        <div className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10">
                                            <Bot className="size-6 text-cyan-200" />
                                        </div>
                                        <div className="flex-1 rounded-[18px] border border-white/8 bg-white/5 px-4 py-4">
                                            <p className="text-[20px] font-medium leading-8 text-white">{currentQuestionText}</p>
                                        </div>
                                    </div>

                                    <div className="mt-5 flex items-end gap-1.5">
                                        {waveformBars.map((height, index) => (
                                            <span
                                                key={`question-wave-${height}-${index}`}
                                                className="w-1.5 rounded-full bg-[linear-gradient(180deg,#4f7cff,#8b5cf6)] opacity-90"
                                                style={{ height }}
                                            />
                                        ))}
                                        <span className="ml-auto text-[12px] text-slate-400">{speaking_practice.answer.duration}</span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={toggleQuestionAudio}
                                        disabled={!speechSupported}
                                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-[16px] border border-white/12 bg-white/4 px-4 py-3 text-[13px] font-semibold text-slate-100 transition hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Volume2 className="size-4" />
                                        {isSpeaking ? 'Stop Replay' : 'Replay Question'}
                                    </button>

                                    <div className="mt-6 rounded-[18px] border border-white/10 bg-black/10 px-4 py-3">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-[13px] text-slate-300">Time Left</span>
                                            <span className="text-[32px] font-semibold tracking-tight text-fuchsia-400">
                                                {pendingNextQuestion ? 'Done' : '00:45'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-[24px] border border-[#2a3c78] bg-[linear-gradient(180deg,rgba(16,28,63,0.98),rgba(10,18,44,0.98))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2">
                                            <span className="flex size-8 items-center justify-center rounded-full bg-[#5b5af6] text-[13px] font-semibold text-white">2</span>
                                            <span className="text-[18px] font-semibold text-white">Your Answer</span>
                                        </div>
                                        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-200">
                                            {isListening ? 'Listening...' : 'Ready'}
                                        </span>
                                    </div>

                                    <textarea
                                        value={studentAnswer}
                                        onChange={(event) => {
                                            setStudentAnswer(event.target.value);
                                            setAnswerState(null);
                                        }}
                                        className="mt-5 min-h-[132px] w-full resize-none rounded-[18px] border border-white/10 bg-white/5 px-4 py-4 text-[15px] leading-7 text-white outline-none placeholder:text-slate-400"
                                        placeholder={`Answer the ${currentSubject} question here...`}
                                    />

                                    <div className="mt-5 flex items-center justify-center">
                                        <div className="relative flex size-[112px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_top,#6d5efc,#7c3aed_55%,#3b82f6)] shadow-[0_0_38px_rgba(124,58,237,0.45)]">
                                            <span className="absolute inset-[-10px] rounded-full border border-violet-400/30" />
                                            <button
                                                type="button"
                                                onClick={toggleSpeechInput}
                                                className="flex size-[76px] items-center justify-center rounded-full bg-white/12 backdrop-blur text-white"
                                            >
                                                <Mic className="size-9" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-5 flex items-center justify-center gap-1.5">
                                        {waveformBars.map((height, index) => (
                                            <span
                                                key={`answer-wave-${height}-${index}`}
                                                className="w-1.5 rounded-full bg-[linear-gradient(180deg,#ef44ff,#3b82f6)]"
                                                style={{ height: Math.max(14, height - (index % 3) * 6) }}
                                            />
                                        ))}
                                    </div>

                                    <div className="mt-5 flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={toggleSpeechInput}
                                            disabled={!speechInputSupported}
                                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-[16px] border border-white/12 bg-white/4 px-4 py-3 text-[13px] font-semibold text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Square className="size-4 fill-current" />
                                            {isListening ? 'Stop' : 'Voice Answer'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={checkAnswer}
                                            disabled={isReviewing}
                                            className="inline-flex flex-1 items-center justify-center rounded-[16px] bg-[linear-gradient(135deg,#8b5cf6,#3b82f6)] px-4 py-3 text-[13px] font-semibold text-white shadow-[0_10px_24px_rgba(79,70,229,0.35)]"
                                        >
                                            {isReviewing ? 'Submitting...' : 'Submit Answer'}
                                        </button>
                                    </div>

                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-white/8 bg-white/[0.03] px-4 py-3">
                                        <span className="text-[13px] text-slate-300">
                                            {pendingNextQuestion
                                                ? 'Review complete. Continue when ready for the next question.'
                                                : 'Type your answer or use the mic above.'}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={nextQuestion}
                                            className="rounded-full border border-white/12 px-3 py-1.5 text-[11px] font-semibold text-slate-200"
                                        >
                                            {pendingNextQuestion ? 'Ask Next Question' : 'Skip'}
                                        </button>
                                    </div>
                                </div>

                                <div className="rounded-[24px] border border-[#2a3c78] bg-[linear-gradient(180deg,rgba(16,28,63,0.98),rgba(10,18,44,0.98))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                                    <div className="flex items-center gap-2">
                                        <span className="flex size-8 items-center justify-center rounded-full bg-[#5b5af6] text-[13px] font-semibold text-white">3</span>
                                        <span className="text-[18px] font-semibold text-white">AI Analysis</span>
                                    </div>

                                    <div className="mt-5 rounded-[20px] border border-white/10 bg-white/5 px-4 py-4">
                                        <div className="flex items-center gap-4">
                                            <div className="relative flex size-24 items-center justify-center rounded-full border-[6px] border-emerald-400 text-[34px] font-semibold text-white">
                                                {overallScore}
                                            </div>
                                            <div>
                                                <div className="text-[13px] text-slate-300">Overall Score</div>
                                                <div className="mt-1 text-[22px] font-semibold text-white">
                                                    {answerState?.correct ? 'Great Job!' : 'Keep Improving!'}
                                                </div>
                                                <div className="mt-1 text-[13px] text-amber-300">
                                                    {answerState?.message ?? 'Submit an answer to see your analysis.'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-3">
                                        {liveMetrics.map((metric) => {
                                            const score = metricScore(metric.value);
                                            const barTone = {
                                                green: 'from-emerald-400 to-green-500',
                                                blue: 'from-sky-400 to-blue-500',
                                                emerald: 'from-violet-400 to-fuchsia-500',
                                                amber: 'from-orange-400 to-pink-500',
                                            }[metric.tone];

                                            return (
                                                <div key={metric.label}>
                                                    <div className="flex items-center justify-between gap-3 text-[13px]">
                                                        <span className="text-slate-200">{metric.label}</span>
                                                        <span className="text-slate-400">{score}/100</span>
                                                    </div>
                                                    <div className="mt-2 h-2.5 rounded-full bg-white/8">
                                                        <div
                                                            className={`h-2.5 rounded-full bg-gradient-to-r ${barTone}`}
                                                            style={{ width: `${score}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-[24px] border border-[#2a3c78] bg-[linear-gradient(180deg,rgba(16,28,63,0.98),rgba(10,18,44,0.98))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                                <div className="flex items-center gap-2">
                                    <span className="flex size-8 items-center justify-center rounded-full bg-[#5b5af6] text-[13px] font-semibold text-white">4</span>
                                    <span className="text-[18px] font-semibold text-white">AI Feedback</span>
                                </div>

                                {aiReply ? (
                                    <div className="mt-4 flex items-start gap-3 rounded-[18px] border border-white/8 bg-white/5 px-4 py-4">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10">
                                            <Bot className="size-5 text-cyan-200" />
                                        </div>
                                        <p className="text-[16px] leading-7 text-slate-100">{aiReply}</p>
                                    </div>
                                ) : null}

                                <div className="mt-4 grid gap-4 xl:grid-cols-4">
                                    <div className="rounded-[18px] border border-white/8 bg-white/[0.03] p-4">
                                        <div className="text-[14px] font-semibold text-fuchsia-300">Better Answer Suggestion</div>
                                        <p className="mt-3 text-[14px] leading-7 text-slate-200">
                                            {idealAnswer || correctedAnswer || 'Submit your answer to get a better response suggestion.'}
                                        </p>
                                    </div>

                                    <div className="rounded-[18px] border border-white/8 bg-white/[0.03] p-4">
                                        <div className="text-[14px] font-semibold text-emerald-300">Better Vocabulary</div>
                                        <ul className="mt-3 space-y-2 text-[14px] text-slate-200">
                                            {['Clear', 'Confident', 'Curious', 'Accurate'].map((word) => (
                                                <li key={word} className="flex items-center gap-2">
                                                    <span className="size-1.5 rounded-full bg-emerald-400" />
                                                    {word}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="rounded-[18px] border border-white/8 bg-white/[0.03] p-4">
                                        <div className="text-[14px] font-semibold text-rose-300">Common Mistakes</div>
                                        <ul className="mt-3 space-y-2 text-[14px] text-slate-200">
                                            {(mistakes.length > 0 ? mistakes : ['Sentence structure', 'Missing detail', 'Need clearer explanation']).map((mistake) => (
                                                <li key={mistake} className="flex items-start gap-2">
                                                    <span className="mt-2 size-1.5 rounded-full bg-rose-400" />
                                                    <span>{mistake}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div className="rounded-[18px] border border-white/8 bg-white/[0.03] p-4">
                                        <div className="text-[14px] font-semibold text-lime-300">Pronunciation Tip</div>
                                        <div className="mt-3 text-[22px] font-semibold text-white">
                                            {currentSubject.split(' ')[0].toLowerCase()}
                                        </div>
                                        <div className="mt-1 text-[13px] text-slate-400">Replay and answer a little slower for more clarity.</div>
                                        <button
                                            type="button"
                                            onClick={toggleQuestionAudio}
                                            disabled={!speechSupported}
                                            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-white/10 bg-white/5 px-3 py-2.5 text-[13px] font-semibold text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <Volume2 className="size-4" />
                                            Replay
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : isSpeakingPage ? (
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
                                <p className="mt-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-teal-600">
                                    Subject: {currentSubject}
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
                                        Skip Question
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

                                {idealAnswer ? (
                                    <div className="mt-3 rounded-[16px] bg-emerald-50 px-3 py-3 text-[13px] text-emerald-700">
                                        <span className="font-semibold">Correct Answer:</span> {idealAnswer}
                                    </div>
                                ) : null}

                                {aiReply ? (
                                    <div className="mt-3 rounded-[16px] bg-sky-50 px-3 py-3 text-[13px] text-sky-700">
                                        <span className="font-semibold">AI Tutor:</span> {aiReply}
                                    </div>
                                ) : null}

                                {mistakes.length > 0 ? (
                                    <div className="mt-3 rounded-[16px] bg-amber-50 px-3 py-3 text-[13px] text-amber-800">
                                        <div className="font-semibold">Mistakes to fix</div>
                                        <ul className="mt-2 list-disc space-y-1 pl-5">
                                            {mistakes.map((mistake) => (
                                                <li key={mistake}>{mistake}</li>
                                            ))}
                                        </ul>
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
                                <p className="mt-2 text-[12px] font-medium text-teal-700">
                                    Subjects in your class: {speaking_practice.quiz.subject_pool.join(', ')}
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
                ) : (
                    <div className="overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.14),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(16,185,129,0.12),transparent_24%),linear-gradient(180deg,#ffffff,#f7fbff)] shadow-[0_18px_42px_rgba(15,23,42,0.06)]">
                        <div className="border-b border-[var(--dashboard-line)] px-6 py-5">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className={`flex size-12 items-center justify-center rounded-[18px] ${activeCard.bgClassName}`}>
                                        <activeCard.icon className={`size-6 ${activeCard.iconClassName}`} />
                                    </div>
                                    <div>
                                        <h2 className="text-[24px] font-semibold text-[var(--dashboard-heading)]">
                                            {activeCard.title}
                                        </h2>
                                        <p className="mt-1 text-[14px] text-[var(--dashboard-muted)]">
                                            {activeCard.description}
                                        </p>
                                    </div>
                                </div>

                                <Link
                                    href={routes.assistant_home}
                                    className="rounded-full border border-[var(--dashboard-line)] bg-white px-4 py-2 text-[13px] font-semibold text-[var(--dashboard-heading)] no-underline"
                                >
                                    Back to all tools
                                </Link>
                            </div>
                        </div>

                        <div className="grid gap-5 px-6 py-6 xl:grid-cols-[minmax(0,1.2fr)_320px]">
                            <div className="space-y-4">
                                <div className="rounded-[24px] border border-sky-100 bg-white/90 p-5 shadow-[0_12px_30px_rgba(14,165,233,0.08)]">
                                    <div className="text-[12px] font-semibold uppercase tracking-[0.14em] text-sky-600">
                                        Practice Zone
                                    </div>
                                    <p className="mt-3 text-[18px] leading-8 text-[var(--dashboard-heading)]">
                                        {active_module === 'debate-arena' && 'Challenge the AI with a topic, build arguments, and improve rebuttal confidence.'}
                                        {active_module === 'group-discussion' && 'Practice clear speaking turns, respectful responses, and topic flow for GD rounds.'}
                                        {active_module === 'interview-practice' && 'Train with realistic interview prompts and improve confidence before your next round.'}
                                        {active_module === 'translator' && 'Translate school phrases between English and Hindi and understand them in context.'}
                                    </p>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    {[
                                        active_module === 'debate-arena' ? 'Topic cards with for/against positions' : null,
                                        active_module === 'group-discussion' ? 'Round timer with communication prompts' : null,
                                        active_module === 'interview-practice' ? 'HR, school, and viva style question sets' : null,
                                        active_module === 'translator' ? 'Quick phrase translation with easy examples' : null,
                                        active_module === 'debate-arena' ? 'AI scoring for clarity, logic, and confidence' : null,
                                        active_module === 'group-discussion' ? 'Participation, structure, and clarity feedback' : null,
                                        active_module === 'interview-practice' ? 'Answer framing tips and ideal responses' : null,
                                        active_module === 'translator' ? 'Meaning, pronunciation, and usage tips' : null,
                                    ].filter(Boolean).map((item) => (
                                        <div
                                            key={item}
                                            className="rounded-[22px] border border-[var(--dashboard-line)] bg-white px-4 py-4 text-[14px] leading-7 text-[var(--dashboard-heading)]"
                                        >
                                            {item}
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white p-5 shadow-[0_12px_28px_rgba(15,23,42,0.05)]">
                                <div className="text-[15px] font-semibold text-[var(--dashboard-heading)]">
                                    Suggested Use
                                </div>
                                <div className="mt-4 space-y-3 text-[14px] leading-7 text-[var(--dashboard-muted)]">
                                    <p>Use this page as a dedicated practice room for one communication skill at a time.</p>
                                    <p>Speaking Practice and AI Q&amp;A are fully interactive today. The rest now have their own designed pages and are ready for feature wiring next.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {isAiQnaPage ? null : (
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
                )}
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
