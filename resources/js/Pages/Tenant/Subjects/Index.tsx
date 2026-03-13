import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type SubjectRow = {
    id: number;
    name: string;
    code: string | null;
    school_class?: {
        name: string;
    };
};

type SubjectsProps = {
    subjects: {
        data: SubjectRow[];
    };
};

export default function SubjectsIndex({ subjects }: SubjectsProps) {
    return (
        <section>
            <h3 className="mb-4">Subjects</h3>
            <DataTable
                columns={[
                    { label: 'Subject', key: 'name' },
                    { label: 'Code', key: 'code' },
                    {
                        label: 'Class',
                        key: 'school_class',
                        render: (row: SubjectRow) => row.school_class?.name ?? '-',
                    },
                ]}
                rows={subjects.data}
            />
        </section>
    );
}

SubjectsIndex.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
