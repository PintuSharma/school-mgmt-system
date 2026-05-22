import {
    AudioLines,
    BadgeHelp,
    BriefcaseBusiness,
    Languages,
    Mic,
    UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type StudyAssistantModuleKey =
    | 'speaking-practice'
    | 'ai-qna'
    | 'debate-arena'
    | 'group-discussion'
    | 'interview-practice'
    | 'translator';

export type StudyAssistantModuleCard = {
    key: StudyAssistantModuleKey;
    title: string;
    subtitle: string;
    description: string;
    icon: LucideIcon;
    iconClassName: string;
    bgClassName: string;
};

export const studyAssistantModuleCards: StudyAssistantModuleCard[] = [
    {
        key: 'speaking-practice',
        title: 'Speaking Practice',
        subtitle: 'Talk with AI in real time',
        description: 'Practice spoken English, answer by voice, and get instant AI coaching.',
        icon: Mic,
        iconClassName: 'text-violet-600',
        bgClassName: 'bg-violet-100',
    },
    {
        key: 'ai-qna',
        title: 'AI Q&A',
        subtitle: 'Answer AI questions',
        description: 'Open a live question round with AI prompts, timing, and feedback analysis.',
        icon: BadgeHelp,
        iconClassName: 'text-teal-600',
        bgClassName: 'bg-teal-100',
    },
    {
        key: 'debate-arena',
        title: 'Debate Arena',
        subtitle: 'Debate with AI',
        description: 'Take a side, defend your ideas, and sharpen arguments with AI rebuttals.',
        icon: AudioLines,
        iconClassName: 'text-orange-600',
        bgClassName: 'bg-orange-100',
    },
    {
        key: 'group-discussion',
        title: 'Group Discussion',
        subtitle: 'Discuss with AI',
        description: 'Simulate GD rounds with themes, discussion prompts, and communication tips.',
        icon: UserRound,
        iconClassName: 'text-blue-600',
        bgClassName: 'bg-blue-100',
    },
    {
        key: 'interview-practice',
        title: 'Interview Practice',
        subtitle: 'Mock interviews',
        description: 'Prepare for school, college, and career interviews with guided mock rounds.',
        icon: BriefcaseBusiness,
        iconClassName: 'text-fuchsia-600',
        bgClassName: 'bg-fuchsia-100',
    },
    {
        key: 'translator',
        title: 'Translator',
        subtitle: 'Eng to Hindi',
        description: 'Translate phrases quickly and learn the meaning with classroom context.',
        icon: Languages,
        iconClassName: 'text-cyan-600',
        bgClassName: 'bg-cyan-100',
    },
];
