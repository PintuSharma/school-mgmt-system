import { Link, useForm } from '@inertiajs/react';
import clsx from 'clsx';
import { ArrowLeft, ImagePlus, Plus, Trash2 } from 'lucide-react';
import React from 'react';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type Template = {
    key: string;
    category: string;
    name: string;
    description: string;
    accent: string;
    fields: string[];
};

type Props = {
    title: string;
    description: string;
    poster: any;
    templates: Template[];
    templatesByCategory: Record<string, Template[]>;
    submitUrl: string;
    indexUrl: string;
    method?: 'post' | 'patch';
};

const inputClassName =
    'block w-full rounded-xl border border-[var(--dashboard-line)] bg-white/80 px-3.5 py-2 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

const categories = ['result', 'achievement', 'event', 'meeting'];
const themeOptions = [
    { value: 'aurora', label: 'Aurora Glow' },
    { value: 'spotlight', label: 'Spotlight Blue' },
    { value: 'celebration', label: 'Celebration Rose' },
    { value: 'scholastic', label: 'Scholastic Emerald' },
];
const frameOptions = [
    { value: 'none', label: 'Minimal' },
    { value: 'glass', label: 'Glass Frame' },
    { value: 'gold', label: 'Gold Gala' },
    { value: 'neon', label: 'Neon Edge' },
];

export default function PosterForm({
    title,
    description,
    poster,
    templates,
    templatesByCategory,
    submitUrl,
    indexUrl,
    method = 'post',
}: Props) {
    const form = useForm<any>(poster);
    const activeTemplate = React.useMemo(
        () =>
            templates.find(
                (template) => template.key === form.data.template_key,
            ) ?? templates[0],
        [form.data.template_key, templates],
    );

    const categoryTemplates = templatesByCategory[form.data.category] ?? [];

    const setListItem = (key: string, index: number, value: string) => {
        const current = [...(form.data.details[key] ?? [''])];
        current[index] = value;
        form.setData('details', { ...form.data.details, [key]: current });
    };

    const addListItem = (key: string) => {
        form.setData('details', {
            ...form.data.details,
            [key]: [...(form.data.details[key] ?? []), ''],
        });
    };

    const removeListItem = (key: string, index: number) => {
        form.setData('details', {
            ...form.data.details,
            [key]: (form.data.details[key] ?? []).filter(
                (_: string, itemIndex: number) => itemIndex !== index,
            ),
        });
    };

    const updateHeroStudent = (field: string, value: string | File | null) => {
        form.setData('details', {
            ...form.data.details,
            hero_student: {
                ...form.data.details.hero_student,
                [field]: value,
            },
        });
    };

    const updateWinner = (
        index: number,
        field: string,
        value: string | File | null,
    ) => {
        const winners = [...form.data.details.winners];
        winners[index] = {
            ...winners[index],
            [field]: value,
        };

        form.setData('details', {
            ...form.data.details,
            winners,
        });
    };

    const updateShowcaseValue = (field: string, value: any) => {
        form.setData('details', {
            ...form.data.details,
            showcase: {
                ...form.data.details.showcase,
                [field]: value,
            },
        });
    };

    const setShowcaseListItem = (
        key: string,
        index: number,
        value: string,
    ) => {
        const current = [...(form.data.details.showcase?.[key] ?? [''])];
        current[index] = value;
        updateShowcaseValue(key, current);
    };

    const addShowcaseListItem = (key: string) => {
        updateShowcaseValue(key, [
            ...(form.data.details.showcase?.[key] ?? []),
            '',
        ]);
    };

    const removeShowcaseListItem = (key: string, index: number) => {
        updateShowcaseValue(
            key,
            (form.data.details.showcase?.[key] ?? []).filter(
                (_: string, itemIndex: number) => itemIndex !== index,
            ),
        );
    };

    const updateShowcaseImageItem = (
        key: string,
        index: number,
        field: string,
        value: string | File | null,
    ) => {
        const items = [...(form.data.details.showcase?.[key] ?? [])];
        items[index] = {
            ...items[index],
            [field]: value,
        };
        updateShowcaseValue(key, items);
    };

    const addShowcaseImageItem = (key: string, seed: Record<string, any>) => {
        updateShowcaseValue(key, [...(form.data.details.showcase?.[key] ?? []), seed]);
    };

    const removeShowcaseImageItem = (key: string, index: number) => {
        updateShowcaseValue(
            key,
            (form.data.details.showcase?.[key] ?? []).filter(
                (_: any, itemIndex: number) => itemIndex !== index,
            ),
        );
    };

    const updateShowcaseStaffRow = (
        index: number,
        field: string,
        value: string,
    ) => {
        const rows = [...(form.data.details.showcase?.staff_rows ?? [])];
        rows[index] = {
            ...rows[index],
            [field]: value,
        };
        updateShowcaseValue('staff_rows', rows);
    };

    const updateShowcaseStatBox = (
        index: number,
        field: string,
        value: string | string[],
    ) => {
        const boxes = [...(form.data.details.showcase?.stat_boxes ?? [])];
        boxes[index] = {
            ...boxes[index],
            [field]: value,
        };
        updateShowcaseValue('stat_boxes', boxes);
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.2em] text-[var(--dashboard-muted)] uppercase">
                        Poster Studio
                    </div>
                    <h1 className="mt-1 text-xl font-semibold text-[var(--dashboard-heading)]">
                        {title}
                    </h1>
                    <p className="mt-0.5 text-xs text-[var(--dashboard-muted)]">
                        {description}
                    </p>
                </div>
                <Link
                    href={indexUrl}
                    style={{ borderRadius: '9999px' }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to posters
                </Link>
            </div>

            <form
                className="space-y-4"
                onSubmit={(event) => {
                    event.preventDefault();

                    if (method === 'patch') {
                        form.transform((data) => ({
                            ...data,
                            _method: 'patch',
                        }));
                        form.post(submitUrl, { forceFormData: true });

                        return;
                    }

                    form.transform((data) => data);
                    form.post(submitUrl, { forceFormData: true });
                }}
            >
                <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-4 shadow-sm">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                Category & Template
                            </h2>
                            <p className="text-xs text-[var(--dashboard-muted)]">
                                Pick a category tab and select a compact template.
                            </p>
                        </div>
                        <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-1">
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    className={clsx(
                                        'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                                        form.data.category === category
                                            ? 'bg-violet-600 text-white shadow-sm'
                                            : 'text-[var(--dashboard-muted)] hover:text-[var(--dashboard-heading)]',
                                    )}
                                    onClick={() => {
                                        const nextTemplates =
                                            templatesByCategory[category] ?? [];
                                        form.setData({
                                            ...form.data,
                                            category,
                                            template_key:
                                                nextTemplates[0]?.key ??
                                                form.data.template_key,
                                        });
                                    }}
                                >
                                    {labelize(category)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {categoryTemplates.map((template) => {
                            const selected =
                                form.data.template_key === template.key;

                            return (
                                <button
                                    key={template.key}
                                    type="button"
                                    className={clsx(
                                        'group overflow-hidden rounded-xl border text-left transition',
                                        selected
                                            ? 'border-violet-500 bg-violet-50/70 ring-2 ring-violet-500/20 dark:bg-violet-950/30'
                                            : 'border-[var(--dashboard-line)] bg-white/70 hover:border-violet-300 dark:bg-white/5',
                                    )}
                                    onClick={() =>
                                        form.setData(
                                            'template_key',
                                            template.key,
                                        )
                                    }
                                >
                                    <div
                                        className={`h-1.5 bg-gradient-to-r ${template.accent}`}
                                    />
                                    <div className="p-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {template.name}
                                            </span>
                                            {selected ? (
                                                <span className="shrink-0 rounded-full bg-violet-600 px-2 py-0.5 text-[10px] font-bold text-white">
                                                    Selected
                                                </span>
                                            ) : null}
                                        </div>
                                        <p className="mt-1 line-clamp-2 text-xs leading-4 text-[var(--dashboard-muted)]">
                                            {template.description}
                                        </p>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                    <InputError
                        className="mt-2"
                        message={
                            form.errors.category || form.errors.template_key
                        }
                    />
                </div>

                <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr] xl:items-start">
                    <div className="space-y-4">
                        <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-4 shadow-sm">
                            <div className="mb-3">
                                <h2 className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Poster Content
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Use English and Hindi together for multilingual school posters.
                                </p>
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                <Field
                                    label="Title (English)"
                                    value={form.data.title_en}
                                    onChange={(value) =>
                                        form.setData('title_en', value)
                                    }
                                    error={form.errors.title_en}
                                />
                                <Field
                                    label="Title (Hindi)"
                                    value={form.data.title_hi}
                                    onChange={(value) =>
                                        form.setData('title_hi', value)
                                    }
                                    error={form.errors.title_hi}
                                />
                                <Field
                                    label="Subtitle (English)"
                                    value={form.data.subtitle_en}
                                    onChange={(value) =>
                                        form.setData('subtitle_en', value)
                                    }
                                    error={form.errors.subtitle_en}
                                />
                                <Field
                                    label="Subtitle (Hindi)"
                                    value={form.data.subtitle_hi}
                                    onChange={(value) =>
                                        form.setData('subtitle_hi', value)
                                    }
                                    error={form.errors.subtitle_hi}
                                />
                                <TextAreaField
                                    label="Body (English)"
                                    value={form.data.body_en}
                                    onChange={(value) =>
                                        form.setData('body_en', value)
                                    }
                                    error={form.errors.body_en}
                                />
                                <TextAreaField
                                    label="Body (Hindi)"
                                    value={form.data.body_hi}
                                    onChange={(value) =>
                                        form.setData('body_hi', value)
                                    }
                                    error={form.errors.body_hi}
                                />
                            </div>
                        </div>

                {activeTemplate?.fields.includes('school_showcase') ? (
                    <>
                        <FormCard
                            title="Showcase header"
                            description="Set the result poster headings, admission badge, quote, and campus image used in the large collage layout."
                        >
                            <div className="grid gap-4 md:grid-cols-2">
                                <Field
                                    label="Class 12 heading"
                                    value={
                                        form.data.details.showcase
                                            .class_12_title ?? ''
                                    }
                                    onChange={(value) =>
                                        updateShowcaseValue(
                                            'class_12_title',
                                            value,
                                        )
                                    }
                                />
                                <Field
                                    label="Class 10 heading"
                                    value={
                                        form.data.details.showcase
                                            .class_10_title ?? ''
                                    }
                                    onChange={(value) =>
                                        updateShowcaseValue(
                                            'class_10_title',
                                            value,
                                        )
                                    }
                                />
                                <Field
                                    label="Admission badge title"
                                    value={
                                        form.data.details.showcase
                                            .admission_title ?? ''
                                    }
                                    onChange={(value) =>
                                        updateShowcaseValue(
                                            'admission_title',
                                            value,
                                        )
                                    }
                                />
                                <Field
                                    label="Admission badge line"
                                    value={
                                        form.data.details.showcase
                                            .admission_session ?? ''
                                    }
                                    onChange={(value) =>
                                        updateShowcaseValue(
                                            'admission_session',
                                            value,
                                        )
                                    }
                                />
                                <div className="md:col-span-2">
                                    <TextAreaField
                                        label="Motivational quote"
                                        value={
                                            form.data.details.showcase
                                                .quote_text ?? ''
                                        }
                                        onChange={(value) =>
                                            updateShowcaseValue(
                                                'quote_text',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <TextAreaField
                                        label="Footer line"
                                        value={
                                            form.data.details.showcase
                                                .footer_text ?? ''
                                        }
                                        onChange={(value) =>
                                            updateShowcaseValue(
                                                'footer_text',
                                                value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <ImageField
                                        label="Campus / school image"
                                        existingUrl={
                                            form.data.details.showcase
                                                .existing_campus_image_url
                                        }
                                        onClear={() =>
                                            updateShowcaseValue(
                                                'existing_campus_image_url',
                                                null,
                                            )
                                        }
                                        onChange={(file) =>
                                            updateShowcaseValue(
                                                'campus_image',
                                                file,
                                            )
                                        }
                                    />
                                </div>
                            </div>
                        </FormCard>

                        <ShowcaseListSection
                            title="Feature points"
                            description="These show as the left-side school strengths list."
                            items={form.data.details.showcase.feature_points}
                            setItem={(index, value) =>
                                setShowcaseListItem(
                                    'feature_points',
                                    index,
                                    value,
                                )
                            }
                            addItem={() =>
                                addShowcaseListItem('feature_points')
                            }
                            removeItem={(index) =>
                                removeShowcaseListItem(
                                    'feature_points',
                                    index,
                                )
                            }
                        />

                        <ShowcaseListSection
                            title="Admission lines"
                            description="Short admission copy shown inside the central badge."
                            items={form.data.details.showcase.admission_lines}
                            setItem={(index, value) =>
                                setShowcaseListItem(
                                    'admission_lines',
                                    index,
                                    value,
                                )
                            }
                            addItem={() =>
                                addShowcaseListItem('admission_lines')
                            }
                            removeItem={(index) =>
                                removeShowcaseListItem(
                                    'admission_lines',
                                    index,
                                )
                            }
                        />

                        <ShowcaseImageGroupSection
                            title="Class 12 toppers"
                            description="Add the left-side topper cards shown beside the admission badge."
                            items={form.data.details.showcase.left_toppers}
                            onChange={(index, field, value) =>
                                updateShowcaseImageItem(
                                    'left_toppers',
                                    index,
                                    field,
                                    value,
                                )
                            }
                            onAdd={() =>
                                addShowcaseImageItem('left_toppers', {
                                    name: '',
                                    parent: '',
                                    score: '',
                                    existing_image_url: null,
                                    image: null,
                                })
                            }
                            onRemove={(index) =>
                                removeShowcaseImageItem('left_toppers', index)
                            }
                            imageLabel="Topper image"
                            valueField="name"
                            titleLabel="Student name"
                            subtitleLabel="Parent line"
                            scoreLabel="Result score"
                        />

                        <ShowcaseImageGroupSection
                            title="Class 10 toppers"
                            description="Add the right-side topper cards shown after the admission badge."
                            items={form.data.details.showcase.right_toppers}
                            onChange={(index, field, value) =>
                                updateShowcaseImageItem(
                                    'right_toppers',
                                    index,
                                    field,
                                    value,
                                )
                            }
                            onAdd={() =>
                                addShowcaseImageItem('right_toppers', {
                                    name: '',
                                    parent: '',
                                    score: '',
                                    existing_image_url: null,
                                    image: null,
                                })
                            }
                            onRemove={(index) =>
                                removeShowcaseImageItem('right_toppers', index)
                            }
                            imageLabel="Topper image"
                            valueField="name"
                            titleLabel="Student name"
                            subtitleLabel="Parent line"
                            scoreLabel="Result score"
                        />

                        <ShowcaseImageGroupSection
                            title="Activity gallery"
                            description="Add captioned activity photos for the collage section."
                            items={form.data.details.showcase.gallery_items}
                            onChange={(index, field, value) =>
                                updateShowcaseImageItem(
                                    'gallery_items',
                                    index,
                                    field,
                                    value,
                                )
                            }
                            onAdd={() =>
                                addShowcaseImageItem('gallery_items', {
                                    title: '',
                                    existing_image_url: null,
                                    image: null,
                                })
                            }
                            onRemove={(index) =>
                                removeShowcaseImageItem('gallery_items', index)
                            }
                            imageLabel="Gallery image"
                            valueField="title"
                            titleLabel="Caption"
                        />

                        <FormCard
                            title="Result stat boxes"
                            description="Small summary boxes used in the center collage area."
                        >
                            <div className="space-y-4">
                                {(
                                    form.data.details.showcase.stat_boxes ?? []
                                ).map((box: any, index: number) => (
                                    <div
                                        key={`stat-box-${index}`}
                                        className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/30 p-4"
                                    >
                                        <div className="grid gap-4 md:grid-cols-[1fr_auto]">
                                            <Field
                                                label="Box title"
                                                value={box.title ?? ''}
                                                onChange={(value) =>
                                                    updateShowcaseStatBox(
                                                        index,
                                                        'title',
                                                        value,
                                                    )
                                                }
                                            />
                                            <div className="flex items-end">
                                                <button
                                                    type="button"
                                                    className="inline-flex items-center justify-center rounded-[14px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                                                    onClick={() =>
                                                        updateShowcaseValue(
                                                            'stat_boxes',
                                                            (
                                                                form.data
                                                                    .details
                                                                    .showcase
                                                                    .stat_boxes ??
                                                                []
                                                            ).filter(
                                                                (
                                                                    _: any,
                                                                    itemIndex: number,
                                                                ) =>
                                                                    itemIndex !==
                                                                    index,
                                                            ),
                                                        )
                                                    }
                                                >
                                                    <Trash2 className="mr-2 size-4" />
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                        <ShowcaseListSection
                                            title="Lines"
                                            description="Add each percentage/count line."
                                            items={box.lines ?? ['']}
                                            setItem={(lineIndex, value) => {
                                                const lines = [
                                                    ...(box.lines ?? ['']),
                                                ];
                                                lines[lineIndex] = value;
                                                updateShowcaseStatBox(
                                                    index,
                                                    'lines',
                                                    lines,
                                                );
                                            }}
                                            addItem={() =>
                                                updateShowcaseStatBox(
                                                    index,
                                                    'lines',
                                                    [...(box.lines ?? []), ''],
                                                )
                                            }
                                            removeItem={(lineIndex) =>
                                                updateShowcaseStatBox(
                                                    index,
                                                    'lines',
                                                    (box.lines ?? []).filter(
                                                        (
                                                            _: string,
                                                            itemIndex: number,
                                                        ) =>
                                                            itemIndex !==
                                                            lineIndex,
                                                    ),
                                                )
                                            }
                                            compact
                                        />
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                                    onClick={() =>
                                        updateShowcaseValue('stat_boxes', [
                                            ...(form.data.details.showcase
                                                .stat_boxes ?? []),
                                            { title: '', lines: [''] },
                                        ])
                                    }
                                >
                                    <Plus className="mr-2 size-4" />
                                    Add stat box
                                </button>
                            </div>
                        </FormCard>

                        <FormCard
                            title="Staff experience table"
                            description="Fill the right-side faculty table with name, designation, and experience."
                        >
                            <div className="space-y-4">
                                {(
                                    form.data.details.showcase.staff_rows ?? []
                                ).map((row: any, index: number) => (
                                    <div
                                        key={`staff-row-${index}`}
                                        className="grid gap-4 md:grid-cols-[1fr_1fr_180px_auto]"
                                    >
                                        <Field
                                            label="Name"
                                            value={row.name ?? ''}
                                            onChange={(value) =>
                                                updateShowcaseStaffRow(
                                                    index,
                                                    'name',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            label="Designation"
                                            value={row.designation ?? ''}
                                            onChange={(value) =>
                                                updateShowcaseStaffRow(
                                                    index,
                                                    'designation',
                                                    value,
                                                )
                                            }
                                        />
                                        <Field
                                            label="Experience"
                                            value={row.experience ?? ''}
                                            onChange={(value) =>
                                                updateShowcaseStaffRow(
                                                    index,
                                                    'experience',
                                                    value,
                                                )
                                            }
                                        />
                                        <div className="flex items-end">
                                            <button
                                                type="button"
                                                className="inline-flex items-center justify-center rounded-[14px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                                                onClick={() =>
                                                    updateShowcaseValue(
                                                        'staff_rows',
                                                        (
                                                            form.data.details
                                                                .showcase
                                                                .staff_rows ?? []
                                                        ).filter(
                                                            (
                                                                _: any,
                                                                itemIndex: number,
                                                            ) =>
                                                                itemIndex !==
                                                                index,
                                                        ),
                                                    )
                                                }
                                            >
                                                <Trash2 className="mr-2 size-4" />
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                                    onClick={() =>
                                        updateShowcaseValue('staff_rows', [
                                            ...(form.data.details.showcase
                                                .staff_rows ?? []),
                                            {
                                                name: '',
                                                designation: '',
                                                experience: '',
                                            },
                                        ])
                                    }
                                >
                                    <Plus className="mr-2 size-4" />
                                    Add staff row
                                </button>
                            </div>
                        </FormCard>

                        <ShowcaseImageGroupSection
                            title="Bottom merit strip"
                            description="Add the small student cards shown in the lower merit strip."
                            items={form.data.details.showcase.merit_students}
                            onChange={(index, field, value) =>
                                updateShowcaseImageItem(
                                    'merit_students',
                                    index,
                                    field,
                                    value,
                                )
                            }
                            onAdd={() =>
                                addShowcaseImageItem('merit_students', {
                                    name: '',
                                    score: '',
                                    existing_image_url: null,
                                    image: null,
                                })
                            }
                            onRemove={(index) =>
                                removeShowcaseImageItem(
                                    'merit_students',
                                    index,
                                )
                            }
                            imageLabel="Student image"
                            valueField="name"
                            titleLabel="Student name"
                            scoreLabel="Score"
                        />
                    </>
                ) : null}

                {activeTemplate?.fields.includes('winners') ? (
                    <FormCard
                        title="Result winners"
                        description="Enter the first, second, and third position students with percentage, marks, father name, and photo."
                    >
                        <div className="grid gap-4 xl:grid-cols-3">
                            {form.data.details.winners.map(
                                (winner: any, index: number) => (
                                    <div
                                        key={`winner-${index}`}
                                        className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/30 p-4"
                                    >
                                        <div className="mb-4 text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {winner.position ||
                                                `Winner ${index + 1}`}
                                        </div>
                                        <div className="space-y-3">
                                            <Field
                                                label="Position"
                                                value={winner.position}
                                                onChange={(value) =>
                                                    updateWinner(
                                                        index,
                                                        'position',
                                                        value,
                                                    )
                                                }
                                            />
                                            <Field
                                                label="Name (English)"
                                                value={winner.name_en}
                                                onChange={(value) =>
                                                    updateWinner(
                                                        index,
                                                        'name_en',
                                                        value,
                                                    )
                                                }
                                            />
                                            <Field
                                                label="Name (Hindi)"
                                                value={winner.name_hi}
                                                onChange={(value) =>
                                                    updateWinner(
                                                        index,
                                                        'name_hi',
                                                        value,
                                                    )
                                                }
                                            />
                                            <Field
                                                label="Father Name (English)"
                                                value={winner.father_name_en}
                                                onChange={(value) =>
                                                    updateWinner(
                                                        index,
                                                        'father_name_en',
                                                        value,
                                                    )
                                                }
                                            />
                                            <Field
                                                label="Father Name (Hindi)"
                                                value={winner.father_name_hi}
                                                onChange={(value) =>
                                                    updateWinner(
                                                        index,
                                                        'father_name_hi',
                                                        value,
                                                    )
                                                }
                                            />
                                            <Field
                                                label="Percentage"
                                                value={String(
                                                    winner.percentage ?? '',
                                                )}
                                                onChange={(value) =>
                                                    updateWinner(
                                                        index,
                                                        'percentage',
                                                        value,
                                                    )
                                                }
                                            />
                                            <Field
                                                label="Marks"
                                                value={winner.marks}
                                                onChange={(value) =>
                                                    updateWinner(
                                                        index,
                                                        'marks',
                                                        value,
                                                    )
                                                }
                                            />
                                            <ImageField
                                                label="Student image"
                                                existingUrl={
                                                    winner.existing_image_url
                                                }
                                                onClear={() =>
                                                    updateWinner(
                                                        index,
                                                        'existing_image_url',
                                                        null,
                                                    )
                                                }
                                                onChange={(file) =>
                                                    updateWinner(
                                                        index,
                                                        'image',
                                                        file,
                                                    )
                                                }
                                            />
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </FormCard>
                ) : null}

                {activeTemplate?.fields.includes('hero_student') ? (
                    <FormCard
                        title="Highlight student"
                        description="Use this for topper or achievement spotlight posters."
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field
                                label="Name (English)"
                                value={form.data.details.hero_student.name_en}
                                onChange={(value) =>
                                    updateHeroStudent('name_en', value)
                                }
                            />
                            <Field
                                label="Name (Hindi)"
                                value={form.data.details.hero_student.name_hi}
                                onChange={(value) =>
                                    updateHeroStudent('name_hi', value)
                                }
                            />
                            <Field
                                label="Father Name (English)"
                                value={
                                    form.data.details.hero_student
                                        .father_name_en
                                }
                                onChange={(value) =>
                                    updateHeroStudent('father_name_en', value)
                                }
                            />
                            <Field
                                label="Father Name (Hindi)"
                                value={
                                    form.data.details.hero_student
                                        .father_name_hi
                                }
                                onChange={(value) =>
                                    updateHeroStudent('father_name_hi', value)
                                }
                            />
                            <Field
                                label="Class (English)"
                                value={
                                    form.data.details.hero_student.class_name_en
                                }
                                onChange={(value) =>
                                    updateHeroStudent('class_name_en', value)
                                }
                            />
                            <Field
                                label="Class (Hindi)"
                                value={
                                    form.data.details.hero_student.class_name_hi
                                }
                                onChange={(value) =>
                                    updateHeroStudent('class_name_hi', value)
                                }
                            />
                            <Field
                                label="Percentage"
                                value={String(
                                    form.data.details.hero_student.percentage ??
                                        '',
                                )}
                                onChange={(value) =>
                                    updateHeroStudent('percentage', value)
                                }
                            />
                            <Field
                                label="Marks / Score"
                                value={form.data.details.hero_student.marks}
                                onChange={(value) =>
                                    updateHeroStudent('marks', value)
                                }
                            />
                            <Field
                                label="Achievement line (English)"
                                value={
                                    form.data.details.hero_student.highlight_en
                                }
                                onChange={(value) =>
                                    updateHeroStudent('highlight_en', value)
                                }
                            />
                            <Field
                                label="Achievement line (Hindi)"
                                value={
                                    form.data.details.hero_student.highlight_hi
                                }
                                onChange={(value) =>
                                    updateHeroStudent('highlight_hi', value)
                                }
                            />
                            <div className="md:col-span-2">
                                <ImageField
                                    label="Student image"
                                    existingUrl={
                                        form.data.details.hero_student
                                            .existing_image_url
                                    }
                                    onClear={() =>
                                        updateHeroStudent(
                                            'existing_image_url',
                                            null,
                                        )
                                    }
                                    onChange={(file) =>
                                        updateHeroStudent('image', file)
                                    }
                                />
                            </div>
                        </div>
                    </FormCard>
                ) : null}

                {activeTemplate?.fields.includes('schedule') ? (
                    <FormCard
                        title="Schedule details"
                        description="Fill event or meeting logistics for the poster callout area."
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field
                                label="Date"
                                type="date"
                                value={form.data.details.schedule_date}
                                onChange={(value) =>
                                    form.setData('details', {
                                        ...form.data.details,
                                        schedule_date: value,
                                    })
                                }
                            />
                            <Field
                                label="Time"
                                value={form.data.details.schedule_time}
                                onChange={(value) =>
                                    form.setData('details', {
                                        ...form.data.details,
                                        schedule_time: value,
                                    })
                                }
                            />
                            <Field
                                label="Venue (English)"
                                value={form.data.details.venue_en}
                                onChange={(value) =>
                                    form.setData('details', {
                                        ...form.data.details,
                                        venue_en: value,
                                    })
                                }
                            />
                            <Field
                                label="Venue (Hindi)"
                                value={form.data.details.venue_hi}
                                onChange={(value) =>
                                    form.setData('details', {
                                        ...form.data.details,
                                        venue_hi: value,
                                    })
                                }
                            />
                        </div>
                    </FormCard>
                ) : null}

                {activeTemplate?.fields.includes('audience') ? (
                    <FormCard
                        title="Audience details"
                        description="Use this for meeting notices aimed at parents, staff, or committee members."
                    >
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field
                                label="Audience (English)"
                                value={form.data.details.audience_en}
                                onChange={(value) =>
                                    form.setData('details', {
                                        ...form.data.details,
                                        audience_en: value,
                                    })
                                }
                            />
                            <Field
                                label="Audience (Hindi)"
                                value={form.data.details.audience_hi}
                                onChange={(value) =>
                                    form.setData('details', {
                                        ...form.data.details,
                                        audience_hi: value,
                                    })
                                }
                            />
                        </div>
                    </FormCard>
                ) : null}

                {activeTemplate?.fields.includes('result_stats') ? (
                    <ListSection
                        title="Result statistics"
                        description="Add short result chips such as school percentage, distinctions, and first division count."
                        englishKey="result_stats_en"
                        hindiKey="result_stats_hi"
                        form={form}
                        setListItem={setListItem}
                        addListItem={addListItem}
                        removeListItem={removeListItem}
                    />
                ) : null}

                {activeTemplate?.fields.includes('achievement_highlights') ? (
                    <ListSection
                        title="Achievement highlights"
                        description="Add compact proof points for awards, honours, or rankings."
                        englishKey="achievement_highlights_en"
                        hindiKey="achievement_highlights_hi"
                        form={form}
                        setListItem={setListItem}
                        addListItem={addListItem}
                        removeListItem={removeListItem}
                    />
                ) : null}

                {activeTemplate?.fields.includes('honour_roll') ? (
                    <ListSection
                        title="Honour roll"
                        description="List team or school-wide recognitions for the school achievement template."
                        englishKey="honour_roll_en"
                        hindiKey="honour_roll_hi"
                        form={form}
                        setListItem={setListItem}
                        addListItem={addListItem}
                        removeListItem={removeListItem}
                    />
                ) : null}

                {activeTemplate?.fields.includes('bullet_points') ? (
                    <ListSection
                        title="Bullet points"
                        description="Use short agenda items, invitation notes, or event highlights."
                        englishKey="bullet_points_en"
                        hindiKey="bullet_points_hi"
                        form={form}
                        setListItem={setListItem}
                        addListItem={addListItem}
                        removeListItem={removeListItem}
                    />
                ) : null}

                    </div>

                    <div className="space-y-4 xl:sticky xl:top-4">
                        <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-4 shadow-sm">
                            <div className="mb-3">
                                <h2 className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Settings & Styling
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Language, publish state, theme, and frame.
                                </p>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                                <SelectField
                                    label="Language Mode"
                                    value={form.data.language_mode}
                                    options={[
                                        { value: 'bilingual', label: 'Bilingual' },
                                        { value: 'english', label: 'English' },
                                        { value: 'hindi', label: 'Hindi' },
                                    ]}
                                    onChange={(value) =>
                                        form.setData('language_mode', value)
                                    }
                                    error={form.errors.language_mode}
                                />
                                <SelectField
                                    label="Status"
                                    value={form.data.status}
                                    options={[
                                        { value: 'draft', label: 'Draft' },
                                        { value: 'published', label: 'Published' },
                                    ]}
                                    onChange={(value) =>
                                        form.setData('status', value)
                                    }
                                    error={form.errors.status}
                                />
                                <SelectField
                                    label="Theme style"
                                    value={form.data.settings.theme_style}
                                    options={themeOptions}
                                    onChange={(value) =>
                                        form.setData('settings', {
                                            ...form.data.settings,
                                            theme_style: value,
                                        })
                                    }
                                    error={form.errors['settings.theme_style']}
                                />
                                <SelectField
                                    label="Frame style"
                                    value={form.data.settings.frame_style}
                                    options={frameOptions}
                                    onChange={(value) =>
                                        form.setData('settings', {
                                            ...form.data.settings,
                                            frame_style: value,
                                        })
                                    }
                                    error={form.errors['settings.frame_style']}
                                />
                            </div>
                        </div>

                        <div className="rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-4 shadow-sm">
                            <div className="mb-3">
                                <h2 className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                    Brand Assets
                                </h2>
                                <p className="text-xs text-[var(--dashboard-muted)]">
                                    Optional school logo and background image.
                                </p>
                            </div>
                            <div className="space-y-3">
                                <ImageField
                                    label="School logo"
                                    existingUrl={
                                        form.data.existing_school_logo_url
                                    }
                                    error={form.errors.school_logo}
                                    onClear={() =>
                                        form.setData(
                                            'existing_school_logo_url',
                                            null,
                                        )
                                    }
                                    onChange={(file) =>
                                        form.setData('school_logo', file)
                                    }
                                />
                                <ImageField
                                    label="Background image"
                                    existingUrl={
                                        form.data.existing_background_image_url
                                    }
                                    error={form.errors.background_image}
                                    onClear={() =>
                                        form.setData(
                                            'existing_background_image_url',
                                            null,
                                        )
                                    }
                                    onChange={(file) =>
                                        form.setData('background_image', file)
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-2.5 rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-panel)] p-4 shadow-sm sm:flex-row xl:flex-col">
                            <button
                                type="submit"
                                style={{ borderRadius: '9999px' }}
                                className="inline-flex w-full items-center justify-center rounded-full bg-[var(--dashboard-button)] px-4 py-2.5 text-xs font-semibold text-[var(--dashboard-button-foreground)] shadow-sm transition hover:opacity-95 disabled:opacity-60"
                                disabled={form.processing}
                            >
                                {method === 'patch'
                                    ? 'Update poster'
                                    : 'Create poster'}
                            </button>
                            <Link
                                href={indexUrl}
                                style={{ borderRadius: '9999px' }}
                                className="inline-flex w-full items-center justify-center rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-400 hover:bg-slate-100 hover:text-slate-900"
                            >
                                Cancel
                            </Link>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}

function ListSection({
    title,
    description,
    englishKey,
    hindiKey,
    form,
    setListItem,
    addListItem,
    removeListItem,
}: any) {
    const maxRows = Math.max(
        form.data.details[englishKey]?.length ?? 0,
        form.data.details[hindiKey]?.length ?? 0,
        1,
    );

    return (
        <FormCard title={title} description={description}>
            <div className="space-y-4">
                {Array.from({ length: maxRows }).map((_, index) => (
                    <div
                        key={`${englishKey}-${index}`}
                        className="grid gap-4 md:grid-cols-[1fr_1fr_auto]"
                    >
                        <Field
                            label={`English ${index + 1}`}
                            value={form.data.details[englishKey]?.[index] ?? ''}
                            onChange={(value) =>
                                setListItem(englishKey, index, value)
                            }
                        />
                        <Field
                            label={`Hindi ${index + 1}`}
                            value={form.data.details[hindiKey]?.[index] ?? ''}
                            onChange={(value) =>
                                setListItem(hindiKey, index, value)
                            }
                        />
                        <div className="flex items-end">
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-[14px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                                onClick={() => {
                                    removeListItem(englishKey, index);
                                    removeListItem(hindiKey, index);
                                }}
                            >
                                <Trash2 className="mr-2 size-4" />
                                Remove
                            </button>
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                    onClick={() => {
                        addListItem(englishKey);
                        addListItem(hindiKey);
                    }}
                >
                    <Plus className="mr-2 size-4" />
                    Add row
                </button>
            </div>
        </FormCard>
    );
}

function ShowcaseListSection({
    title,
    description,
    items,
    setItem,
    addItem,
    removeItem,
    compact = false,
}: {
    title: string;
    description: string;
    items: string[];
    setItem: (index: number, value: string) => void;
    addItem: () => void;
    removeItem: (index: number) => void;
    compact?: boolean;
}) {
    return (
        <FormCard title={title} description={description}>
            <div className="space-y-4">
                {(items?.length ? items : ['']).map((item, index) => (
                    <div
                        key={`${title}-${index}`}
                        className={`grid gap-4 ${compact ? 'md:grid-cols-[1fr_auto]' : 'md:grid-cols-[1fr_auto]'}`}
                    >
                        <Field
                            label={`${title} ${index + 1}`}
                            value={item ?? ''}
                            onChange={(value) => setItem(index, value)}
                        />
                        <div className="flex items-end">
                            <button
                                type="button"
                                className="inline-flex items-center justify-center rounded-[14px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
                                onClick={() => removeItem(index)}
                            >
                                <Trash2 className="mr-2 size-4" />
                                Remove
                            </button>
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                    onClick={addItem}
                >
                    <Plus className="mr-2 size-4" />
                    Add row
                </button>
            </div>
        </FormCard>
    );
}

function ShowcaseImageGroupSection({
    title,
    description,
    items,
    onChange,
    onAdd,
    onRemove,
    imageLabel,
    valueField,
    titleLabel,
    subtitleLabel,
    scoreLabel,
}: {
    title: string;
    description: string;
    items: any[];
    onChange: (index: number, field: string, value: any) => void;
    onAdd: () => void;
    onRemove: (index: number) => void;
    imageLabel: string;
    valueField: 'name' | 'title';
    titleLabel: string;
    subtitleLabel?: string;
    scoreLabel?: string;
}) {
    return (
        <FormCard title={title} description={description}>
            <div className="space-y-4">
                {(items?.length ? items : [{}]).map((item: any, index: number) => (
                    <div
                        key={`${title}-${index}`}
                        className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/30 p-4"
                    >
                        <div className="mb-4 flex items-center justify-between">
                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                {title} #{index + 1}
                            </div>
                            <button
                                type="button"
                                className="inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                                onClick={() => onRemove(index)}
                            >
                                <Trash2 className="mr-2 size-4" />
                                Remove
                            </button>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <Field
                                label={titleLabel}
                                value={item[valueField] ?? ''}
                                onChange={(value) =>
                                    onChange(index, valueField, value)
                                }
                            />
                            {subtitleLabel ? (
                                <Field
                                    label={subtitleLabel}
                                    value={item.parent ?? ''}
                                    onChange={(value) =>
                                        onChange(index, 'parent', value)
                                    }
                                />
                            ) : null}
                            {scoreLabel ? (
                                <Field
                                    label={scoreLabel}
                                    value={item.score ?? ''}
                                    onChange={(value) =>
                                        onChange(index, 'score', value)
                                    }
                                />
                            ) : null}
                            <div className={subtitleLabel || scoreLabel ? 'md:col-span-2' : 'md:col-span-1'}>
                                <ImageField
                                    label={imageLabel}
                                    existingUrl={item.existing_image_url}
                                    onClear={() =>
                                        onChange(
                                            index,
                                            'existing_image_url',
                                            null,
                                        )
                                    }
                                    onChange={(file) =>
                                        onChange(index, 'image', file)
                                    }
                                />
                            </div>
                        </div>
                    </div>
                ))}
                <button
                    type="button"
                    className="inline-flex items-center rounded-[14px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                    onClick={onAdd}
                >
                    <Plus className="mr-2 size-4" />
                    Add item
                </button>
            </div>
        </FormCard>
    );
}

function ImageField({
    label,
    existingUrl,
    onChange,
    onClear,
    error,
}: {
    label: string;
    existingUrl?: string | null;
    onChange: (file: File | null) => void;
    onClear: () => void;
    error?: string;
}) {
    const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);

    React.useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    return (
        <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-white/70 p-4">
            <div className="mb-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </div>
            {previewUrl || existingUrl ? (
                <div className="mb-3 overflow-hidden rounded-[18px] border border-[var(--dashboard-line)]">
                    <img
                        src={previewUrl || existingUrl || ''}
                        alt={label}
                        className="h-48 w-full object-cover"
                    />
                </div>
            ) : (
                <div className="mb-3 flex h-48 items-center justify-center rounded-[18px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 text-[var(--dashboard-muted)]">
                    <div className="text-center">
                        <ImagePlus className="mx-auto mb-2 size-8" />
                        <div className="text-sm">No image selected</div>
                    </div>
                </div>
            )}

            <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className={inputClassName}
                onChange={(event) => {
                    const file = event.target.files?.[0] ?? null;
                    onChange(file);

                    if (previewUrl) {
                        URL.revokeObjectURL(previewUrl);
                    }

                    setPreviewUrl(file ? URL.createObjectURL(file) : null);
                }}
            />
            {existingUrl || previewUrl ? (
                <button
                    type="button"
                    className="mt-3 inline-flex items-center rounded-[12px] border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                    onClick={() => {
                        if (previewUrl) {
                            URL.revokeObjectURL(previewUrl);
                        }

                        setPreviewUrl(null);
                        onChange(null);
                        onClear();
                    }}
                >
                    Remove image
                </button>
            ) : null}
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    error,
    type = 'text',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    type?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <input
                className={inputClassName}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function TextAreaField({
    label,
    value,
    onChange,
    error,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <textarea
                className={inputClassName}
                rows={5}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            />
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function SelectField({
    label,
    value,
    options,
    onChange,
    error,
}: {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <select
                className={inputClassName}
                value={value}
                onChange={(event) => onChange(event.target.value)}
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <InputError className="mt-2" message={error} />
        </div>
    );
}

function labelize(value: string) {
    return value
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function withTenantLayout(page: React.ReactNode, title: string) {
    return <TenantLayout title={title}>{page}</TenantLayout>;
}
