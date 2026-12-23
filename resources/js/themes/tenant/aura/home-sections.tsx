import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Bell,
    Building2,
    CheckCircle2,
    Globe,
    Layers3,
    Sparkles,
} from 'lucide-react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import { useWebsiteLanguage } from '@/components/school/website-language';
import {
    programDescription,
    programTitle,
    schoolAnnouncements,
    schoolHighlights,
    schoolLocation,
    schoolPrincipal,
    schoolShortName,
    schoolSlogan,
    statLabel,
} from '@/components/school/website-localized';
import type { TenantThemeHomeSectionsProps } from '../types';

const STAT_ICONS = [Building2, Globe, Sparkles, Layers3];

export default function AuraThemeHomeSections({
    school,
    sections,
    page,
    links,
    authenticated,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const highlights = schoolHighlights(sections, language);
    const announcements = schoolAnnouncements(sections, language);
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const academicsHref =
        page.nav.find((item) => item.key === 'Academics')?.href ?? links.login;

    return (
        <div className="space-y-14">
            {/* 1. Stats Band */}
            {sections.stats.length > 0 ? (
                <section className="rounded-3xl border border-[#e7e3f0] bg-[#f4f2f8] p-5 sm:p-8">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {sections.stats.map((item, idx) => {
                            const Icon = STAT_ICONS[idx % STAT_ICONS.length];

                            return (
                                <div
                                    key={item.label_en}
                                    className="aura-stat-card"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#f5ebfc] text-[#6e00b3]">
                                            <Icon className="size-5" />
                                        </span>
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfee] bg-[#f3f1f7] px-2.5 py-1 text-[11px] font-bold tracking-[0.06em] text-[#4a4557] uppercase">
                                            <span className="size-1.5 rounded-full bg-[#05a357]" />
                                            Live
                                        </span>
                                    </div>
                                    <div className="aura-display mt-5 text-3xl font-bold text-black tabular-nums sm:text-4xl">
                                        {item.value}
                                    </div>
                                    <div className="mt-1.5 text-sm font-medium text-[#52525b]">
                                        {statLabel(item, language)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            ) : null}

            {/* 2. 3D Programs & Highlights Grid */}
            {sections.programs.length > 0 ? (
                <section>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="aura-kicker mb-2">
                                {translateWebsiteText(
                                    language,
                                    'Academic Programs',
                                    'शैक्षणिक कार्यक्रम',
                                )}
                            </div>
                            <h2 className="aura-display text-2xl font-bold text-black sm:text-4xl">
                                {translateWebsiteText(
                                    language,
                                    'Built for student growth at every stage.',
                                    'हर स्तर पर विद्यार्थियों के विकास के लिए।',
                                )}
                            </h2>
                        </div>
                        <Link
                            href={academicsHref}
                            className="w-fit border-b border-[#d4d4d8] pb-1 text-sm font-semibold text-black transition hover:border-[#6e00b3] hover:text-[#6e00b3]"
                        >
                            {translateWebsiteText(
                                language,
                                'Explore academics',
                                'शैक्षणिक विवरण देखें',
                            )}
                        </Link>
                    </div>

                    <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {sections.programs.map((program, idx) => (
                            <article
                                key={program.title_en}
                                className="aura-cap-card"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#0a0a0d] text-white shadow-md">
                                        <Layers3 className="size-5" />
                                    </span>
                                    <span className="rounded-full border border-[#6e00b3]/20 bg-[#f5ebfc] px-3 py-1 text-[11px] font-bold tracking-[0.06em] text-[#6e00b3] uppercase">
                                        0{idx + 1}
                                    </span>
                                </div>
                                <h3 className="aura-display mt-5 text-lg font-bold text-black">
                                    {programTitle(program, language)}
                                </h3>
                                <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#52525b]">
                                    {programDescription(program, language)}
                                </p>
                                <div className="mt-auto pt-5">
                                    <Link
                                        href={academicsHref}
                                        className="inline-flex items-center gap-1.5 text-sm font-bold text-black transition hover:text-[#6e00b3]"
                                    >
                                        <span>
                                            {translateWebsiteText(
                                                language,
                                                'Learn more',
                                                'अधिक जानें',
                                            )}
                                        </span>
                                        <ArrowRight className="size-4" />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            ) : null}

            {/* 3. Dark Band Campus Profile & Announcements */}
            <section className="aura-dark-band rounded-[26px] p-6 sm:p-10 lg:p-12">
                <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
                    <div className="min-w-0">
                        <div className="aura-kicker aura-kicker-dark mb-3">
                            {schoolSlogan(school, language) ||
                                schoolShortName(school, language)}
                        </div>
                        <h2 className="aura-display text-2xl font-bold text-white sm:text-4xl">
                            {translateWebsiteText(
                                language,
                                'Campus highlights & live notices.',
                                'विद्यालय की विशेषताएं और ताज़ा सूचनाएं।',
                            )}
                        </h2>
                        {highlights.length > 0 ? (
                            <div className="mt-6 grid gap-3 sm:grid-cols-2">
                                {highlights.slice(0, 4).map((item) => (
                                    <div
                                        key={item}
                                        className="flex items-start gap-2.5 rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-[#e4e1ed]"
                                    >
                                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#d7a6ff]" />
                                        <span>{item}</span>
                                    </div>
                                ))}
                            </div>
                        ) : null}

                        <div className="mt-7 flex flex-wrap gap-3">
                            <Link
                                href={
                                    authenticated
                                        ? links.dashboard
                                        : admissionsHref
                                }
                                className="aura-btn aura-btn-brand px-6 py-3 text-sm"
                            >
                                <span>
                                    {translateWebsiteText(
                                        language,
                                        'Admissions & Portal',
                                        'प्रवेश एवं पोर्टल',
                                    )}
                                </span>
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    </div>

                    <div className="min-w-0 rounded-2xl border border-white/14 bg-white/[0.05] p-6 backdrop-blur-md">
                        <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-4">
                            <div className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-[#d7a6ff] uppercase">
                                <Bell className="size-4" />
                                {translateWebsiteText(
                                    language,
                                    'Notice Board',
                                    'सूचना पट्ट',
                                )}
                            </div>
                            <span className="text-xs text-[#b4b0c2]">
                                {schoolLocation(school, language)}
                            </span>
                        </div>

                        <div className="mt-4 space-y-3">
                            {announcements.slice(0, 3).map((item) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white/90"
                                >
                                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#05a357]" />
                                    <span className="break-words">{item}</span>
                                </div>
                            ))}
                        </div>

                        {schoolPrincipal(school, language) ? (
                            <div className="mt-5 border-t border-white/12 pt-4 text-xs text-[#b4b0c2]">
                                {translateWebsiteText(
                                    language,
                                    'Principal:',
                                    'प्रधानाचार्य:',
                                )}{' '}
                                <strong className="text-white">
                                    {schoolPrincipal(school, language)}
                                </strong>
                            </div>
                        ) : null}
                    </div>
                </div>
            </section>
        </div>
    );
}
