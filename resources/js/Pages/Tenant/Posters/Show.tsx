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

function posterTheme(themeStyle?: string, category?: string) {
    const resolved =
        themeStyle && themeStyle !== 'aurora'
            ? themeStyle
            : category === 'achievement'
              ? 'celebration'
              : category === 'event'
                ? 'spotlight'
                : category === 'meeting'
                  ? 'scholastic'
                  : 'aurora';

    switch (resolved) {
        case 'spotlight':
            return {
                outerBg:
                    'bg-[linear-gradient(155deg,#e0f2fe_0%,#eff6ff_50%,#dbeafe_100%)]',
                outerBorder: 'border-[#0369a1]',
                innerBorder: 'border-[#38bdf8]',
                headerBg:
                    'bg-[linear-gradient(135deg,#0c4a6e_0%,#1d4ed8_55%,#0284c7_100%)]',
                ribbonPrimary: 'bg-[linear-gradient(90deg,#0284c7,#0ea5e9)]',
                ribbonSecondary: 'bg-[linear-gradient(90deg,#0f766e,#14b8a6)]',
                cardBorder: 'border-sky-300',
                cardHeader: 'bg-[#0c4a6e] text-white',
                pillColors: ['bg-[#0c4a6e]', 'bg-[#0369a1]', 'bg-[#0f766e]'],
                footerBg: 'bg-[linear-gradient(90deg,#0c4a6e,#1d4ed8,#0284c7)]',
                accentText: 'text-[#0c4a6e]',
                badgeText: 'text-amber-300',
            };
        case 'celebration':
            return {
                outerBg:
                    'bg-[linear-gradient(155deg,#fff1f2_0%,#fff7ed_50%,#fef3c7_100%)]',
                outerBorder: 'border-[#be123c]',
                innerBorder: 'border-[#fb7185]',
                headerBg:
                    'bg-[linear-gradient(135deg,#881337_0%,#be123c_55%,#ea580c_100%)]',
                ribbonPrimary: 'bg-[linear-gradient(90deg,#be123c,#e11d48)]',
                ribbonSecondary: 'bg-[linear-gradient(90deg,#b45309,#d97706)]',
                cardBorder: 'border-rose-300',
                cardHeader: 'bg-[#9f1239] text-white',
                pillColors: ['bg-[#9f1239]', 'bg-[#b45309]', 'bg-[#be123c]'],
                footerBg: 'bg-[linear-gradient(90deg,#881337,#be123c,#ea580c)]',
                accentText: 'text-[#9f1239]',
                badgeText: 'text-amber-200',
            };
        case 'scholastic':
            return {
                outerBg:
                    'bg-[linear-gradient(155deg,#ecfdf5_0%,#f0fdf4_50%,#fefce8_100%)]',
                outerBorder: 'border-[#047857]',
                innerBorder: 'border-[#34d399]',
                headerBg:
                    'bg-[linear-gradient(135deg,#064e3b_0%,#047857_55%,#0d9488_100%)]',
                ribbonPrimary: 'bg-[linear-gradient(90deg,#15803d,#16a34a)]',
                ribbonSecondary: 'bg-[linear-gradient(90deg,#b45309,#d97706)]',
                cardBorder: 'border-emerald-300',
                cardHeader: 'bg-[#065f46] text-white',
                pillColors: ['bg-[#065f46]', 'bg-[#047857]', 'bg-[#1e3a8a]'],
                footerBg: 'bg-[linear-gradient(90deg,#064e3b,#047857,#0f766e)]',
                accentText: 'text-[#065f46]',
                badgeText: 'text-amber-300',
            };
        default:
            return {
                outerBg:
                    'bg-[linear-gradient(155deg,#f5f3ff_0%,#fdf4ff_50%,#fffbeb_100%)]',
                outerBorder: 'border-[#6d28d9]',
                innerBorder: 'border-[#c084fc]',
                headerBg:
                    'bg-[linear-gradient(135deg,#312e81_0%,#6d28d9_55%,#a21caf_100%)]',
                ribbonPrimary: 'bg-[linear-gradient(90deg,#15803d,#16a34a)]',
                ribbonSecondary: 'bg-[linear-gradient(90deg,#6d28d9,#9333ea)]',
                cardBorder: 'border-violet-300',
                cardHeader: 'bg-[#4c1d95] text-white',
                pillColors: ['bg-[#1e3a8a]', 'bg-[#991b1b]', 'bg-[#14532d]'],
                footerBg: 'bg-[linear-gradient(90deg,#4c1d95,#7e22ce,#a21caf)]',
                accentText: 'text-[#4c1d95]',
                badgeText: 'text-amber-300',
            };
    }
}

function posterFrame(frameStyle?: string) {
    switch (frameStyle) {
        case 'gold':
            return 'ring-4 ring-amber-400/70';
        case 'neon':
            return 'ring-4 ring-cyan-400/70';
        case 'none':
            return '';
        default:
            return '';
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
    const theme = posterTheme(poster.settings?.theme_style, poster.category);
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
    const validWinners = (poster.details.winners ?? []).filter(
        (w: any) =>
            Boolean(
                w?.name_en ||
                    w?.name_hi ||
                    w?.image_url ||
                    w?.percentage ||
                    w?.marks,
            ),
    );
    const resultStats =
        (poster.details.result_stats_hi?.length
            ? poster.details.result_stats_hi
            : poster.details.result_stats_en) ?? [];
    const achievementHighlights =
        (poster.details.achievement_highlights_hi?.length
            ? poster.details.achievement_highlights_hi
            : poster.details.achievement_highlights_en) ?? [];
    const honourRoll =
        (poster.details.honour_roll_hi?.length
            ? poster.details.honour_roll_hi
            : poster.details.honour_roll_en) ?? [];
    const bulletPoints =
        (poster.details.bullet_points_hi?.length
            ? poster.details.bullet_points_hi
            : poster.details.bullet_points_en) ?? [];
    const hasSchedule = Boolean(
        poster.details.schedule_date ||
            poster.details.schedule_time ||
            poster.details.venue_en ||
            poster.details.venue_hi ||
            poster.details.audience_en ||
            poster.details.audience_hi,
    );

    const listSections = [
        { title: 'Result Stats', items: resultStats },
        { title: 'Achievement Highlights', items: achievementHighlights },
        { title: 'Honour Roll', items: honourRoll },
        { title: 'Key Highlights', items: bulletPoints },
    ].filter((s) => s.items.length > 0);

    return (
        <div className={`${theme.outerBg} p-3 md:p-5`}>
            <div
                className={`overflow-hidden rounded-[24px] border-[6px] ${theme.outerBorder} bg-white/90 shadow-xl ${frameClass}`}
            >
                <div className={`border-[3px] ${theme.innerBorder} p-4 md:p-6`}>
                    {/* Hero Banner Header */}
                    <div
                        className={`relative overflow-hidden rounded-[20px] ${theme.headerBg} p-5 text-white shadow-lg md:p-7`}
                    >
                        {poster.background_image_url ? (
                            <img
                                src={poster.background_image_url}
                                alt={poster.title_en}
                                className="absolute inset-0 h-full w-full object-cover opacity-20"
                            />
                        ) : null}
                        <div className="relative z-10 flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
                            {poster.school_logo_url ? (
                                <div className="shrink-0 overflow-hidden rounded-full border-4 border-amber-300 bg-white p-1.5 shadow-lg">
                                    <img
                                        src={poster.school_logo_url}
                                        alt={poster.school.name}
                                        className="h-20 w-20 rounded-full object-contain md:h-24 md:w-24"
                                    />
                                </div>
                            ) : null}
                            <div className="flex-1">
                                <div className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-black tracking-[0.2em] text-amber-200 uppercase">
                                    {poster.school.name}
                                </div>
                                <h2 className="mt-2 text-2xl leading-tight font-black text-white md:text-4xl">
                                    {localizedValue(
                                        poster.language_mode,
                                        poster.title_en,
                                        poster.title_hi,
                                    )}
                                </h2>
                                {poster.subtitle_en || poster.subtitle_hi ? (
                                    <p className="mt-2 text-sm font-semibold text-white/90 md:text-base">
                                        {localizedValue(
                                            poster.language_mode,
                                            poster.subtitle_en,
                                            poster.subtitle_hi,
                                        )}
                                    </p>
                                ) : null}
                            </div>
                        </div>
                    </div>

                    {/* Body Quote / Message Ribbon */}
                    {poster.body_en || poster.body_hi ? (
                        <div
                            className={`mt-4 rounded-[18px] border-2 ${theme.cardBorder} bg-white px-5 py-3.5 text-center text-sm font-bold leading-6 ${theme.accentText} shadow-sm md:text-base`}
                        >
                            {localizedValue(
                                poster.language_mode,
                                poster.body_en,
                                poster.body_hi,
                            )}
                        </div>
                    ) : null}

                    {/* Winners Row */}
                    {validWinners.length > 0 ? (
                        <div className="mt-5">
                            <div
                                className={`mb-3 inline-block rounded-full ${theme.ribbonPrimary} px-5 py-1.5 text-sm font-black text-white shadow`}
                            >
                                {poster.template.name}
                            </div>
                            <div className="grid gap-4 md:grid-cols-3">
                                {validWinners.map(
                                    (winner: any, index: number) => (
                                        <div
                                            key={`winner-card-${index}`}
                                            className={`overflow-hidden rounded-[18px] border-2 ${theme.cardBorder} bg-white shadow-md`}
                                        >
                                            {winner.image_url ? (
                                                <img
                                                    src={winner.image_url}
                                                    alt={winner.name_en}
                                                    className="h-44 w-full object-cover"
                                                />
                                            ) : null}
                                            <div className="bg-[linear-gradient(180deg,#1e293b,#0f172a)] p-4 text-center text-white">
                                                <div className="text-xs font-black tracking-[0.18em] text-amber-300 uppercase">
                                                    {winner.position}
                                                </div>
                                                <div className="mt-1 text-lg font-black">
                                                    {localizedValue(
                                                        poster.language_mode,
                                                        winner.name_en,
                                                        winner.name_hi,
                                                    )}
                                                </div>
                                                {winner.father_name_en ||
                                                winner.father_name_hi ? (
                                                    <div className="mt-1 text-xs text-white/75">
                                                        {localizedValue(
                                                            poster.language_mode,
                                                            winner.father_name_en,
                                                            winner.father_name_hi,
                                                        )}
                                                    </div>
                                                ) : null}
                                                {(winner.percentage ||
                                                    winner.marks) && (
                                                    <div className="mt-2 inline-block rounded-full bg-amber-400 px-3 py-0.5 text-xs font-black text-slate-950">
                                                        {winner.percentage
                                                            ? `${winner.percentage}%`
                                                            : ''}{' '}
                                                        {winner.marks
                                                            ? `• ${winner.marks}`
                                                            : ''}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    ) : null}

                    {/* Hero Student Spotlight */}
                    {poster.details.hero_student?.name_en ||
                    poster.details.hero_student?.name_hi ? (
                        <div
                            className={`mt-5 flex flex-col gap-5 rounded-[20px] border-2 ${theme.cardBorder} bg-white p-5 shadow-md md:flex-row`}
                        >
                            {poster.details.hero_student.image_url ? (
                                <img
                                    src={poster.details.hero_student.image_url}
                                    alt={poster.details.hero_student.name_en}
                                    className="h-56 w-full rounded-[16px] object-cover md:w-48"
                                />
                            ) : null}
                            <div className="flex-1">
                                <div
                                    className={`inline-block rounded-full ${theme.ribbonSecondary} px-4 py-1 text-xs font-black text-white uppercase`}
                                >
                                    {poster.template.name}
                                </div>
                                <div
                                    className={`mt-3 text-2xl font-black ${theme.accentText} md:text-3xl`}
                                >
                                    {localizedValue(
                                        poster.language_mode,
                                        poster.details.hero_student.name_en,
                                        poster.details.hero_student.name_hi,
                                    )}
                                </div>
                                {poster.details.hero_student.class_name_en ||
                                poster.details.hero_student.class_name_hi ? (
                                    <div className="mt-1 text-sm font-semibold text-slate-600">
                                        {localizedValue(
                                            poster.language_mode,
                                            poster.details.hero_student
                                                .class_name_en,
                                            poster.details.hero_student
                                                .class_name_hi,
                                        )}
                                    </div>
                                ) : null}
                                {(poster.details.hero_student.percentage ||
                                    poster.details.hero_student.marks) && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {poster.details.hero_student
                                            .percentage && (
                                            <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-slate-950">
                                                {
                                                    poster.details.hero_student
                                                        .percentage
                                                }
                                                %
                                            </span>
                                        )}
                                        {poster.details.hero_student.marks && (
                                            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-black text-white">
                                                {
                                                    poster.details.hero_student
                                                        .marks
                                                }
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : null}

                    {/* Schedule Ribbon */}
                    {hasSchedule ? (
                        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-[18px] border-2 border-amber-300 bg-[#fef3c7] px-4 py-3 text-sm font-bold text-slate-900">
                            {poster.details.schedule_date && (
                                <span className="rounded-full bg-red-700 px-3 py-1 text-white">
                                    दिनांक: {poster.details.schedule_date}
                                </span>
                            )}
                            {poster.details.schedule_time && (
                                <span className="rounded-full bg-slate-900 px-3 py-1 text-white">
                                    समय: {poster.details.schedule_time}
                                </span>
                            )}
                            {(poster.details.venue_en ||
                                poster.details.venue_hi) && (
                                <span>
                                    {localizedValue(
                                        poster.language_mode,
                                        poster.details.venue_en,
                                        poster.details.venue_hi,
                                    )}
                                </span>
                            )}
                            {(poster.details.audience_en ||
                                poster.details.audience_hi) && (
                                <span>
                                    {localizedValue(
                                        poster.language_mode,
                                        poster.details.audience_en,
                                        poster.details.audience_hi,
                                    )}
                                </span>
                            )}
                        </div>
                    ) : null}

                    {/* Structured Info Cards (Stats, Highlights, Honour Roll, Bullets) */}
                    {listSections.length > 0 ? (
                        <div className="mt-5 grid gap-4 md:grid-cols-2">
                            {listSections.map((section, sIdx) => (
                                <div
                                    key={section.title}
                                    className={`overflow-hidden rounded-[18px] border-2 ${theme.cardBorder} bg-white shadow-sm`}
                                >
                                    <div
                                        className={`${theme.cardHeader} px-4 py-2.5 text-center text-sm font-black tracking-wide uppercase`}
                                    >
                                        {section.title}
                                    </div>
                                    <div className="space-y-2 p-3.5">
                                        {section.items.map(
                                            (item: string, idx: number) => (
                                                <div
                                                    key={`${section.title}-${idx}`}
                                                    className={`${theme.pillColors[(sIdx + idx) % theme.pillColors.length]} rounded-xl px-3.5 py-2 text-center text-sm font-bold text-white shadow-sm`}
                                                >
                                                    {item}
                                                </div>
                                            ),
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : null}

                    {/* Footer Banner */}
                    <div
                        className={`mt-5 rounded-[14px] ${theme.footerBg} px-4 py-3 text-center text-sm font-black text-white shadow-md md:text-base`}
                    >
                        {poster.school.name} • {poster.template.name}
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
