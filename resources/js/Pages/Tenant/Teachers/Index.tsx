import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type Teacher = {
    id: number;
    name: string;
    email: string;
    subject: string | null;
};

type TeachersProps = {
    teachers: {
        data: Teacher[];
    };
};

export default function TeacherIndex({ teachers }: TeachersProps) {
    return (
        <section>
            <h3 className="mb-4">Teachers</h3>
            <DataTable
                columns={[
                    { label: 'Name', key: 'name' },
                    { label: 'Email', key: 'email' },
                    { label: 'Subject', key: 'subject' },
                ]}
                rows={teachers.data}
            />
        </section>
    );
}

TeacherIndex.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
