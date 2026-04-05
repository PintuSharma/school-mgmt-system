import TenantLayout from '@/Layouts/TenantLayout';
import DataTable from '@/Components/DataTable';
import React from 'react';

type SubjectRow = {
    id: number;
    name: string;
    name_en: string;
    name_hi: string | null;
    code: string | null;
    code_en: string | null;
    code_hi: string | null;
    school_class?: {
        name: string;
        name_en: string;
        name_hi: string | null;
    };
};

type SubjectsProps = {
    subjects: {
        data: SubjectRow[];
    };
};

export default function SubjectsIndex({ subjects }: SubjectsProps) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const rows = subjects.data.map((row) => ({
        ...row,
        display_name:
            language === 'hi'
                ? row.name_hi || row.name_en
                : row.name_en || row.name_hi || row.name,
        display_code:
            language === 'hi'
                ? row.code_hi || row.code_en
                : row.code_en || row.code_hi || row.code,
        display_class: row.school_class
            ? language === 'hi'
                ? row.school_class.name_hi || row.school_class.name_en
                : row.school_class.name_en ||
                  row.school_class.name_hi ||
                  row.school_class.name
            : '-',
    }));

    return (
        <section>
            <div className="mb-4 flex items-center gap-3">
                <h3 className="mb-0">Subjects</h3>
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
            <DataTable
                columns={[
                    { label: 'Subject', key: 'display_name' },
                    { label: 'Code', key: 'display_code' },
                    {
                        label: 'Class',
                        key: 'school_class',
                        render: (row: SubjectRow & { display_class: string }) =>
                            row.display_class,
                    },
                ]}
                rows={rows}
            />
        </section>
    );
}

SubjectsIndex.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
