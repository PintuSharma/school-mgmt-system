import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';
import { Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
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
    can_manage: boolean;
    routes: {
        create: string | null;
    };
};

export default function ClassesIndex({ classes, can_manage, routes }: ClassesProps) {
    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="mb-0">Classes</h3>
                {can_manage && routes.create ? (
                    <Link
                        href={routes.create}
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                    >
                        <Plus className="mr-2 size-4" />
                        Create class
                    </Link>
                ) : null}
            </div>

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
