import { Link, router } from '@inertiajs/react';
import { Merge, Plus, Trash2, Unplug } from 'lucide-react';
import React from 'react';
import DataTable from '@/Components/DataTable';
import TenantLayout from '@/Layouts/TenantLayout';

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
    destroy_url: string | null;
    merge_group_id: string | null;
    unmerge_url: string | null;
};

type ClassesProps = {
    classes: {
        data: ClassRow[];
    };
    can_manage: boolean;
    routes: {
        create: string | null;
        merge: string | null;
    };
};

export default function ClassesIndex({
    classes,
    can_manage,
    routes,
}: ClassesProps) {
    const [language, setLanguage] = React.useState<'en' | 'hi'>('en');
    const [selectedIds, setSelectedIds] = React.useState<number[]>([]);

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

    const toggleSelected = (id: number) =>
        setSelectedIds((current) =>
            current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id],
        );

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h3 className="mb-0">Classes</h3>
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
                {can_manage && routes.create ? (
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            disabled={selectedIds.length < 2}
                            onClick={() =>
                                router.post(
                                    routes.merge!,
                                    { class_ids: selectedIds },
                                    {
                                        preserveScroll: true,
                                        onSuccess: () => setSelectedIds([]),
                                    },
                                )
                            }
                            className="inline-flex items-center justify-center rounded-[16px] bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Merge className="mr-2 size-4" /> Merge selected
                        </button>
                        <Link
                            href={routes.create}
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                        >
                            <Plus className="mr-2 size-4" /> Create class
                        </Link>
                    </div>
                ) : null}
            </div>

            <DataTable
                ajaxUrl={window.location.pathname}
                defaultPageLength={25}
                columns={[
                    ...(can_manage
                        ? [
                              {
                                  label: 'Select',
                                  key: 'id',
                                  orderable: false,
                                  searchable: false,
                                  render: (row: ClassRow) => (
                                      <input
                                          type="checkbox"
                                          checked={selectedIds.includes(row.id)}
                                          onChange={() =>
                                              toggleSelected(row.id)
                                          }
                                          aria-label="Select class for merging"
                                      />
                                  ),
                              },
                          ]
                        : []),
                    {
                        label: 'Name',
                        key: 'name',
                        render: (row: ClassRow & { display_name?: string }) =>
                            row.display_name ??
                            (language === 'hi'
                                ? row.name_hi || row.name_en || row.name
                                : row.name_en || row.name),
                    },
                    {
                        label: 'Section',
                        key: 'section',
                        render: (
                            row: ClassRow & { display_section?: string | null },
                        ) =>
                            row.display_section ??
                            (language === 'hi'
                                ? row.section_hi ||
                                  row.section_en ||
                                  row.section
                                : row.section_en || row.section) ??
                            '—',
                    },
                    {
                        label: 'Grade',
                        key: 'grade',
                        render: (
                            row: ClassRow & { display_grade?: string | null },
                        ) =>
                            row.display_grade ??
                            (language === 'hi'
                                ? row.grade_hi || row.grade_en || row.grade
                                : row.grade_en || row.grade) ??
                            '—',
                    },
                    {
                        label: 'Students',
                        key: 'students_count',
                        searchable: false,
                    },
                    {
                        label: 'Sitting',
                        key: 'merge_group_id',
                        filterType: 'select',
                        filterOptions: ['Merged', 'Separate'],
                        render: (row: ClassRow) =>
                            row.merge_group_id ? (
                                <div className="flex items-center gap-2">
                                    <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">
                                        Merged
                                    </span>
                                    {can_manage && row.unmerge_url ? (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                router.post(
                                                    row.unmerge_url!,
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                            className="text-xs font-semibold text-rose-600"
                                        >
                                            <Unplug className="mr-1 inline size-3.5" />
                                            Unmerge
                                        </button>
                                    ) : null}
                                </div>
                            ) : (
                                'Separate'
                            ),
                    },
                    {
                        label: 'Action',
                        key: 'destroy_url',
                        orderable: false,
                        searchable: false,
                        render: (
                            row: ClassRow & {
                                display_name: string;
                                display_section: string | null;
                                display_grade: string | null;
                            },
                        ) => {
                            if (!can_manage || !row.destroy_url) {
                                return 'NA';
                            }

                            const destroyUrl = row.destroy_url;

                            return (
                                <button
                                    type="button"
                                    className="inline-flex items-center gap-2 rounded-[12px] border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                                    onClick={() => {
                                        const sectionLabel =
                                            row.display_section || 'No Section';

                                        if (
                                            !window.confirm(
                                                `Delete ${row.display_name} - ${sectionLabel}?`,
                                            )
                                        ) {
                                            return;
                                        }

                                        router.delete(destroyUrl, {
                                            preserveScroll: true,
                                        });
                                    }}
                                >
                                    <Trash2 className="size-3.5" />
                                    Delete
                                </button>
                            );
                        },
                    },
                ]}
                rows={localizedRows}
            />
        </section>
    );
}

ClassesIndex.layout = (page: React.ReactNode) => (
    <TenantLayout>{page}</TenantLayout>
);
