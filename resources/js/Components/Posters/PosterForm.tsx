import { Link, useForm } from '@inertiajs/react';
import clsx from 'clsx';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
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
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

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

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="max-w-3xl">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Poster Studio
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        {title}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        {description}
                    </p>
                </div>
                <Link
                    href={indexUrl}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to posters
                </Link>
            </div>

            <form
                className="space-y-6"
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
                <FormCard
                    title="Template selection"
                    description="Choose the poster category first, then pick the design template that fits that school communication."
                >
                    <div className="space-y-5">
                        <div className="grid gap-3 md:grid-cols-4">
                            {categories.map((category) => (
                                <button
                                    key={category}
                                    type="button"
                                    className={clsx(
                                        'rounded-[18px] border px-4 py-4 text-left transition',
                                        form.data.category === category
                                            ? 'border-violet-500 bg-violet-50 text-violet-950'
                                            : 'border-[var(--dashboard-line)] bg-white/80 text-[var(--dashboard-heading)]',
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
                                    <div className="text-xs font-bold tracking-[0.18em] uppercase opacity-70">
                                        {category}
                                    </div>
                                    <div className="mt-2 text-sm font-semibold">
                                        {labelize(category)} Posters
                                    </div>
                                </button>
                            ))}
                        </div>

                        <div className="grid gap-4 xl:grid-cols-2">
                            {categoryTemplates.map((template) => (
                                <button
                                    key={template.key}
                                    type="button"
                                    className={clsx(
                                        'overflow-hidden rounded-[24px] border text-left transition',
                                        form.data.template_key === template.key
                                            ? 'border-violet-500 shadow-lg shadow-violet-500/10'
                                            : 'border-[var(--dashboard-line)]',
                                    )}
                                    onClick={() =>
                                        form.setData(
                                            'template_key',
                                            template.key,
                                        )
                                    }
                                >
                                    <div
                                        className={`h-2 bg-gradient-to-r ${template.accent}`}
                                    />
                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                                    {template.name}
                                                </div>
                                                <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                                                    {template.description}
                                                </p>
                                            </div>
                                            <span className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                                {labelize(template.category)}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                        <InputError
                            className="mt-2"
                            message={
                                form.errors.category || form.errors.template_key
                            }
                        />
                    </div>
                </FormCard>

                <FormCard
                    title="Poster content"
                    description="Use English and Hindi together so the poster can work in multilingual school communication."
                >
                    <div className="grid gap-4 md:grid-cols-2">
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
                            onChange={(value) => form.setData('status', value)}
                            error={form.errors.status}
                        />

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
                            onChange={(value) => form.setData('body_en', value)}
                            error={form.errors.body_en}
                        />
                        <TextAreaField
                            label="Body (Hindi)"
                            value={form.data.body_hi}
                            onChange={(value) => form.setData('body_hi', value)}
                            error={form.errors.body_hi}
                        />
                    </div>
                </FormCard>

                <FormCard
                    title="Poster styling"
                    description="Choose a visual mood and frame treatment for a more polished AI-poster feel across preview and downloads."
                >
                    <div className="grid gap-4 md:grid-cols-2">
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
                </FormCard>

                <FormCard
                    title="Brand assets"
                    description="Add a custom background and school logo for poster downloads. Existing images can be kept or replaced."
                >
                    <div className="grid gap-5 md:grid-cols-2">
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
                        <ImageField
                            label="School logo"
                            existingUrl={form.data.existing_school_logo_url}
                            error={form.errors.school_logo}
                            onClear={() =>
                                form.setData('existing_school_logo_url', null)
                            }
                            onChange={(file) =>
                                form.setData('school_logo', file)
                            }
                        />
                    </div>
                </FormCard>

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

                <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                        disabled={form.processing}
                    >
                        {method === 'patch' ? 'Update poster' : 'Create poster'}
                    </button>
                    <Link
                        href={indexUrl}
                        className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                    >
                        Cancel
                    </Link>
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
