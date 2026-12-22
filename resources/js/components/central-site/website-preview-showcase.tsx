import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Bell,
    Calendar,
    CheckCircle2,
    FileText,
    Globe,
    Lock,
    MapPin,
    Pause,
    Play,
    ShieldCheck,
} from 'lucide-react';
import * as React from 'react';
import { OptimizedPicture } from '@/components/central-site/motion-primitives';
import { cn } from '@/lib/utils';

type PreviewThemeKey = 'violet' | 'obsidian' | 'emerald';
type PreviewViewKey = 'home' | 'admissions' | 'notices';

type ThemePreset = {
    key: PreviewThemeKey;
    label: string;
    primary: string;
    soft: string;
    swatch: string;
    domain: string;
    schoolName: string;
    board: string;
    location: string;
    eta: string;
};

const THEME_PRESETS: ThemePreset[] = [
    {
        key: 'violet',
        label: 'Royal Violet',
        primary: '#6e00b3',
        soft: '#f5ebfc',
        swatch: '#7e12d4',
        domain: 'sunriseacademy.in',
        schoolName: 'Sunrise Public Academy',
        board: 'CBSE Affiliated',
        location: 'Jaipur, Rajasthan',
        eta: 'Live in 3 days',
    },
    {
        key: 'obsidian',
        label: 'Obsidian',
        primary: '#0a0a0d',
        soft: '#f3f3f5',
        swatch: '#1f1f26',
        domain: 'riverdalehigh.edu.in',
        schoolName: 'Riverdale Academy',
        board: 'ICSE Curriculum',
        location: 'Jodhpur, Rajasthan',
        eta: 'Live in 4 days',
    },
    {
        key: 'emerald',
        label: 'Emerald',
        primary: '#05a357',
        soft: '#e6f5ed',
        swatch: '#05a357',
        domain: 'greenvalleyschool.in',
        schoolName: 'Green Valley Sr. Sec.',
        board: 'RBSE Senior Secondary',
        location: 'Udaipur, Rajasthan',
        eta: 'Live in 3 days',
    },
];

const PREVIEW_VIEWS: Array<{ key: PreviewViewKey; label: string }> = [
    { key: 'home', label: 'Homepage' },
    { key: 'admissions', label: 'Admissions' },
    { key: 'notices', label: 'Notices' },
];

const LAUNCH_STEPS = ['Domain DNS', 'Isolated DB', 'Theme Setup', 'SSL Live'];

export default function WebsitePreviewShowcase() {
    const [themeKey, setThemeKey] = React.useState<PreviewThemeKey>('violet');
    const [viewKey, setViewKey] = React.useState<PreviewViewKey>('home');
    const [autoPlay, setAutoPlay] = React.useState(true);

    React.useEffect(() => {
        if (!autoPlay) {
            return;
        }

        if (
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const timer = window.setInterval(() => {
            setViewKey((current) => {
                const idx = PREVIEW_VIEWS.findIndex((v) => v.key === current);

                return PREVIEW_VIEWS[(idx + 1) % PREVIEW_VIEWS.length].key;
            });
        }, 4200);

        return () => window.clearInterval(timer);
    }, [autoPlay]);

    const activeTheme =
        THEME_PRESETS.find((preset) => preset.key === themeKey) ??
        THEME_PRESETS[0];

    const viewIndex = PREVIEW_VIEWS.findIndex((v) => v.key === viewKey);
    const routePercent = viewIndex === 0 ? 100 : viewIndex === 1 ? 68 : 84;

    return (
        <div
            className="grid items-center gap-8 lg:grid-cols-[0.42fr_0.58fr] lg:gap-10"
            onMouseEnter={() => setAutoPlay(false)}
            onMouseLeave={() => setAutoPlay(true)}
        >
            {/* Left Compact Controls Column */}
            <div className="flex flex-col">
                <div className="flex items-center justify-between gap-3">
                    <div className="ub-kicker ub-kicker-dark">
                        Interactive Preview
                    </div>
                    <button
                        type="button"
                        onClick={() => setAutoPlay((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold text-white/80 transition hover:border-white/30 hover:text-white"
                        aria-label={
                            autoPlay
                                ? 'Pause auto preview'
                                : 'Play auto preview'
                        }
                    >
                        {autoPlay ? (
                            <Pause className="size-3" />
                        ) : (
                            <Play className="size-3" />
                        )}
                        {autoPlay ? 'Auto' : 'Paused'}
                    </button>
                </div>

                <h2 className="ub-section-title ub-section-title-light mt-3 !text-[clamp(1.7rem,2.6vw,2.35rem)]">
                    Preview your live school website.
                </h2>
                <p className="mt-3 text-[14.5px] leading-relaxed text-[#b8b3c4]">
                    Switch pages and brand palettes to see how parents browse
                    admissions, circulars, and results on your own domain.
                </p>

                {/* Page Switcher Pills */}
                <div
                    role="tablist"
                    aria-label="Preview school website page"
                    className="mt-6 flex flex-wrap items-center gap-2"
                >
                    {PREVIEW_VIEWS.map((view) => (
                        <button
                            key={view.key}
                            id={`preview-tab-${view.key}`}
                            type="button"
                            role="tab"
                            aria-selected={viewKey === view.key}
                            onClick={() => {
                                setViewKey(view.key);
                                setAutoPlay(false);
                            }}
                            className={cn(
                                'ub-pill-tab',
                                viewKey === view.key && 'is-active',
                            )}
                        >
                            {view.label}
                        </button>
                    ))}
                </div>

                {/* Theme Swatches */}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                    <span className="text-[11px] font-semibold tracking-[0.1em] text-[#9b96aa] uppercase">
                        Theme
                    </span>
                    <div className="flex items-center gap-2">
                        {THEME_PRESETS.map((preset) => (
                            <button
                                key={preset.key}
                                id={`preview-theme-${preset.key}`}
                                type="button"
                                aria-label={`Switch preview to ${preset.label}`}
                                aria-pressed={themeKey === preset.key}
                                onClick={() => setThemeKey(preset.key)}
                                className={cn(
                                    'ub-swatch',
                                    themeKey === preset.key && 'is-active',
                                )}
                                title={preset.label}
                            >
                                <span
                                    className="block size-full rounded-full border border-white/30"
                                    style={{ backgroundColor: preset.swatch }}
                                />
                            </button>
                        ))}
                    </div>
                    <span className="text-[13px] font-semibold text-white">
                        {activeTheme.label}
                    </span>
                </div>

                {/* Compact Live Launch Rail */}
                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-2 font-semibold text-white">
                            <span className="ub-live-dot" aria-hidden="true" />
                            {activeTheme.domain}
                        </span>
                        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#e9d5ff]">
                            {activeTheme.eta}
                        </span>
                    </div>
                    <div className="ub-showcase-progress mt-3">
                        <span
                            style={{
                                width: `${routePercent}%`,
                                background:
                                    themeKey === 'obsidian'
                                        ? '#ffffff'
                                        : `linear-gradient(90deg, ${activeTheme.primary}, #c074ff)`,
                            }}
                        />
                    </div>
                    <div className="mt-2.5 grid grid-cols-4 gap-1 text-[10.5px] font-medium text-[#9f9aaf]">
                        {LAUNCH_STEPS.map((label, idx) => (
                            <span
                                key={label}
                                className={cn(
                                    'truncate',
                                    idx * 28 <= routePercent && 'text-white/90',
                                )}
                            >
                                {label}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="mt-5 flex items-center gap-4">
                    <Link
                        href="/school-website-request"
                        className="ub-btn ub-btn-white ub-btn-pill"
                    >
                        Request this style
                        <ArrowRight className="size-3.5" />
                    </Link>
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#b4b0c2]">
                        <ShieldCheck className="size-3.5 text-[#3fd284]" />
                        SSL + isolated DB
                    </span>
                </div>
            </div>

            {/* Right Compact Animated Browser Frame */}
            <div className="ub-browser-frame">
                {/* Browser Chrome */}
                <div className="flex items-center justify-between gap-3 border-b border-[#e5e5e8] bg-[#f5f5f7] px-4 py-2.5">
                    <div
                        className="hidden items-center gap-1.5 sm:flex"
                        aria-hidden="true"
                    >
                        <span className="size-2.5 rounded-full bg-[#d1d1d6]" />
                        <span className="size-2.5 rounded-full bg-[#d1d1d6]" />
                        <span className="size-2.5 rounded-full bg-[#d1d1d6]" />
                    </div>
                    <div className="mx-auto inline-flex max-w-full items-center gap-1.5 truncate rounded-full border border-[#e4e4e7] bg-white px-3.5 py-1 text-[11.5px] font-medium text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.04)] sm:mx-0">
                        <Lock className="size-3 shrink-0 text-[#05a357]" />
                        <span className="truncate">
                            https://{activeTheme.domain}
                            {viewKey === 'home' ? '/' : `/${viewKey}`}
                        </span>
                    </div>
                    <div className="hidden items-center gap-1 text-[10.5px] font-semibold tracking-[0.08em] text-[#52525b] uppercase sm:flex">
                        <Globe className="size-3" />
                        <span>Live</span>
                    </div>
                </div>

                {/* Inner Mini Tenant Header */}
                <div className="bg-white text-black">
                    <div className="flex items-center justify-between gap-3 border-b border-[#ececef] px-5 py-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                            <span
                                className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white transition-colors duration-300"
                                style={{ backgroundColor: activeTheme.primary }}
                            >
                                {activeTheme.schoolName
                                    .split(' ')
                                    .map((word) => word[0])
                                    .slice(0, 2)
                                    .join('')}
                            </span>
                            <div className="min-w-0">
                                <div className="truncate text-[12.5px] leading-tight font-bold text-black">
                                    {activeTheme.schoolName}
                                </div>
                                <div className="truncate text-[10.5px] text-[#52525b]">
                                    {activeTheme.board} · {activeTheme.location}
                                </div>
                            </div>
                        </div>

                        <div className="hidden items-center gap-4 text-[11.5px] font-medium text-[#52525b] xl:flex">
                            <span>About</span>
                            <span>Academics</span>
                            <span>Gallery</span>
                            <span>Contact</span>
                        </div>

                        <span
                            className="inline-flex shrink-0 items-center rounded-full px-3 py-1 text-[11px] font-semibold text-white transition-colors duration-300"
                            style={{ backgroundColor: activeTheme.primary }}
                        >
                            Parent portal
                        </span>
                    </div>

                    {/* Fixed Compact Content Viewport */}
                    <div
                        key={`${viewKey}-${themeKey}`}
                        className="ub-view-fade min-h-[275px] px-5 py-5 sm:min-h-[290px] sm:px-6 sm:py-6"
                    >
                        {viewKey === 'home' ? (
                            <div className="grid items-center gap-5 sm:grid-cols-[1.08fr_0.92fr]">
                                <div>
                                    <span
                                        className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold tracking-[0.06em] uppercase"
                                        style={{
                                            backgroundColor: activeTheme.soft,
                                            color: activeTheme.primary,
                                        }}
                                    >
                                        Admissions open 2026–27
                                    </span>
                                    <h3 className="mt-3 font-[DM_Sans] text-[1.4rem] leading-[1.12] font-bold tracking-[-0.03em] text-black sm:text-[1.58rem]">
                                        Built for focused learning and strong
                                        results.
                                    </h3>
                                    <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#52525b]">
                                        Board results, digital notice boards,
                                        gallery, and online inquiry — ready for
                                        every parent phone.
                                    </p>
                                    <div className="mt-4 flex flex-wrap items-center gap-2">
                                        <span
                                            className="inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-[11.5px] font-semibold text-white"
                                            style={{
                                                backgroundColor:
                                                    activeTheme.primary,
                                            }}
                                        >
                                            Apply now
                                            <ArrowRight className="size-3" />
                                        </span>
                                        <span className="inline-flex items-center rounded-lg bg-[#f3f3f5] px-3.5 py-2 text-[11.5px] font-semibold text-black">
                                            Prospectus
                                        </span>
                                    </div>
                                    <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#ececef] pt-3.5">
                                        {[
                                            { val: '98.4%', lbl: 'Pass rate' },
                                            { val: '1,240+', lbl: 'Students' },
                                            { val: '48', lbl: 'Faculty' },
                                        ].map((metric) => (
                                            <div key={metric.lbl}>
                                                <div className="font-[DM_Sans] text-[16px] font-bold text-black">
                                                    {metric.val}
                                                </div>
                                                <div className="text-[10.5px] text-[#52525b]">
                                                    {metric.lbl}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-xl border border-[#ececef] bg-[#f3f3f5]">
                                    <OptimizedPicture
                                        baseName="campus-hero"
                                        alt={`${activeTheme.schoolName} campus`}
                                        width={1152}
                                        height={864}
                                        sizes="(max-width: 1024px) 100vw, 34vw"
                                        className="aspect-[4/3] w-full object-cover"
                                    />
                                    <div className="flex items-center justify-between px-3 py-2 text-[11px]">
                                        <span className="inline-flex items-center gap-1 font-medium text-[#52525b]">
                                            <MapPin className="size-3 text-black" />
                                            {activeTheme.location}
                                        </span>
                                        <span className="font-semibold text-black">
                                            Tour →
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : viewKey === 'admissions' ? (
                            <div className="grid items-center gap-4 sm:grid-cols-[0.86fr_1.14fr]">
                                <div className="overflow-hidden rounded-xl border border-[#ececef] bg-[#f3f3f5]">
                                    <OptimizedPicture
                                        baseName="campus-library"
                                        alt="School library"
                                        width={1120}
                                        height={630}
                                        sizes="(max-width: 1024px) 100vw, 30vw"
                                        className="aspect-[16/10] w-full object-cover"
                                    />
                                    <div className="p-3">
                                        <span
                                            className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                                            style={{
                                                backgroundColor:
                                                    activeTheme.soft,
                                                color: activeTheme.primary,
                                            }}
                                        >
                                            Session 2026–27
                                        </span>
                                        <div className="mt-1.5 text-[13px] font-bold text-black">
                                            Nursery to Grade XI
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2.5">
                                    {[
                                        {
                                            title: '01 · Online inquiry form',
                                            detail: 'Parents submit student details from mobile in under 2 minutes.',
                                        },
                                        {
                                            title: '02 · Document checklist',
                                            detail: 'Birth certificate, TC, and photo checklist built right in.',
                                        },
                                        {
                                            title: '03 · Office confirmation',
                                            detail: 'Staff track every lead inside the isolated school dashboard.',
                                        },
                                    ].map((step) => (
                                        <div
                                            key={step.title}
                                            className="flex items-start gap-2.5 rounded-xl bg-[#f4f4f6] px-3.5 py-2.5"
                                        >
                                            <CheckCircle2
                                                className="mt-0.5 size-4 shrink-0"
                                                style={{
                                                    color: activeTheme.primary,
                                                }}
                                            />
                                            <div>
                                                <div className="text-[12.5px] font-bold text-black">
                                                    {step.title}
                                                </div>
                                                <p className="mt-0.5 text-[11.5px] text-[#52525b]">
                                                    {step.detail}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="flex items-center justify-between gap-3 border-b border-[#ececef] pb-3">
                                    <div>
                                        <h3 className="font-[DM_Sans] text-[1.15rem] font-bold text-black">
                                            Official Notice Board
                                        </h3>
                                        <p className="text-[11.5px] text-[#52525b]">
                                            Exam schedules, holidays, and
                                            circulars published live.
                                        </p>
                                    </div>
                                    <span
                                        className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-semibold"
                                        style={{
                                            backgroundColor: activeTheme.soft,
                                            color: activeTheme.primary,
                                        }}
                                    >
                                        <Bell className="size-3" />
                                        Updated today
                                    </span>
                                </div>
                                <div className="mt-3.5 grid gap-2.5 sm:grid-cols-3">
                                    {[
                                        {
                                            tag: 'Exam',
                                            date: '18 Dec',
                                            title: 'Half-Yearly Practical Slots (IX–XII)',
                                            desc: 'Updated lab batches and roll-number schedule.',
                                        },
                                        {
                                            tag: 'Admission',
                                            date: '14 Dec',
                                            title: 'Session 2026–27 Fee Structure',
                                            desc: 'Online forms open for Nursery to Grade XI.',
                                        },
                                        {
                                            tag: 'Award',
                                            date: '09 Dec',
                                            title: 'District Science Fair — 1st Place',
                                            desc: 'Grade X robotics team won top honours.',
                                        },
                                    ].map((notice) => (
                                        <div
                                            key={notice.title}
                                            className="rounded-xl bg-[#f4f4f6] p-3.5"
                                        >
                                            <div className="flex items-center justify-between text-[10.5px] font-semibold">
                                                <span
                                                    style={{
                                                        color: activeTheme.primary,
                                                    }}
                                                >
                                                    {notice.tag}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-[#52525b]">
                                                    <Calendar className="size-2.5" />
                                                    {notice.date}
                                                </span>
                                            </div>
                                            <div className="mt-2 text-[12.5px] leading-snug font-bold text-black">
                                                {notice.title}
                                            </div>
                                            <p className="mt-1 text-[11px] leading-relaxed text-[#52525b]">
                                                {notice.desc}
                                            </p>
                                            <div className="mt-2.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-black">
                                                <FileText className="size-3" />
                                                PDF circular
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
