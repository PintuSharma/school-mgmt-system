import { useForm } from '@inertiajs/react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import DataTable from '@/Components/DataTable';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type AssignedClass = {
    name: string;
    name_en: string;
    name_hi: string | null;
    section_en: string | null;
    section_hi: string | null;
};

type SubjectRow = {
    id: number;
    name: string;
    name_en: string;
    name_hi: string | null;
    code_en?: string | null;
    code_hi?: string | null;
    credits?: number;
    stream?: string | null;
    pattern_name_en?: string | null;
    pattern_name_hi?: string | null;
    subject_type?: string;
    max_marks?: string | null;
    pass_marks?: string | null;
    sort_order?: number;
    is_active?: boolean;
    classes: AssignedClass[];
};

type ClassOption = {
    id: number;
    label_en: string;
    label_hi: string;
};

type SubjectsProps = {
    subjects: SubjectRow[];
    can_manage: boolean;
    show_listing: boolean;
    show_create: boolean;
    class_options: ClassOption[];
    routes: {
        store: string | null;
        assign_classes: string | null;
    };
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/85 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400';

export default function SubjectsIndex({
    subjects,
    can_manage,
    show_listing,
    show_create,
    class_options,
    routes,
}: SubjectsProps) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const [editingSubject, setEditingSubject] = React.useState<number | null>(
        null,
    );
    const createForm = useForm({
        name_en: '',
        name_hi: '',
        code_en: '',
        code_hi: '',
        credits: '3',
        stream: 'all',
        pattern_name_en: '',
        pattern_name_hi: '',
        subject_type: 'compulsory',
        max_marks: '',
        pass_marks: '',
        sort_order: '0',
        is_active: true,
    });
    const assignForm = useForm({
        subject_id: '',
        class_ids: [] as string[],
    });

    const startEditing = (subject: SubjectRow) => {
        setEditingSubject(subject.id);
        createForm.setData({
            name_en: subject.name_en || '',
            name_hi: subject.name_hi || '',
            code_en: subject.code_en || '',
            code_hi: subject.code_hi || '',
            credits: String(subject.credits ?? 3),
            stream: subject.stream || 'all',
            pattern_name_en: subject.pattern_name_en || '',
            pattern_name_hi: subject.pattern_name_hi || '',
            subject_type: subject.subject_type || 'compulsory',
            max_marks: subject.max_marks || '',
            pass_marks: subject.pass_marks || '',
            sort_order: String(subject.sort_order ?? 0),
            is_active: subject.is_active ?? true,
        });
        window.scrollTo({
            top: document.body.scrollHeight,
            behavior: 'smooth',
        });
    };

    const rows = subjects.map((row) => ({
        ...row,
        display_name:
            language === 'hi'
                ? row.name_hi || row.name_en
                : row.name_en || row.name_hi || row.name,
        display_class:
            row.classes
                .map((schoolClass) => {
                    const name =
                        language === 'hi'
                            ? schoolClass.name_hi || schoolClass.name_en
                            : schoolClass.name_en ||
                              schoolClass.name_hi ||
                              schoolClass.name;
                    const section =
                        language === 'hi'
                            ? schoolClass.section_hi || schoolClass.section_en
                            : schoolClass.section_en || schoolClass.section_hi;

                    return [name, section].filter(Boolean).join(' - ');
                })
                .join(', ') || '-',
    }));

    const toggleClass = (classId: string) => {
        const selected = assignForm.data.class_ids.includes(classId);

        assignForm.setData(
            'class_ids',
            selected
                ? assignForm.data.class_ids.filter((id) => id !== classId)
                : [...assignForm.data.class_ids, classId],
        );
    };

    return (
        <div className="space-y-6">
            {show_listing ? (
                <DashboardSection
                    title="Subject Setup"
                    subtitle="Create subjects first, then assign them to one or more classes or sections."
                >
                    <div className="mb-4 flex items-center gap-3">
                        <div className="inline-flex rounded-full border border-[var(--dashboard-line)] bg-white">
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
                            { label: 'Subject Name', key: 'display_name' },
                            { label: 'Class Assigned', key: 'display_class' },
                            {
                                label: 'Actions',
                                key: 'id',
                                render: (row: SubjectRow) => (
                                    <button
                                        type="button"
                                        className="rounded-[12px] border px-3 py-2 text-xs font-semibold"
                                        onClick={() => startEditing(row)}
                                    >
                                        Edit
                                    </button>
                                ),
                            },
                        ]}
                        rows={rows}
                    />
                </DashboardSection>
            ) : null}

            {can_manage &&
            (show_create || editingSubject !== null) &&
            routes.store ? (
                <DashboardSection
                    title={
                        editingSubject !== null ? 'Edit Subject' : 'Add Subject'
                    }
                    subtitle="Create a reusable subject name. Class assignment is handled separately below."
                >
                    <form
                        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (editingSubject !== null) {
                                createForm.put(`/subjects/${editingSubject}`);
                            } else {
                                createForm.post(routes.store!, {
                                    preserveScroll: true,
                                    onSuccess: () =>
                                        createForm.reset(
                                            'name_en',
                                            'name_hi',
                                            'code_en',
                                            'code_hi',
                                            'pattern_name_en',
                                            'pattern_name_hi',
                                            'max_marks',
                                            'pass_marks',
                                        ),
                                });
                            }
                        }}
                    >
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Subject Name
                            </label>
                            <input
                                className={inputClassName}
                                value={createForm.data.name_en}
                                onChange={(event) =>
                                    createForm.setData(
                                        'name_en',
                                        event.target.value,
                                    )
                                }
                                placeholder="e.g. Hindi, English, Mathematics, EVS"
                            />
                            <InputError
                                className="mt-2"
                                message={createForm.errors.name_en}
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Subject Name (Hindi)
                            </label>
                            <input
                                className={inputClassName}
                                value={createForm.data.name_hi}
                                onChange={(event) =>
                                    createForm.setData(
                                        'name_hi',
                                        event.target.value,
                                    )
                                }
                                placeholder="जैसे हिंदी, अंग्रेजी, गणित, ईवीएस"
                            />
                            <InputError
                                className="mt-2"
                                message={createForm.errors.name_hi}
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Code (English)
                            </label>
                            <input
                                className={inputClassName}
                                value={createForm.data.code_en}
                                onChange={(event) =>
                                    createForm.setData(
                                        'code_en',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Code (Hindi)
                            </label>
                            <input
                                className={inputClassName}
                                value={createForm.data.code_hi}
                                onChange={(event) =>
                                    createForm.setData(
                                        'code_hi',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Credits
                            </label>
                            <input
                                className={inputClassName}
                                type="number"
                                min="0"
                                max="255"
                                value={createForm.data.credits}
                                onChange={(event) =>
                                    createForm.setData(
                                        'credits',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Stream
                            </label>
                            <select
                                className={inputClassName}
                                value={createForm.data.stream}
                                onChange={(event) =>
                                    createForm.setData(
                                        'stream',
                                        event.target.value,
                                    )
                                }
                            >
                                <option value="all">All</option>
                                <option value="arts">Arts</option>
                                <option value="commerce">Commerce</option>
                                <option value="science">Science</option>
                            </select>
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Pattern (English)
                            </label>
                            <input
                                className={inputClassName}
                                value={createForm.data.pattern_name_en}
                                onChange={(event) =>
                                    createForm.setData(
                                        'pattern_name_en',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Pattern (Hindi)
                            </label>
                            <input
                                className={inputClassName}
                                value={createForm.data.pattern_name_hi}
                                onChange={(event) =>
                                    createForm.setData(
                                        'pattern_name_hi',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Subject Type
                            </label>
                            <select
                                className={inputClassName}
                                value={createForm.data.subject_type}
                                onChange={(event) =>
                                    createForm.setData(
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
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Max Marks
                            </label>
                            <input
                                className={inputClassName}
                                type="number"
                                min="0"
                                step="0.01"
                                value={createForm.data.max_marks}
                                onChange={(event) =>
                                    createForm.setData(
                                        'max_marks',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Pass Marks
                            </label>
                            <input
                                className={inputClassName}
                                type="number"
                                min="0"
                                step="0.01"
                                value={createForm.data.pass_marks}
                                onChange={(event) =>
                                    createForm.setData(
                                        'pass_marks',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <div className="w-full sm:max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Sort Order
                            </label>
                            <input
                                className={inputClassName}
                                type="number"
                                min="0"
                                value={createForm.data.sort_order}
                                onChange={(event) =>
                                    createForm.setData(
                                        'sort_order',
                                        event.target.value,
                                    )
                                }
                            />
                        </div>
                        <label className="flex items-center gap-2 text-sm font-semibold">
                            <input
                                type="checkbox"
                                checked={createForm.data.is_active}
                                onChange={(event) =>
                                    createForm.setData(
                                        'is_active',
                                        event.target.checked,
                                    )
                                }
                            />
                            Active
                        </label>
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60 md:col-span-2 lg:col-span-3"
                            disabled={createForm.processing}
                        >
                            {editingSubject !== null
                                ? 'Update Subject'
                                : 'Add Subject'}
                        </button>
                    </form>
                </DashboardSection>
            ) : null}

            {can_manage && show_listing && routes.assign_classes ? (
                <DashboardSection
                    title="Assign Subject to Classes"
                    subtitle="Choose an existing subject, then select all classes or sections where it should be available."
                >
                    <form
                        className="space-y-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            assignForm.post(routes.assign_classes!, {
                                preserveScroll: true,
                                onSuccess: () => assignForm.reset('class_ids'),
                            });
                        }}
                    >
                        <div className="max-w-xl">
                            <label className="mb-2 block text-sm font-semibold">
                                Subject
                            </label>
                            <select
                                className={inputClassName}
                                value={assignForm.data.subject_id}
                                onChange={(event) =>
                                    assignForm.setData({
                                        ...assignForm.data,
                                        subject_id: event.target.value,
                                        class_ids: [],
                                    })
                                }
                            >
                                <option value="">Select subject</option>
                                {subjects.map((subject) => (
                                    <option key={subject.id} value={subject.id}>
                                        {subject.name_en || subject.name}
                                        {subject.name_hi
                                            ? ` / ${subject.name_hi}`
                                            : ''}
                                    </option>
                                ))}
                            </select>
                            <InputError
                                className="mt-2"
                                message={assignForm.errors.subject_id}
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Classes / Sections
                            </label>
                            <div className="grid max-h-52 gap-2 overflow-y-auto rounded-[16px] border border-[var(--dashboard-line)] bg-white/85 p-3 sm:grid-cols-2 lg:grid-cols-4">
                                {class_options.map((option) => (
                                    <label
                                        key={option.id}
                                        className="flex cursor-pointer items-center gap-2 rounded-[10px] px-2 py-2 text-sm hover:bg-violet-50"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={assignForm.data.class_ids.includes(
                                                String(option.id),
                                            )}
                                            onChange={() =>
                                                toggleClass(String(option.id))
                                            }
                                        />
                                        <span>
                                            {language === 'hi'
                                                ? option.label_hi
                                                : option.label_en}
                                        </span>
                                    </label>
                                ))}
                            </div>
                            <InputError
                                className="mt-2"
                                message={assignForm.errors.class_ids}
                            />
                        </div>

                        <button
                            type="submit"
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg disabled:opacity-60"
                            disabled={assignForm.processing}
                        >
                            Assign to Classes
                        </button>
                    </form>
                </DashboardSection>
            ) : null}
        </div>
    );
}

SubjectsIndex.layout = (page: React.ReactNode) => (
    <TenantLayout title="Subjects">{page}</TenantLayout>
);
