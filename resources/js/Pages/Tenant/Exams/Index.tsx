import { Link } from '@inertiajs/react';
import { ArrowRight, Armchair } from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

type ExamRow = {
    id: number;
    name: string;
    date: string;
    max_score: number;
    pass_score: number;
    school_class?: {
        name: string;
    };
    subject?: {
        name: string;
    };
};

type ExamsProps = {
    exams: {
        data: ExamRow[];
    };
    routes: {
        seating_arrangement: string | null;
    };
};

export default function ExamsIndex({ exams, routes }: ExamsProps) {
    return (
        <div className="space-y-6">
            {routes.seating_arrangement ? (
                <DashboardSection
                    title="Final Exam Seating"
                    subtitle="Build room-wise seating arrangements with row, column, single-seat, double-seat, and skipped roll-number handling, then print each room in a clean exam format."
                    action={
                        <Link
                            href={routes.seating_arrangement}
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                        >
                            <Armchair className="mr-2 size-4" />
                            Open seating tool
                        </Link>
                    }
                >
                    <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 p-5 text-sm leading-6 text-[var(--dashboard-muted)]">
                        Set school name, exam name, room number, rows, columns, and per-column roll ranges. The preview prints each room with a seating table on top and range description below.
                    </div>
                </DashboardSection>
            ) : null}

            <DashboardSection title="Exam Schedule" subtitle="Review the exam list currently available for this school tenant.">
                <DataTable
                    columns={[
                        { label: 'Name', key: 'name' },
                        {
                            label: 'Class',
                            key: 'school_class',
                            render: (exam: ExamRow) => exam.school_class?.name ?? '-',
                        },
                        {
                            label: 'Subject',
                            key: 'subject',
                            render: (exam: ExamRow) => exam.subject?.name ?? '-',
                        },
                        { label: 'Date', key: 'date' },
                        { label: 'Max', key: 'max_score' },
                        { label: 'Pass', key: 'pass_score' },
                    ]}
                    rows={exams.data}
                />

                {routes.seating_arrangement ? (
                    <div className="mt-4 flex justify-end">
                        <Link
                            href={routes.seating_arrangement}
                            className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            Generate final seating arrangement
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                ) : null}
            </DashboardSection>
        </div>
    );
}

ExamsIndex.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
