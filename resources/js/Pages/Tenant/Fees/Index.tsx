import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type FeeRow = {
    id: number;
    student_id: number;
    amount: string;
    status: string;
    due_date: string;
    paid_at: string | null;
};

type FeesProps = {
    fees: {
        data: FeeRow[];
    };
};

export default function FeesIndex({ fees }: FeesProps) {
    return (
        <section>
            <h3 className="mb-4">Fees</h3>
            <DataTable
                columns={[
                    { label: 'Student ID', key: 'student_id' },
                    { label: 'Amount', key: 'amount' },
                    { label: 'Due', key: 'due_date' },
                    { label: 'Paid', key: 'paid_at' },
                    {
                        label: 'Status',
                        key: 'status',
                        render: (fee: FeeRow) => (
                            <span
                                className={`badge bg-${fee.status === 'paid' ? 'success' : fee.status === 'overdue' ? 'danger' : 'secondary'}`}
                            >
                                {fee.status}
                            </span>
                        ),
                    },
                ]}
                rows={fees.data}
            />
        </section>
    );
}

FeesIndex.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
