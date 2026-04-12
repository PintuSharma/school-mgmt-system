import DataTable from '@/Components/DataTable';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import TenantLayout from '@/Layouts/TenantLayout';
import InputError from '@/components/input-error';
import { useForm } from '@inertiajs/react';
import React from 'react';

type SubjectRow = {
    id: number;
    name: string;
    name_en: string;
    name_hi: string | null;
    code: string | null;
    code_en: string | null;
    code_hi: string | null;
    stream: string | null;
    pattern_name: string | null;
    pattern_name_en: string | null;
    pattern_name_hi: string | null;
    subject_type: string;
    max_marks: string | null;
    pass_marks: string | null;
    sort_order: number;
    school_class?: {
        name: string;
        name_en: string;
        name_hi: string | null;
        section_en: string | null;
        section_hi: string | null;
    } | null;
};

type ClassOption = {
    id: number;
    name: string;
    section: string;
    label_en: string;
    label_hi: string;
};

type SubjectsProps = {
    subjects: {
        data: SubjectRow[];
    };
    can_manage: boolean;
    class_options: ClassOption[];
    routes: {
        store: string | null;
    };
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/85 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400';

function streamLabel(value: string | null, language: 'en' | 'hi') {
    if (!value || value === 'all') {
        return language === 'hi' ? 'सभी' : 'All';
    }

    if (value === 'arts') {
        return language === 'hi' ? 'कला' : 'Arts';
    }

    if (value === 'commerce') {
        return language === 'hi' ? 'वाणिज्य' : 'Commerce';
    }

    if (value === 'science') {
        return language === 'hi' ? 'विज्ञान' : 'Science';
    }

    return value;
}

export default function SubjectsIndex({
    subjects,
    can_manage,
    class_options,
    routes,
}: SubjectsProps) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const classNames = React.useMemo(
        () =>
            Array.from(new Set(class_options.map((option) => option.name))).filter(
                Boolean,
            ),
        [class_options],
    );
    const form = useForm({
        class_id: '',
        class_name: '',
        section: '',
        name_en: '',
        name_hi: '',
        code_en: '',
        code_hi: '',
        stream: 'all',
        pattern_name_en: '',
        pattern_name_hi: '',
        subject_type: 'compulsory',
        max_marks: '',
        pass_marks: '',
        sort_order: '0',
    });
    const availableSections = React.useMemo(
        () =>
            class_options.filter(
                (option) => option.name === form.data.class_name,
            ),
        [class_options, form.data.class_name],
    );

    const rows = subjects.data.map((row) => {
        const className = row.school_class
            ? language === 'hi'
                ? row.school_class.name_hi || row.school_class.name_en
                : row.school_class.name_en ||
                  row.school_class.name_hi ||
                  row.school_class.name
            : '-';
        const section = row.school_class
            ? language === 'hi'
                ? row.school_class.section_hi || row.school_class.section_en
                : row.school_class.section_en || row.school_class.section_hi
            : null;

        return {
            ...row,
            display_name:
                language === 'hi'
                    ? row.name_hi || row.name_en
                    : row.name_en || row.name_hi || row.name,
            display_code:
                language === 'hi'
                    ? row.code_hi || row.code_en
                    : row.code_en || row.code_hi || row.code,
            display_class: [className, section].filter(Boolean).join(' - '),
            display_pattern:
                language === 'hi'
                    ? row.pattern_name_hi ||
                      row.pattern_name_en ||
                      row.pattern_name
                    : row.pattern_name_en ||
                      row.pattern_name_hi ||
                      row.pattern_name ||
                      '-',
            display_stream: streamLabel(row.stream, language),
        };
    });

    return (
        <div className="space-y-6">
            <DashboardSection
                title="Subject Setup"
                subtitle="Configure class-wise subjects with stream, pattern, and bilingual labels so marks entry can use the same subject table."
            >
                <div className="mb-4 flex items-center gap-3">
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
                        { label: 'Class', key: 'display_class' },
                        { label: 'Stream', key: 'display_stream' },
                        { label: 'Pattern', key: 'display_pattern' },
                        { label: 'Type', key: 'subject_type' },
                        { label: 'Max', key: 'max_marks' },
                        { label: 'Pass', key: 'pass_marks' },
                    ]}
                    rows={rows}
                />
            </DashboardSection>

            {can_manage && routes.store ? (
                <DashboardSection
                    title="Add Subject"
                    subtitle="Add subjects for each class and stream. Use pattern for combinations such as optional subject groups."
                >
                    <form
                        className="grid gap-4 lg:grid-cols-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(routes.store!, {
                                preserveScroll: true,
                                onSuccess: () =>
                                    form.reset(
                                        'name_en',
                                        'name_hi',
                                        'code_en',
                                        'code_hi',
                                        'pattern_name_en',
                                        'pattern_name_hi',
                                        'max_marks',
                                        'pass_marks',
                                        'sort_order',
                                    ),
                            });
                        }}
                    >
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Class
                            </label>
                            <select
                                className={inputClassName}
                                value={form.data.class_name}
                                onChange={(event) =>
                                    form.setData({
                                        ...form.data,
                                        class_name: event.target.value,
                                        section: '',
                                        class_id: '',
                                    })
                                }
                            >
                                <option value="">Select class</option>
                                {classNames.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                className="mt-2"
                                message={form.errors.class_id}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Section
                            </label>
                            <select
                                className={inputClassName}
                                value={form.data.section}
                                onChange={(event) => {
                                    const nextSection = event.target.value;
                                    const matchedClass = class_options.find(
                                        (option) =>
                                            option.name ===
                                                form.data.class_name &&
                                            option.section === nextSection,
                                    );

                                    form.setData({
                                        ...form.data,
                                        section: nextSection,
                                        class_id: matchedClass
                                            ? String(matchedClass.id)
                                            : '',
                                    });
                                }}
                                disabled={!form.data.class_name}
                            >
                                <option value="">Select section</option>
                                {availableSections.map((option) => (
                                    <option
                                        key={`${option.name}-${option.section}-${option.id}`}
                                        value={option.section}
                                    >
                                        {option.section}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                className="mt-2"
                                message={form.errors.class_id}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Subject name (English)
                            </label>
                            <input
                                className={inputClassName}
                                value={form.data.name_en}
                                onChange={(event) =>
                                    form.setData('name_en', event.target.value)
                                }
                            />
                            <InputError
                                className="mt-2"
                                message={form.errors.name_en}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Subject name (Hindi)
                            </label>
                            <input
                                className={inputClassName}
                                value={form.data.name_hi}
                                onChange={(event) =>
                                    form.setData('name_hi', event.target.value)
                                }
                            />
                            <InputError
                                className="mt-2"
                                message={form.errors.name_hi}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Code (English)
                            </label>
                            <input
                                className={inputClassName}
                                value={form.data.code_en}
                                onChange={(event) =>
                                    form.setData('code_en', event.target.value)
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Code (Hindi)
                            </label>
                            <input
                                className={inputClassName}
                                value={form.data.code_hi}
                                onChange={(event) =>
                                    form.setData('code_hi', event.target.value)
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Stream
                            </label>
                            <select
                                className={inputClassName}
                                value={form.data.stream}
                                onChange={(event) =>
                                    form.setData('stream', event.target.value)
                                }
                            >
                                <option value="all">All</option>
                                <option value="arts">Arts</option>
                                <option value="commerce">Commerce</option>
                                <option value="science">Science</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Pattern (English)
                            </label>
                            <input
                                className={inputClassName}
                                placeholder="Optional Group A"
                                value={form.data.pattern_name_en}
                                onChange={(event) =>
                                    form.setData(
                                        'pattern_name_en',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Pattern (Hindi)
                            </label>
                            <input
                                className={inputClassName}
                                value={form.data.pattern_name_hi}
                                onChange={(event) =>
                                    form.setData(
                                        'pattern_name_hi',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Subject type
                            </label>
                            <select
                                className={inputClassName}
                                value={form.data.subject_type}
                                onChange={(event) =>
                                    form.setData(
                                        'subject_type',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="compulsory">Compulsory</option>
                                <option value="optional">Optional</option>
                                <option value="practical">Practical</option>
                                <option value="additional">Additional</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Max marks
                            </label>
                            <input
                                className={inputClassName}
                                type="number"
                                step="0.01"
                                value={form.data.max_marks}
                                onChange={(event) =>
                                    form.setData(
                                        'max_marks',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Pass marks
                            </label>
                            <input
                                className={inputClassName}
                                type="number"
                                step="0.01"
                                value={form.data.pass_marks}
                                onChange={(event) =>
                                    form.setData(
                                        'pass_marks',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Sort order
                            </label>
                            <input
                                className={inputClassName}
                                type="number"
                                value={form.data.sort_order}
                                onChange={(event) =>
                                    form.setData(
                                        'sort_order',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        <div className="lg:col-span-3">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60"
                                disabled={form.processing}
                            >
                                Save subject
                            </button>
                        </div>
                    </form>
                </DashboardSection>
            ) : null}
        </div>
    );
}

SubjectsIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Subjects">{page}</TenantLayout>
);
