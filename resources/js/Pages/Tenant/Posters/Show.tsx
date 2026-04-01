import { Link } from '@inertiajs/react';
import { ArrowLeft, Download, Pencil } from 'lucide-react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';

type Props = {
    poster: any;
    index_url: string;
    pdf_url: string;
    edit_url: string;
};

function localizedValue(languageMode: string, englishValue?: string | null, hindiValue?: string | null) {
    if (languageMode === 'hindi') {
        return hindiValue || englishValue || '';
    }

    if (languageMode === 'english') {
        return englishValue || hindiValue || '';
    }

    return [hindiValue, englishValue].filter(Boolean).join(' / ');
}

export default function PostersShow({ poster, index_url, pdf_url, edit_url }: Props) {
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dashboard-muted)]">
                        Poster Preview
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">{poster.title_en}</h1>
                    <p className="mt-2 text-sm text-[var(--dashboard-muted)]">
                        {poster.template.name} template in {poster.category} category
                    </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Link href={index_url} className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                        <ArrowLeft className="mr-2 size-4" />
                        Back
                    </Link>
                    <Link href={edit_url} className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline">
                        <Pencil className="mr-2 size-4" />
                        Edit
                    </Link>
                    <a href={pdf_url} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg">
                        <Download className="mr-2 size-4" />
                        Download PDF
                    </a>
                </div>
            </div>

            <div className="overflow-hidden rounded-[32px] border border-[var(--dashboard-line)] bg-white shadow-[var(--dashboard-shadow)]">
                <div className="relative min-h-[720px] overflow-hidden bg-slate-950 text-white">
                    {poster.background_image_url ? (
                        <img src={poster.background_image_url} alt={poster.title_en} className="absolute inset-0 h-full w-full object-cover opacity-35" />
                    ) : null}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_28%),linear-gradient(135deg,rgba(15,23,42,0.92),rgba(79,70,229,0.78))]" />
                    <div className="relative z-10 flex min-h-[720px] flex-col justify-between p-8 md:p-12">
                        <div className="flex items-start justify-between gap-5">
                            <div>
                                <div className="text-xs font-bold uppercase tracking-[0.32em] text-white/70">{poster.school.name}</div>
                                <div className="mt-3 max-w-3xl text-4xl font-black leading-tight md:text-6xl">
                                    {localizedValue(poster.language_mode, poster.title_en, poster.title_hi)}
                                </div>
                                {poster.subtitle_en || poster.subtitle_hi ? (
                                    <div className="mt-4 max-w-2xl text-base text-white/80 md:text-xl">
                                        {localizedValue(poster.language_mode, poster.subtitle_en, poster.subtitle_hi)}
                                    </div>
                                ) : null}
                            </div>
                            {poster.school_logo_url ? (
                                <div className="overflow-hidden rounded-[24px] border border-white/15 bg-white/95 p-3">
                                    <img src={poster.school_logo_url} alt={poster.school.name} className="h-20 w-20 object-contain" />
                                </div>
                            ) : null}
                        </div>

                        <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                            <div className="space-y-5">
                                {(poster.body_en || poster.body_hi) ? (
                                    <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 text-sm leading-7 text-white/85 backdrop-blur">
                                        {localizedValue(poster.language_mode, poster.body_en, poster.body_hi)}
                                    </div>
                                ) : null}

                                {poster.details.winners?.length ? (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        {poster.details.winners.map((winner: any, index: number) => (
                                            <div key={`winner-card-${index}`} className="overflow-hidden rounded-[24px] border border-white/15 bg-white/10 backdrop-blur">
                                                {winner.image_url ? (
                                                    <img src={winner.image_url} alt={winner.name_en} className="h-48 w-full object-cover" />
                                                ) : null}
                                                <div className="p-5">
                                                    <div className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">{winner.position}</div>
                                                    <div className="mt-3 text-2xl font-bold">{localizedValue(poster.language_mode, winner.name_en, winner.name_hi)}</div>
                                                    <div className="mt-2 text-sm text-white/75">
                                                        {localizedValue(poster.language_mode, winner.father_name_en, winner.father_name_hi)}
                                                    </div>
                                                    <div className="mt-4 flex items-center justify-between text-sm font-semibold">
                                                        <span>{winner.percentage}%</span>
                                                        <span>{winner.marks}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : null}

                                {poster.details.hero_student?.name_en || poster.details.hero_student?.name_hi ? (
                                    <div className="flex flex-col gap-5 rounded-[26px] border border-white/15 bg-white/10 p-5 backdrop-blur md:flex-row">
                                        {poster.details.hero_student.image_url ? (
                                            <img src={poster.details.hero_student.image_url} alt={poster.details.hero_student.name_en} className="h-64 w-full rounded-[22px] object-cover md:w-56" />
                                        ) : null}
                                        <div className="flex-1">
                                            <div className="text-xs font-bold uppercase tracking-[0.22em] text-emerald-300">{poster.template.name}</div>
                                            <div className="mt-3 text-3xl font-bold">
                                                {localizedValue(poster.language_mode, poster.details.hero_student.name_en, poster.details.hero_student.name_hi)}
                                            </div>
                                            <div className="mt-2 text-white/75">
                                                {localizedValue(poster.language_mode, poster.details.hero_student.class_name_en, poster.details.hero_student.class_name_hi)}
                                            </div>
                                            <div className="mt-4 flex flex-wrap gap-3">
                                                {poster.details.hero_student.percentage ? (
                                                    <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
                                                        {poster.details.hero_student.percentage}%
                                                    </span>
                                                ) : null}
                                                {poster.details.hero_student.marks ? (
                                                    <span className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
                                                        {poster.details.hero_student.marks}
                                                    </span>
                                                ) : null}
                                            </div>
                                            {(poster.details.hero_student.highlight_en || poster.details.hero_student.highlight_hi) ? (
                                                <div className="mt-4 text-white/85">
                                                    {localizedValue(poster.language_mode, poster.details.hero_student.highlight_en, poster.details.hero_student.highlight_hi)}
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                ) : null}
                            </div>

                            <div className="space-y-5">
                                <MetaCard
                                    title="Poster details"
                                    lines={[
                                        `Category: ${poster.category}`,
                                        `Template: ${poster.template.name}`,
                                        `Language: ${poster.language_mode}`,
                                        `Status: ${poster.status}`,
                                        `Updated: ${poster.updated_at ?? 'Just now'}`,
                                    ]}
                                />
                                {(poster.details.schedule_date || poster.details.schedule_time || poster.details.venue_en || poster.details.venue_hi) ? (
                                    <MetaCard
                                        title="Schedule"
                                        lines={[
                                            poster.details.schedule_date ? `Date: ${poster.details.schedule_date}` : '',
                                            poster.details.schedule_time ? `Time: ${poster.details.schedule_time}` : '',
                                            localizedValue(poster.language_mode, poster.details.venue_en, poster.details.venue_hi),
                                        ].filter(Boolean)}
                                    />
                                ) : null}
                                {(poster.details.result_stats_en?.length || poster.details.result_stats_hi?.length) ? (
                                    <MetaCard title="Result stats" lines={(poster.details.result_stats_hi?.length ? poster.details.result_stats_hi : poster.details.result_stats_en) ?? []} />
                                ) : null}
                                {(poster.details.achievement_highlights_en?.length || poster.details.achievement_highlights_hi?.length) ? (
                                    <MetaCard title="Highlights" lines={(poster.details.achievement_highlights_hi?.length ? poster.details.achievement_highlights_hi : poster.details.achievement_highlights_en) ?? []} />
                                ) : null}
                                {(poster.details.bullet_points_en?.length || poster.details.bullet_points_hi?.length) ? (
                                    <MetaCard title="Bullet points" lines={(poster.details.bullet_points_hi?.length ? poster.details.bullet_points_hi : poster.details.bullet_points_en) ?? []} />
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MetaCard({ title, lines }: { title: string; lines: string[] }) {
    return (
        <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 backdrop-blur">
            <div className="text-xs font-bold uppercase tracking-[0.22em] text-white/60">{title}</div>
            <div className="mt-4 space-y-2">
                {lines.map((line) => (
                    <div key={`${title}-${line}`} className="text-sm text-white/85">
                        {line}
                    </div>
                ))}
            </div>
        </div>
    );
}

PostersShow.layout = (page: React.ReactNode) => <TenantLayout title="Poster Preview">{page}</TenantLayout>;
