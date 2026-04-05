import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type AttendanceRow = {
    id: number;
    date: string;
    status: string;
    student?: {
        first_name: string;
        last_name: string;
    };
};

type AttendanceProps = {
    attendance: AttendanceRow[];
};

export default function AttendanceIndex({ attendance }: AttendanceProps) {
    return (
        <section>
            <h3 className="mb-4">Attendance</h3>
            <DataTable
                columns={[
                    {
                        label: 'Student',
                        key: 'student',
                        render: (row: AttendanceRow) =>
                            row.student
                                ? `${row.student.first_name} ${row.student.last_name}`
                                : 'Unknown',
                    },
                    { label: 'Date', key: 'date' },
                    { label: 'Status', key: 'status' },
                ]}
                rows={attendance}
            />
        </section>
    );
}

AttendanceIndex.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
