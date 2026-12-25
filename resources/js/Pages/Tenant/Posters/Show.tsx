import { Link } from '@inertiajs/react';
import { ArrowLeft, Download, Pencil } from 'lucide-react';
import React from 'react';
import TenantLayout from '@/Layouts/TenantLayout';

type Props = {
    poster: any;
    index_url: string;
    pdf_url: string;
    png_url: string;
    jpg_url: string;
    edit_url: string;
};

function localizedValue(
    languageMode: string,
    englishValue?: string | null,
    hindiValue?: string | null,
) {
    if (languageMode === 'hindi') {
        return hindiValue || englishValue || '';
    }

    if (languageMode === 'english') {
        return englishValue || hindiValue || '';
    }

    return [hindiValue, englishValue].filter(Boolean).join(' / ');
}

function posterTheme(themeStyle?: string) {
    switch (themeStyle) {
        case 'spotlight':
            return {
                overlay:
                    'bg-[radial-gradient(circle_at_top,rgba(186,230,253,0.22),transparent_28%),linear-gradient(145deg,rgba(8,47,73,0.96),rgba(37,99,235,0.80),rgba(15,23,42,0.92))]',
                chip: 'text-sky-200',
                badge: 'text-cyan-200',
            };
        case 'celebration':
            return {
                overlay:
                    'bg-[radial-gradient(circle_at_top,rgba(254,205,211,0.20),transparent_28%),linear-gradient(145deg,rgba(76,5,25,0.96),rgba(190,24,93,0.78),rgba(30,27,75,0.90))]',
                chip: 'text-rose-200',
                badge: 'text-pink-200',
            };
        case 'scholastic':
            return {
                overlay:
                    'bg-[radial-gradient(circle_at_top,rgba(187,247,208,0.20),transparent_28%),linear-gradient(145deg,rgba(6,78,59,0.96),rgba(5,150,105,0.78),rgba(17,24,39,0.92))]',
                chip: 'text-emerald-200',
                badge: 'text-lime-200',
            };
        default:
            return {
                overlay:
                    'bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.16),transparent_28%),linear-gradient(145deg,rgba(15,23,42,0.96),rgba(124,58,237,0.74),rgba(244,114,182,0.46))]',
                chip: 'text-amber-200',
                badge: 'text-emerald-200',
            };
    }
}

function posterFrame(frameStyle?: string) {
    switch (frameStyle) {
        case 'gold':
            return 'before:pointer-events-none before:absolute before:inset-4 before:rounded-[28px] before:border before:border-amber-200/80 before:shadow-[0_0_0_2px_rgba(251,191,36,0.24),0_0_80px_rgba(245,158,11,0.22)]';
        case 'neon':
            return 'before:pointer-events-none before:absolute before:inset-4 before:rounded-[28px] before:border before:border-cyan-300/90 before:shadow-[0_0_0_2px_rgba(34,211,238,0.24),0_0_80px_rgba(56,189,248,0.28)]';
        case 'none':
            return '';
        default:
            return 'before:pointer-events-none before:absolute before:inset-4 before:rounded-[28px] before:border before:border-white/20 before:bg-white/[0.03] before:shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_24px_80px_rgba(15,23,42,0.28)]';
    }
}

export default function PostersShow({
    poster,
    index_url,
    pdf_url,
    png_url,
    jpg_url,
    edit_url,
}: Props) {
    const theme = posterTheme(poster.settings?.theme_style);
    const frameClass = posterFrame(poster.settings?.frame_style);
    const isShowcasePoster = poster.template_key === 'result-school-showcase';
    const isCompactResultBanner = poster.template_key === 'result-compact-banner';
    const isNoticeBanner = poster.template_key === 'event-school-notice-banner';

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Poster Preview
                    </div>
                    <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        {poster.title_en}
                    </h1>
                    <p className="mt-2 text-sm text-[var(--dashboard-muted)]">
                        {poster.template.name} template in {poster.category}{' '}
                        category
                    </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                    <Link
                        href={index_url}
                        className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Back
                    </Link>
                    <Link
                        href={edit_url}
                        className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                    >
                        <Pencil className="mr-2 size-4" />
                        Edit
                    </Link>
                    <a
                        href={png_url}
                        download
                        className="inline-flex items-center justify-center rounded-[16px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 no-underline"
                    >
                        <Download className="mr-2 size-4" />
                        Download PNG
                    </a>
                    <a
                        href={jpg_url}
                        download
                        className="inline-flex items-center justify-center rounded-[16px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 no-underline"
                    >
                        <Download className="mr-2 size-4" />
                        Download JPG
                    </a>
                    <a
                        href={pdf_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] no-underline shadow-lg"
                    >
                        <Download className="mr-2 size-4" />
                        Download PDF
                    </a>
                </div>
            </div>

            <div className="overflow-hidden rounded-[32px] border border-[var(--dashboard-line)] bg-white shadow-[var(--dashboard-shadow)]">
                {isShowcasePoster ? (
                    <SchoolShowcasePreview poster={poster} />
                ) : isCompactResultBanner ? (
                    <CompactResultBannerPreview poster={poster} />
                ) : isNoticeBanner ? (
                    <SchoolNoticeBannerPreview poster={poster} />
                ) : (
                    <GenericPosterPreview
                        poster={poster}
                        theme={theme}
                        frameClass={frameClass}
                    />
                )}
            </div>
        </div>
    );
}

function GenericPosterPreview({
    poster,
    theme,
    frameClass,
}: {
    poster: any;
    theme: ReturnType<typeof posterTheme>;
    frameClass: string;
}) {
    return (
        <div
            className={`relative min-h-[720px] overflow-hidden bg-slate-950 text-white ${frameClass}`}
        >
            {poster.background_image_url ? (
                <img
                    src={poster.background_image_url}
                    alt={poster.title_en}
                    className="absolute inset-0 h-full w-full object-cover opacity-40"
                />
            ) : null}
            <div className={`absolute inset-0 ${theme.overlay}`} />
            <div className="absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.18),transparent_70%)]" />
            <div className="relative z-10 flex min-h-[720px] flex-col justify-between p-8 md:p-12">
                <div className="flex items-start justify-between gap-5">
                    <div>
                        <div className="text-xs font-bold tracking-[0.32em] text-white/70 uppercase">
                            {poster.school.name}
                        </div>
                        <div className="mt-3 max-w-3xl text-4xl leading-tight font-black md:text-6xl">
                            {localizedValue(
                                poster.language_mode,
                                poster.title_en,
                                poster.title_hi,
                            )}
                        </div>
                        {poster.subtitle_en || poster.subtitle_hi ? (
                            <div className="mt-4 max-w-2xl text-base text-white/80 md:text-xl">
                                {localizedValue(
                                    poster.language_mode,
                                    poster.subtitle_en,
                                    poster.subtitle_hi,
                                )}
                            </div>
                        ) : null}
                    </div>
                    {poster.school_logo_url ? (
                        <div className="overflow-hidden rounded-[24px] border border-white/15 bg-white/95 p-3">
                            <img
                                src={poster.school_logo_url}
                                alt={poster.school.name}
                                className="h-20 w-20 object-contain"
                            />
                        </div>
                    ) : null}
                </div>

                <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
                    <div className="space-y-5">
                        {poster.body_en || poster.body_hi ? (
                            <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 text-sm leading-7 text-white/85 shadow-[0_20px_40px_rgba(15,23,42,0.16)] backdrop-blur">
                                {localizedValue(
                                    poster.language_mode,
                                    poster.body_en,
                                    poster.body_hi,
                                )}
                            </div>
                        ) : null}

                        {poster.details.winners?.length ? (
                            <div className="grid gap-4 md:grid-cols-3">
                                {poster.details.winners.map(
                                    (winner: any, index: number) => (
                                        <div
                                            key={`winner-card-${index}`}
                                            className="overflow-hidden rounded-[24px] border border-white/15 bg-white/10 backdrop-blur"
                                        >
                                            {winner.image_url ? (
                                                <img
                                                    src={winner.image_url}
                                                    alt={winner.name_en}
                                                    className="h-48 w-full object-cover"
                                                />
                                            ) : null}
                                            <div className="p-5">
                                                <div
                                                    className={`text-xs font-bold tracking-[0.2em] uppercase ${theme.chip}`}
                                                >
                                                    {winner.position}
                                                </div>
                                                <div className="mt-3 text-2xl font-bold">
                                                    {localizedValue(
                                                        poster.language_mode,
                                                        winner.name_en,
                                                        winner.name_hi,
                                                    )}
                                                </div>
                                                <div className="mt-2 text-sm text-white/75">
                                                    {localizedValue(
                                                        poster.language_mode,
                                                        winner.father_name_en,
                                                        winner.father_name_hi,
                                                    )}
                                                </div>
                                                <div className="mt-4 flex items-center justify-between text-sm font-semibold">
                                                    <span>
                                                        {winner.percentage}%
                                                    </span>
                                                    <span>{winner.marks}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        ) : null}

                        {poster.details.hero_student?.name_en ||
                        poster.details.hero_student?.name_hi ? (
                            <div className="flex flex-col gap-5 rounded-[26px] border border-white/15 bg-white/10 p-5 backdrop-blur md:flex-row">
                                {poster.details.hero_student.image_url ? (
                                    <img
                                        src={poster.details.hero_student.image_url}
                                        alt={poster.details.hero_student.name_en}
                                        className="h-64 w-full rounded-[22px] object-cover md:w-56"
                                    />
                                ) : null}
                                <div className="flex-1">
                                    <div
                                        className={`text-xs font-bold tracking-[0.22em] uppercase ${theme.badge}`}
                                    >
                                        {poster.template.name}
                                    </div>
                                    <div className="mt-3 text-3xl font-bold">
                                        {localizedValue(
                                            poster.language_mode,
                                            poster.details.hero_student.name_en,
                                            poster.details.hero_student.name_hi,
                                        )}
                                    </div>
                                    <div className="mt-2 text-white/75">
                                        {localizedValue(
                                            poster.language_mode,
                                            poster.details.hero_student
                                                .class_name_en,
                                            poster.details.hero_student
                                                .class_name_hi,
                                        )}
                                    </div>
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
                        {poster.details.schedule_date ||
                        poster.details.schedule_time ||
                        poster.details.venue_en ||
                        poster.details.venue_hi ? (
                            <MetaCard
                                title="Schedule"
                                lines={[
                                    poster.details.schedule_date
                                        ? `Date: ${poster.details.schedule_date}`
                                        : '',
                                    poster.details.schedule_time
                                        ? `Time: ${poster.details.schedule_time}`
                                        : '',
                                    localizedValue(
                                        poster.language_mode,
                                        poster.details.venue_en,
                                        poster.details.venue_hi,
                                    ),
                                ].filter(Boolean)}
                            />
                        ) : null}
                        {poster.details.result_stats_en?.length ||
                        poster.details.result_stats_hi?.length ? (
                            <MetaCard
                                title="Result stats"
                                lines={
                                    (poster.details.result_stats_hi?.length
                                        ? poster.details.result_stats_hi
                                        : poster.details.result_stats_en) ?? []
                                }
                            />
                        ) : null}
                        {poster.details.achievement_highlights_en?.length ||
                        poster.details.achievement_highlights_hi?.length ? (
                            <MetaCard
                                title="Highlights"
                                lines={
                                    (poster.details.achievement_highlights_hi
                                        ?.length
                                        ? poster.details
                                              .achievement_highlights_hi
                                        : poster.details
                                              .achievement_highlights_en) ?? []
                                }
                            />
                        ) : null}
                        {poster.details.bullet_points_en?.length ||
                        poster.details.bullet_points_hi?.length ? (
                            <MetaCard
                                title="Bullet points"
                                lines={
                                    (poster.details.bullet_points_hi?.length
                                        ? poster.details.bullet_points_hi
                                        : poster.details.bullet_points_en) ?? []
                                }
                            />
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
}

function SchoolShowcasePreview({ poster }: { poster: any }) {
    const showcase = poster.details.showcase ?? {};

    return (
        <div className="bg-[#fdeaf4] p-3 md:p-5">
            <div className="overflow-hidden border-[6px] border-fuchsia-600 bg-white shadow-[0_30px_80px_rgba(157,23,77,0.22)]">
                <div className="relative border-[3px] border-fuchsia-400">
                    {showcase.campus_image_url || poster.background_image_url ? (
                        <img
                            src={
                                showcase.campus_image_url ||
                                poster.background_image_url
                            }
                            alt={poster.school.name}
                            className="h-44 w-full object-cover md:h-64"
                        />
                    ) : (
                        <div className="h-44 bg-[linear-gradient(135deg,#f5d0fe,#e0f2fe,#fef3c7)] md:h-64" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-white/10 to-white/40" />
                    <div className="absolute left-3 top-3 flex items-start gap-4 md:left-6 md:top-4">
                        {poster.school_logo_url ? (
                            <div className="overflow-hidden rounded-full border-4 border-amber-200 bg-white p-1 shadow-lg">
                                <img
                                    src={poster.school_logo_url}
                                    alt={poster.school.name}
                                    className="h-20 w-20 rounded-full object-contain md:h-28 md:w-28"
                                />
                            </div>
                        ) : null}
                        <div className="pt-2">
                            <div className="text-shadow text-2xl font-black text-[#2c1c22] md:text-5xl">
                                {localizedValue(
                                    poster.language_mode,
                                    poster.title_en,
                                    poster.title_hi,
                                )}
                            </div>
                            {(poster.subtitle_en || poster.subtitle_hi) && (
                                <div className="mt-2 max-w-4xl text-sm font-semibold text-[#43383d] md:text-lg">
                                    {localizedValue(
                                        poster.language_mode,
                                        poster.subtitle_en,
                                        poster.subtitle_hi,
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-[linear-gradient(180deg,#fdf2f8,#ffffff_18%,#fdf2f8_100%)] p-3 md:p-4">
                    <div className="grid gap-3 lg:grid-cols-[1.45fr_0.7fr_1.2fr]">
                        <ShowcaseTopperColumn
                            title={showcase.class_12_title}
                            toppers={showcase.left_toppers ?? []}
                        />
                        <div className="rounded-[28px] border-4 border-dashed border-fuchsia-300 bg-[linear-gradient(180deg,#db2777,#6d28d9)] p-5 text-center text-white shadow-xl">
                            <div className="text-3xl font-black md:text-4xl">
                                {showcase.admission_title}
                            </div>
                            <div className="mt-3 text-sm font-semibold leading-7 md:text-lg">
                                {showcase.admission_session}
                            </div>
                            {(showcase.admission_lines ?? []).length ? (
                                <div className="mt-4 space-y-2 text-sm">
                                    {(showcase.admission_lines ?? []).map(
                                        (line: string) => (
                                            <div key={line}>{line}</div>
                                        ),
                                    )}
                                </div>
                            ) : null}
                        </div>
                        <ShowcaseTopperColumn
                            title={showcase.class_10_title}
                            toppers={showcase.right_toppers ?? []}
                        />
                    </div>

                    <div className="mt-4 grid gap-4 xl:grid-cols-[1.05fr_1.25fr_0.9fr]">
                        <div className="space-y-4">
                            <PreviewPanel title="School Strengths">
                                <ul className="space-y-2 text-sm font-semibold text-[#3f2d34]">
                                    {(showcase.feature_points ?? []).map(
                                        (point: string) => (
                                            <li key={point}>• {point}</li>
                                        ),
                                    )}
                                </ul>
                            </PreviewPanel>
                            <div className="grid gap-3 sm:grid-cols-2">
                                {(showcase.stat_boxes ?? []).map(
                                    (box: any, index: number) => (
                                        <PreviewPanel
                                            key={`stat-${index}`}
                                            title={box.title}
                                        >
                                            <div className="space-y-2 text-sm font-bold text-[#4a1d95]">
                                                {(box.lines ?? []).map(
                                                    (line: string) => (
                                                        <div key={line}>
                                                            {line}
                                                        </div>
                                                    ),
                                                )}
                                            </div>
                                        </PreviewPanel>
                                    ),
                                )}
                            </div>
                        </div>

                        <div>
                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {(showcase.gallery_items ?? []).map(
                                    (item: any, index: number) => (
                                        <div
                                            key={`gallery-${index}`}
                                            className="overflow-hidden rounded-[20px] border border-fuchsia-200 bg-white shadow-sm"
                                        >
                                            <div className="h-28 bg-[#f5d0fe]">
                                                {item.image_url ? (
                                                    <img
                                                        src={item.image_url}
                                                        alt={item.title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : null}
                                            </div>
                                            <div className="bg-[linear-gradient(180deg,#fdf2f8,#ffffff)] px-3 py-2 text-center text-sm font-black text-[#4a1d95]">
                                                {item.title}
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>

                        <PreviewPanel title="Faculty Experience">
                            <div className="overflow-hidden rounded-[18px] border border-cyan-200">
                                <div className="grid grid-cols-[1.1fr_1fr_110px] bg-[#0f766e] px-3 py-2 text-xs font-black text-white">
                                    <div>नाम</div>
                                    <div>पदनाम</div>
                                    <div>अनुभव</div>
                                </div>
                                {(showcase.staff_rows ?? []).map(
                                    (row: any, index: number) => (
                                        <div
                                            key={`staff-${index}`}
                                            className="grid grid-cols-[1.1fr_1fr_110px] border-t border-cyan-100 px-3 py-2 text-xs text-[#334155]"
                                        >
                                            <div>{row.name}</div>
                                            <div>{row.designation}</div>
                                            <div>{row.experience}</div>
                                        </div>
                                    ),
                                )}
                            </div>
                        </PreviewPanel>
                    </div>

                    <div className="mt-4 rounded-[28px] border border-fuchsia-200 bg-[linear-gradient(180deg,#fff7ed,#fff1f2)] p-4">
                        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
                            {(showcase.merit_students ?? []).map(
                                (student: any, index: number) => (
                                    <div
                                        key={`merit-${index}`}
                                        className="overflow-hidden rounded-[16px] border border-orange-200 bg-white"
                                    >
                                        <div className="h-28 bg-orange-100">
                                            {student.image_url ? (
                                                <img
                                                    src={student.image_url}
                                                    alt={student.name}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : null}
                                        </div>
                                        <div className="bg-[linear-gradient(180deg,#fed7aa,#fdba74)] px-2 py-2 text-center">
                                            <div className="truncate text-xs font-black text-[#4a1d95]">
                                                {student.name}
                                            </div>
                                            <div className="text-xs font-bold text-[#7c2d12]">
                                                {student.score}
                                            </div>
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    {showcase.quote_text ? (
                        <div className="mt-4 rounded-[24px] bg-[linear-gradient(135deg,#fff7ed,#ffe4e6)] px-6 py-5 text-center text-2xl font-black text-[#7f1d1d] shadow-sm md:text-4xl">
                            {showcase.quote_text}
                        </div>
                    ) : null}

                    {showcase.footer_text ? (
                        <div className="mt-4 bg-[linear-gradient(90deg,#a21caf,#9333ea)] px-4 py-4 text-center text-lg font-black text-white md:text-2xl">
                            {showcase.footer_text}
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

function ShowcaseTopperColumn({
    title,
    toppers,
}: {
    title: string;
    toppers: any[];
}) {
    return (
        <div>
            <div className="mb-2 rounded-full bg-[linear-gradient(90deg,#16a34a,#22c55e)] px-4 py-2 text-center text-lg font-black text-white shadow-sm md:text-2xl">
                {title}
            </div>
            <div className="grid gap-3 grid-cols-2">
                {toppers.map((topper: any, index: number) => (
                    <div
                        key={`${title}-${index}`}
                        className="overflow-hidden rounded-[22px] border border-[#7c3aed]/30 bg-[#fef3c7]"
                    >
                        <div className="h-36 bg-[#fde68a] md:h-44">
                            {topper.image_url ? (
                                <img
                                    src={topper.image_url}
                                    alt={topper.name}
                                    className="h-full w-full object-cover"
                                />
                            ) : null}
                        </div>
                        <div className="bg-[linear-gradient(180deg,#312e81,#1f2937)] px-2 py-2 text-center text-white">
                            <div className="text-xl font-black text-[#fde047]">
                                {topper.score}
                            </div>
                            <div className="truncate text-sm font-black">
                                {topper.name}
                            </div>
                            <div className="truncate text-[11px] text-white/75">
                                {topper.parent}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function PreviewPanel({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="rounded-[22px] border border-fuchsia-200 bg-white px-4 py-4 shadow-sm">
            <div className="mb-3 text-center text-lg font-black text-[#6b21a8]">
                {title}
            </div>
            {children}
        </div>
    );
}

function MetaCard({ title, lines }: { title: string; lines: string[] }) {
    return (
        <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 backdrop-blur">
            <div className="text-xs font-bold tracking-[0.22em] text-white/60 uppercase">
                {title}
            </div>
            <div className="mt-4 space-y-2">
                {lines.map((line) => (
                    <div
                        key={`${title}-${line}`}
                        className="text-sm text-white/85"
                    >
                        {line}
                    </div>
                ))}
            </div>
        </div>
    );
}

function CompactResultBannerPreview({ poster }: { poster: any }) {
    const showcase = poster.details?.showcase ?? {};
    const leftToppers = showcase.left_toppers ?? [];
    const rightToppers = showcase.right_toppers ?? [];
    const statBoxes = showcase.stat_boxes ?? [];
    const campusImage =
        showcase.campus_image_url || poster.background_image_url;
    const title = localizedValue(
        poster.language_mode,
        poster.title_en,
        poster.title_hi,
    );

    const pillColors = [
        'bg-[#1e3a8a]',
        'bg-[#991b1b]',
        'bg-[#14532d]',
        'bg-[#6b21a8]',
    ];

    return (
        <div className="border-4 border-slate-900 bg-gradient-to-br from-[#fce7f3] via-[#f3e8ff] to-[#e0f2fe] text-slate-900">
            <div className="relative h-44 overflow-hidden border-b-2 border-slate-800 bg-slate-200">
                {campusImage ? (
                    <img
                        src={campusImage}
                        alt={title}
                        className="h-full w-full object-cover"
                    />
                ) : (
                    <div className="h-full w-full bg-gradient-to-r from-sky-200 via-pink-100 to-amber-100" />
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/55 via-slate-950/20 to-transparent" />
                <div className="absolute inset-x-0 top-0 flex items-center gap-4 px-6 py-4">
                    {poster.school_logo_url ? (
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-amber-300 bg-white p-1 shadow-lg">
                            <img
                                src={poster.school_logo_url}
                                alt={poster.school.name}
                                className="h-full w-full rounded-full object-contain"
                            />
                        </div>
                    ) : null}
                    <div className="flex-1 text-center">
                        <div className="text-2xl font-black tracking-tight text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] md:text-4xl">
                            {title || poster.school.name}
                        </div>
                        {poster.subtitle_en || poster.subtitle_hi ? (
                            <div className="mt-1 text-sm font-bold text-white drop-shadow">
                                {localizedValue(
                                    poster.language_mode,
                                    poster.subtitle_en,
                                    poster.subtitle_hi,
                                )}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>

            <div className="grid gap-4 p-5 lg:grid-cols-[1fr_290px]">
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="rounded-xl bg-gradient-to-r from-[#14532d] to-[#15803d] px-5 py-2 text-lg font-black text-white shadow">
                            {showcase.class_12_title ||
                                'कक्षा:- 12 परीक्षा परिणाम'}
                        </div>
                        {poster.body_en || poster.body_hi ? (
                            <div className="rounded-xl bg-gradient-to-r from-[#15803d] to-[#166534] px-4 py-2 text-base font-black text-white shadow">
                                {localizedValue(
                                    poster.language_mode,
                                    poster.body_en,
                                    poster.body_hi,
                                )}
                            </div>
                        ) : null}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                        {leftToppers.map((topper: any, index: number) => (
                            <div key={`compact-left-${index}`}>
                                <div className="relative overflow-hidden rounded-xl border-2 border-slate-900 bg-[#fef3c7] shadow-sm">
                                    {topper.image_url ? (
                                        <img
                                            src={topper.image_url}
                                            alt={topper.name}
                                            className="h-44 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-44 w-full items-center justify-center bg-[#fef3c7] text-xs font-semibold text-amber-800">
                                            Student Photo
                                        </div>
                                    )}
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent py-1.5 text-center text-lg font-black text-amber-300">
                                        {topper.score}
                                    </div>
                                </div>
                                <div className="mt-1.5 text-center">
                                    <div className="text-xs font-black text-[#1e1b4b]">
                                        {topper.name || 'Student Name'}
                                    </div>
                                    {topper.parent ? (
                                        <div className="text-[11px] font-semibold text-slate-700">
                                            {topper.parent}
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="inline-block rounded-xl bg-gradient-to-r from-[#14532d] to-[#15803d] px-5 py-2 text-lg font-black text-white shadow">
                        {showcase.class_10_title || 'कक्षा:- 10 परीक्षा परिणाम'}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        {rightToppers.map((topper: any, index: number) => (
                            <div key={`compact-right-${index}`}>
                                <div className="relative overflow-hidden rounded-xl border-2 border-slate-900 bg-[#fef3c7] shadow-sm">
                                    {topper.image_url ? (
                                        <img
                                            src={topper.image_url}
                                            alt={topper.name}
                                            className="h-44 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-44 w-full items-center justify-center bg-[#fef3c7] text-xs font-semibold text-amber-800">
                                            Student Photo
                                        </div>
                                    )}
                                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent py-1.5 text-center text-lg font-black text-amber-300">
                                        {topper.score}
                                    </div>
                                </div>
                                <div className="mt-1.5 text-center">
                                    <div className="text-xs font-black text-[#1e1b4b]">
                                        {topper.name || 'Student Name'}
                                    </div>
                                    {topper.parent ? (
                                        <div className="text-[11px] font-semibold text-slate-700">
                                            {topper.parent}
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex flex-col justify-between gap-4">
                    <div className="rounded-[28px] border-4 border-dashed border-white bg-gradient-to-b from-[#db2777] via-[#9333ea] to-[#3b0764] px-5 py-6 text-center text-white shadow-xl">
                        <div className="text-3xl font-black leading-tight">
                            {showcase.admission_title || 'प्रवेश प्रारंभ'}
                        </div>
                        <div className="mt-2 text-sm font-bold text-amber-200">
                            {showcase.admission_session ||
                                '1 अप्रैल 2026 से कक्षा 1 से 12 सत्र 2026-27'}
                        </div>
                    </div>

                    {(showcase.feature_points ?? []).filter(Boolean).length >
                    0 ? (
                        <div className="rounded-2xl border-2 border-slate-700 bg-white/90 p-3 text-center shadow-sm">
                            <div className="text-xs font-black text-slate-800">
                                उपलब्ध सुविधाएँ
                            </div>
                            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                                {(showcase.feature_points ?? [])
                                    .filter(Boolean)
                                    .map((point: string, idx: number) => (
                                        <span
                                            key={`feat-${idx}`}
                                            className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-900"
                                        >
                                            {point}
                                        </span>
                                    ))}
                            </div>
                        </div>
                    ) : null}

                    <div className="grid grid-cols-2 gap-2">
                        {statBoxes.map((box: any, boxIdx: number) => (
                            <div key={`stat-box-${boxIdx}`} className="space-y-1.5">
                                <div className="rounded-xl bg-gradient-to-r from-[#db2777] to-[#7e22ce] px-2 py-1.5 text-center text-xs font-black text-white shadow">
                                    {box.title}
                                </div>
                                {(box.lines ?? [])
                                    .filter(Boolean)
                                    .map((line: string, lineIdx: number) => (
                                        <div
                                            key={`stat-line-${boxIdx}-${lineIdx}`}
                                            className={`rounded-lg px-2 py-1.5 text-center text-xs font-black text-white shadow ${
                                                pillColors[
                                                    lineIdx % pillColors.length
                                                ]
                                            }`}
                                        >
                                            {line}
                                        </div>
                                    ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="bg-gradient-to-r from-[#a21caf] via-[#9333ea] to-[#7e22ce] px-6 py-3 text-center text-lg font-black text-white">
                {showcase.footer_text ||
                    `निवेदक:- प्राचार्य, SDMC/SMC सदस्य एवं विद्यालय परिवार ${poster.school.name}`}
            </div>
        </div>
    );
}

function SchoolNoticeBannerPreview({ poster }: { poster: any }) {
    const details = poster.details ?? {};
    const title = localizedValue(
        poster.language_mode,
        poster.title_en,
        poster.title_hi,
    );
    const subtitle = localizedValue(
        poster.language_mode,
        poster.subtitle_en,
        poster.subtitle_hi,
    );
    const audience = localizedValue(
        poster.language_mode,
        details.audience_en,
        details.audience_hi,
    );
    const body = localizedValue(
        poster.language_mode,
        poster.body_en,
        poster.body_hi,
    );
    const venue = localizedValue(
        poster.language_mode,
        details.venue_en,
        details.venue_hi,
    );
    const noteItems =
        (poster.language_mode === 'hindi'
            ? details.bullet_points_hi
            : details.bullet_points_en) ??
        details.bullet_points_hi ??
        details.bullet_points_en ??
        [];
    const noteText = noteItems.filter(Boolean).join(' • ');

    return (
        <div className="relative overflow-hidden border-4 border-[#0f2c7b] bg-gradient-to-b from-[#e0f2fe] via-[#fffbeb] to-[#fef9c3] text-slate-900">
            <div className="px-6 pt-5 pb-4 text-center">
                <div className="mx-auto inline-flex items-center gap-3 rounded-full bg-[#0f2c7b] px-8 py-3 text-2xl font-black text-white shadow-lg md:text-3xl">
                    {poster.school_logo_url ? (
                        <img
                            src={poster.school_logo_url}
                            alt={poster.school.name}
                            className="h-9 w-9 rounded-full bg-white object-contain p-0.5"
                        />
                    ) : null}
                    <span>{title || poster.school.name}</span>
                </div>

                {subtitle ? (
                    <div className="mt-4">
                        <span className="inline-block rounded-xl bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#b91c1c] px-8 py-2 text-2xl font-black text-white shadow-md">
                            {subtitle}
                        </span>
                    </div>
                ) : null}

                {audience ? (
                    <div className="mt-3">
                        <span className="inline-block rounded-full bg-[#fde047] px-8 py-1.5 text-xl font-black text-[#0f2c7b] shadow-sm">
                            {audience}
                        </span>
                    </div>
                ) : null}
            </div>

            <div className="px-6 pb-5">
                <div className="rounded-[28px] border-[3px] border-[#ec4899] bg-white/95 px-6 py-6 text-center shadow-md">
                    {details.schedule_date ? (
                        <div className="mb-3 text-xl font-black text-[#dc2626] md:text-2xl">
                            दिनांक: {details.schedule_date}
                        </div>
                    ) : null}

                    {body ? (
                        <div className="whitespace-pre-line text-lg font-bold leading-relaxed text-[#0f172a] md:text-xl">
                            {body}
                        </div>
                    ) : null}

                    {details.schedule_time ? (
                        <div className="mt-4">
                            <span className="inline-block rounded-xl bg-[#b91c1c] px-6 py-1.5 text-xl font-black text-white shadow">
                                {details.schedule_time}
                            </span>
                        </div>
                    ) : null}
                </div>

                <div className="mt-5 grid items-center gap-4 md:grid-cols-[1.4fr_0.9fr]">
                    <div className="flex items-center gap-3 rounded-2xl border-2 border-[#f59e0b] bg-[#fef08a] px-4 py-3 shadow-sm">
                        <span className="shrink-0 rounded-xl bg-[#dc2626] px-4 py-1.5 text-lg font-black text-white">
                            नोट:-
                        </span>
                        <div className="text-base font-extrabold text-slate-900">
                            {noteText ||
                                'कृपया निर्धारित समय पर उपस्थिति सुनिश्चित करें।'}
                        </div>
                    </div>

                    <div className="text-center">
                        <div className="text-lg font-black text-[#b91c1c]">
                            — आज्ञा से —
                        </div>
                        <div className="mt-1 inline-block rounded-full bg-[#0f2c7b] px-7 py-2 text-xl font-black text-white shadow-md">
                            {venue || 'प्राचार्य महोदय'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="h-5 bg-gradient-to-r from-[#ec4899] via-[#f59e0b] to-[#ec4899]" />
        </div>
    );
}

PostersShow.layout = (page: React.ReactNode) => (
    <TenantLayout title="Poster Preview">{page}</TenantLayout>
);
