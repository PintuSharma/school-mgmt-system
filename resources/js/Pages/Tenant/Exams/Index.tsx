import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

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
};

export default function ExamsIndex({ exams }: ExamsProps) {
    return (
        <section>
            <h3 className="mb-4">Exams</h3>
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
        </section>
    );
}

ExamsIndex.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
