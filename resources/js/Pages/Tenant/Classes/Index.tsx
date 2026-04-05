import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';
import { Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import React from 'react';

type ClassRow = {
    id: number;
    name: string;
    name_en: string;
    name_hi: string | null;
    section: string | null;
    section_en: string | null;
    section_hi: string | null;
    grade: string | null;
    grade_en: string | null;
    grade_hi: string | null;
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

export default function ClassesIndex({
    classes,
    can_manage,
    routes,
}: ClassesProps) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');

    const localizedRows = classes.data.map((row) => ({
        ...row,
        display_name:
            language === 'hi'
                ? row.name_hi || row.name_en
                : row.name_en || row.name_hi || row.name,
        display_section:
            language === 'hi'
                ? row.section_hi || row.section_en
                : row.section_en || row.section_hi || row.section,
        display_grade:
            language === 'hi'
                ? row.grade_hi || row.grade_en
                : row.grade_en || row.grade_hi || row.grade,
    }));

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h3 className="mb-0">Classes</h3>
                    <div className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-white p-1">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${language === option ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]' : 'text-[var(--dashboard-heading)]'}`}
                                onClick={() => setLanguage(option)}
                            >
                                {option === 'en' ? 'English' : 'Hindi'}
                            </button>
                        ))}
                    </div>
                </div>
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
                    { label: 'Name', key: 'display_name' },
                    { label: 'Section', key: 'display_section' },
                    { label: 'Grade', key: 'display_grade' },
                    { label: 'Students', key: 'students_count' },
                ]}
                rows={localizedRows}
            />
        </section>
    );
}

ClassesIndex.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
