import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type Student = {
    id: number;
    first_name: string;
    last_name: string;
    email: string;
    is_active: boolean;
};

type StudentsProps = {
    students: {
        data: Student[];
        per_page: number;
        total: number;
    };
};

export default function StudentIndex({ students }: StudentsProps) {
    return (
        <section>
            <h3 className="mb-4">Students</h3>
            <DataTable
                columns={[
                    { label: 'Name', key: 'first_name', render: (student: Student) => `${student.first_name} ${student.last_name}` },
                    { label: 'Email', key: 'email' },
                    {
                        label: 'Status',
                        key: 'is_active',
                        render: (student: Student) =>
                            student.is_active ? <span className="badge bg-success">Active</span> : <span className="badge bg-secondary">Inactive</span>,
                    },
                ]}
                rows={students.data}
            />
        </section>
    );
}

StudentIndex.layout = (page: React.ReactNode) => <TenantLayout>{page}</TenantLayout>;
