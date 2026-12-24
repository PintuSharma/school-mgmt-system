import { Link } from '@inertiajs/react';
import { Eye, Plus } from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type PaperRow = {
    id: number;
    title: string;
    exam_type: string;
    language_mode: string;
    status: string;
    scheduled_on: string | null;
    max_marks: number;
    duration_minutes: number;
    class_name: string | null;
    subject_name: string | null;
    sections_count: number;
    questions_count: number;
    show_url: string;
};

type Props = {
    papers: {
        data: PaperRow[];
        total: number;
    };
    can_manage: boolean;
    routes: {
        create: string | null;
    };
};

function labelize(value: string) {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function QuestionPaperIndex({
    papers,
    can_manage,
    routes,
}: Props) {
    return (
        <div className="space-y-6">
            {can_manage && routes.create ? (
                <div className="flex justify-end">
                    <Link
                        href={routes.create}
                        className="inline-flex w-full items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg sm:w-auto"
                    >
                        <Plus className="mr-2 size-4" />
                        Generate question paper
                    </Link>
                </div>
            ) : null}

            <DashboardSection
                title="Question Paper Generator"
                subtitle={`${papers.total} paper${papers.total === 1 ? '' : 's'} created for this school. Create test, ardhvarshik, and varshik papers in English, Hindi, or bilingual format.`}
            >
                <DataTable
                    ajaxUrl={window.location.pathname}
                    defaultPageLength={25}
                    columns={[
                        { label: 'Title', key: 'title' },
                        {
                            label: 'Exam',
                            key: 'exam_type',
                            render: (paper: PaperRow) =>
                                labelize(paper.exam_type),
                        },
                        {
                            label: 'Class / Subject',
                            key: 'class_name',
                            orderable: false,
                            render: (paper: PaperRow) =>
                                [paper.class_name, paper.subject_name]
                                    .filter(Boolean)
                                    .join(' / ') || 'Not linked',
                        },
                        {
                            label: 'Language',
                            key: 'language_mode',
                            render: (paper: PaperRow) =>
                                labelize(paper.language_mode),
                        },
                        {
                            label: 'Structure',
                            key: 'sections_count',
                            searchable: false,
                            render: (paper: PaperRow) =>
                                `${paper.sections_count} sections / ${paper.questions_count} questions`,
                        },
                        {
                            label: 'Paper Info',
                            key: 'max_marks',
                            render: (paper: PaperRow) =>
                                `${paper.max_marks} marks / ${paper.duration_minutes} min`,
                        },
                        {
                            label: 'Status',
                            key: 'status',
                            filterType: 'select',
                            filterOptions: ['draft', 'published'],
                            render: (paper: PaperRow) => labelize(paper.status),
                        },
                        {
                            label: 'Preview',
                            orderable: false,
                            searchable: false,
                            key: 'show_url',
                            render: (paper: PaperRow) => (
                                <Link
                                    href={paper.show_url}
                                    className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                >
                                    <Eye className="size-3.5" />
                                    Open
                                </Link>
                            ),
                        },
                    ]}
                    rows={papers.data}
                />
            </DashboardSection>
        </div>
    );
}

QuestionPaperIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Question Papers">{page}</TenantLayout>
);
