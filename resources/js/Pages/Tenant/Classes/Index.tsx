import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type ClassRow = {
    id: number;
    name: string;
    section: string | null;
    grade: string | null;
    students_count: number;
};

type ClassesProps = {
    classes: {
        data: ClassRow[];
    };
};

export default function ClassesIndex({ classes }: ClassesProps) {
    return (
        <section>
            <h3 className="mb-4">Classes</h3>
            <DataTable
                columns={[
                    { label: 'Name', key: 'name' },
                    { label: 'Section', key: 'section' },
                    { label: 'Grade', key: 'grade' },
                    { label: 'Students', key: 'students_count' },
                ]}
                rows={classes.data}
            />
        </section>
    );
}

ClassesIndex.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
