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
    routeStep: number;
};

const THEME_PRESETS: ThemePreset[] = [
    {
        key: 'violet',
        label: 'Royal Violet',
        primary: '#6e00b3',
        soft: '#f5ebfc',
        swatch: '#6e00b3',
        domain: 'sunriseacademy.in',
        schoolName: 'Sunrise Public Academy',
        board: 'CBSE Affiliated',
        location: 'Jaipur, Rajasthan',
        eta: 'Live in 3 days',
        routeStep: 3,
    },
    {
        key: 'obsidian',
        label: 'Obsidian Black',
        primary: '#0a0a0d',
        soft: '#f4f3f7',
        swatch: '#0a0a0d',
        domain: 'riverdalehigh.edu.in',
        schoolName: 'Riverdale Academy',
        board: 'ICSE Curriculum',
        location: 'Jodhpur, Rajasthan',
        eta: 'Live in 5 days',
        routeStep: 3,
    },
    {
        key: 'emerald',
        label: 'Transit Emerald',
        primary: '#05a357',
        soft: '#e6f5ed',
        swatch: '#05a357',
        domain: 'greenvalleyschool.in',
        schoolName: 'Green Valley Sr. Sec.',
        board: 'RBSE Senior Secondary',
        location: 'Udaipur, Rajasthan',
        eta: 'Live in 4 days',
        routeStep: 2,
    },
];

const PREVIEW_VIEWS: Array<{ key: PreviewViewKey; label: string }> = [
    { key: 'home', label: 'Homepage' },
    { key: 'admissions', label: 'Admissions' },
    { key: 'notices', label: 'Notice Board' },
];

const ROUTE_NODES = [
    { step: '01', label: 'Domain verified' },
    { step: '02', label: 'Isolated database' },
    { step: '03', label: 'Theme published' },
    { step: '04', label: 'Campus live' },
];

export default function WebsitePreviewShowcase() {
    const [themeKey, setThemeKey] = React.useState<PreviewThemeKey>('violet');
    const [viewKey, setViewKey] = React.useState<PreviewViewKey>('home');

    const activeTheme =
        THEME_PRESETS.find((preset) => preset.key === themeKey) ??
        THEME_PRESETS[0];

    const routePercent =
        viewKey === 'home' ? 100 : viewKey === 'admissions' ? 66 : 82;

    return (
        <div>
            {/* Live Route Progress Strip */}
            <div className="mb-8 rounded-xl border border-[#242424] bg-[#111111] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5 text-[13px] font-medium text-white">
                        <span className="ub-live-dot" aria-hidden="true" />
                        <span>Launch simulator · {activeTheme.domain}</span>
                    </div>
                    <span className="rounded-full bg-[#242424] px-3 py-1 text-[12px] font-semibold text-white">
                        {activeTheme.eta}
                    </span>
                </div>

                <div className="relative mt-6">
                    <div className="h-[2px] w-full bg-[#2c2c2c]">
                        <div
                            className="h-full transition-all duration-500 ease-out"
                            style={{
                                width: `${routePercent}%`,
                                backgroundColor:
                                    themeKey === 'obsidian'
                                        ? '#ffffff'
                                        : activeTheme.primary,
                            }}
                        />
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {ROUTE_NODES.map((node, index) => {
                            const active = index * 33 <= routePercent;

                            return (
                                <div
                                    key={node.step}
                                    className="flex items-center gap-2.5"
                                >
                                    <span
                                        className={cn(
                                            'inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-colors duration-300',
                                            active
                                                ? 'bg-white text-black'
                                                : 'bg-[#262626] text-[#888888]',
                                        )}
                                    >
                                        {node.step}
                                    </span>
                                    <span
                                        className={cn(
                                            'text-[12.5px] font-medium transition-colors duration-300',
                                            active
                                                ? 'text-white'
                                                : 'text-[#757575]',
                                        )}
                                    >
                                        {node.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div
                    role="tablist"
                    aria-label="Preview school website page"
                    className="flex flex-wrap items-center gap-2"
                >
                    {PREVIEW_VIEWS.map((view) => (
                        <button
                            key={view.key}
                            id={`preview-tab-${view.key}`}
                            type="button"
                            role="tab"
                            aria-selected={viewKey === view.key}
                            onClick={() => setViewKey(view.key)}
                            className={cn(
                                'ub-pill-tab',
                                viewKey === view.key && 'is-active',
                            )}
                        >
                            {view.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <span className="text-[12px] font-semibold tracking-[0.08em] text-[#afafaf] uppercase">
                        Accent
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
                                    className="block size-full rounded-full border border-white/25"
                                    style={{ backgroundColor: preset.swatch }}
                                />
                            </button>
                        ))}
                    </div>
                    <span className="text-[13.5px] font-medium text-white">
                        {activeTheme.label}
                    </span>
                </div>
            </div>

            {/* High-Contrast Browser Mockup */}
            <div className="ub-browser-frame">
                <div className="flex items-center justify-between gap-4 border-b border-[#e2e2e2] bg-[#f6f6f6] px-4 py-3 sm:px-6">
                    <div
                        className="hidden items-center gap-1.5 sm:flex"
                        aria-hidden="true"
                    >
                        <span className="size-2.5 rounded-full bg-[#cccccc]" />
                        <span className="size-2.5 rounded-full bg-[#cccccc]" />
                        <span className="size-2.5 rounded-full bg-[#cccccc]" />
                    </div>
                    <div className="mx-auto inline-flex max-w-full items-center gap-2 truncate rounded-full bg-white px-4 py-1.5 text-[12px] font-medium text-[#111111] shadow-[0_1px_2px_rgba(0,0,0,0.06)] sm:mx-0">
                        <Lock className="size-3 shrink-0 text-[#05a357]" />
                        <span className="truncate">
                            https://{activeTheme.domain}
                            {viewKey === 'home' ? '/' : `/${viewKey}`}
                        </span>
                    </div>
                    <div className="hidden items-center gap-1.5 text-[11px] font-semibold tracking-[0.08em] text-[#545454] uppercase sm:flex">
                        <Globe className="size-3.5" />
                        <span>Preview</span>
                    </div>
                </div>

                {/* Inner Tenant Website */}
                <div className="bg-white text-black">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e2e2] px-5 py-4 sm:px-8">
                        <div className="flex items-center gap-3">
                            <span
                                className="inline-flex size-8 items-center justify-center rounded-md text-[11px] font-bold text-white transition-colors duration-300"
                                style={{ backgroundColor: activeTheme.primary }}
                            >
                                {activeTheme.schoolName
                                    .split(' ')
                                    .map((word) => word[0])
                                    .slice(0, 2)
                                    .join('')}
                            </span>
                            <div>
                                <div className="text-[13.5px] leading-tight font-bold text-black">
                                    {activeTheme.schoolName}
                                </div>
                                <div className="text-[11px] text-[#545454]">
                                    {activeTheme.board} · {activeTheme.location}
                                </div>
                            </div>
                        </div>

                        <div className="hidden items-center gap-5 text-[12.5px] font-medium text-[#545454] md:flex">
                            <span>About</span>
                            <span>Academics</span>
                            <span>Facilities</span>
                            <span>Gallery</span>
                            <span>Contact</span>
                        </div>

                        <span
                            className="inline-flex items-center rounded-full px-4 py-1.5 text-[11.5px] font-semibold text-white transition-colors duration-300"
                            style={{ backgroundColor: activeTheme.primary }}
                        >
                            Parent portal
                        </span>
                    </div>

                    <div
                        key={`${viewKey}-${themeKey}`}
                        className="ub-view-fade"
                    >
                        {viewKey === 'home' ? (
                            <div className="grid gap-8 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[1.06fr_0.94fr] lg:items-center">
                                <div>
                                    <span
                                        className="inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase"
                                        style={{
                                            backgroundColor: activeTheme.soft,
                                            color: activeTheme.primary,
                                        }}
                                    >
                                        Admissions open 2026–27
                                    </span>
                                    <h3 className="mt-4 font-[DM_Sans] text-[1.8rem] leading-[1.08] font-bold tracking-[-0.03em] text-black sm:text-[2.2rem]">
                                        Built for focused learning and confident
                                        futures.
                                    </h3>
                                    <p className="mt-3.5 max-w-md text-[14px] leading-relaxed text-[#545454]">
                                        A clean, fast-loading campus website
                                        with board results, digital notice
                                        boards, event galleries, and instant
                                        parent portal access.
                                    </p>
                                    <div className="mt-6 flex flex-wrap items-center gap-3">
                                        <span
                                            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-[12.5px] font-semibold text-white transition-colors duration-300"
                                            style={{
                                                backgroundColor:
                                                    activeTheme.primary,
                                            }}
                                        >
                                            Apply now
                                            <ArrowRight className="size-3.5" />
                                        </span>
                                        <span className="inline-flex items-center rounded-lg bg-[#f3f3f3] px-4 py-2.5 text-[12.5px] font-semibold text-black">
                                            Download prospectus
                                        </span>
                                    </div>

                                    <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#e2e2e2] pt-5">
                                        <div>
                                            <div className="font-[DM_Sans] text-xl font-bold text-black">
                                                98.4%
                                            </div>
                                            <div className="text-[11px] text-[#545454]">
                                                Board pass rate
                                            </div>
                                        </div>
                                        <div>
                                            <div className="font-[DM_Sans] text-xl font-bold text-black">
                                                1,240+
                                            </div>
                                            <div className="text-[11px] text-[#545454]">
                                                Students
                                            </div>
                                        </div>
                                        <div>
                                            <div className="font-[DM_Sans] text-xl font-bold text-black">
                                                48
                                            </div>
                                            <div className="text-[11px] text-[#545454]">
                                                Faculty
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-xl bg-[#f3f3f3]">
                                    <OptimizedPicture
                                        baseName="campus-hero"
                                        alt={`${activeTheme.schoolName} campus`}
                                        width={1152}
                                        height={864}
                                        sizes="(max-width: 1024px) 100vw, 44vw"
                                        className="aspect-[4/3] w-full object-cover"
                                    />
                                    <div className="flex items-center justify-between px-4 py-3 text-[12px]">
                                        <span className="inline-flex items-center gap-1.5 font-medium text-[#545454]">
                                            <MapPin className="size-3.5 text-black" />
                                            {activeTheme.location}
                                        </span>
                                        <span className="font-semibold text-black">
                                            Campus tour →
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : viewKey === 'admissions' ? (
                            <div className="grid gap-6 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[0.9fr_1.1fr]">
                                <div>
                                    <span
                                        className="inline-flex rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.06em] uppercase"
                                        style={{
                                            backgroundColor: activeTheme.soft,
                                            color: activeTheme.primary,
                                        }}
                                    >
                                        Session 2026–27
                                    </span>
                                    <h3 className="mt-4 font-[DM_Sans] text-2xl font-bold tracking-[-0.03em] text-black">
                                        Direct online admissions without
                                        paperwork bottlenecks.
                                    </h3>
                                    <div className="mt-5 overflow-hidden rounded-xl bg-[#f3f3f3]">
                                        <OptimizedPicture
                                            baseName="campus-library"
                                            alt="School library interior"
                                            width={1120}
                                            height={630}
                                            sizes="(max-width: 1024px) 100vw, 40vw"
                                            className="aspect-[16/9] w-full object-cover"
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-3">
                                    {[
                                        {
                                            title: '01 · Online inquiry form',
                                            detail: 'Parents submit student details and preferred class straight from their phone.',
                                        },
                                        {
                                            title: '02 · Document checklist',
                                            detail: 'Clear list for birth certificate, transfer certificate, and photographs.',
                                        },
                                        {
                                            title: '03 · Office review & confirmation',
                                            detail: 'Staff track every lead inside the school’s isolated admin dashboard.',
                                        },
                                    ].map((item) => (
                                        <div
                                            key={item.title}
                                            className="flex items-start gap-3 rounded-xl bg-[#f3f3f3] p-4"
                                        >
                                            <CheckCircle2
                                                className="mt-0.5 size-4 shrink-0"
                                                style={{
                                                    color: activeTheme.primary,
                                                }}
                                            />
                                            <div>
                                                <div className="text-[13.5px] font-bold text-black">
                                                    {item.title}
                                                </div>
                                                <p className="mt-1 text-[12.5px] leading-relaxed text-[#545454]">
                                                    {item.detail}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="px-5 py-8 sm:px-8 sm:py-10">
                                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e2e2] pb-5">
                                    <div>
                                        <h3 className="font-[DM_Sans] text-xl font-bold tracking-[-0.025em] text-black">
                                            Official Notice Board
                                        </h3>
                                        <p className="mt-1 text-[13px] text-[#545454]">
                                            Exam circulars, holidays, and result
                                            updates published live.
                                        </p>
                                    </div>
                                    <span
                                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] font-semibold"
                                        style={{
                                            backgroundColor: activeTheme.soft,
                                            color: activeTheme.primary,
                                        }}
                                    >
                                        <Bell className="size-3.5" />
                                        Updated today
                                    </span>
                                </div>
                                <div className="mt-5 grid gap-3 md:grid-cols-3">
                                    {[
                                        {
                                            tag: 'Examination',
                                            date: '18 Dec 2026',
                                            title: 'Half-Yearly Practical Schedule — IX to XII',
                                            desc: 'Revised lab slots and roll-number groups are published.',
                                        },
                                        {
                                            tag: 'Admissions',
                                            date: '14 Dec 2026',
                                            title: 'New Session Prospectus & Fee Structure',
                                            desc: 'Applications open for Nursery through Grade XI online.',
                                        },
                                        {
                                            tag: 'Achievement',
                                            date: '09 Dec 2026',
                                            title: 'District Science Exhibition Winner',
                                            desc: 'Our Grade X robotics team secured first place.',
                                        },
                                    ].map((notice) => (
                                        <div
                                            key={notice.title}
                                            className="rounded-xl bg-[#f3f3f3] p-4"
                                        >
                                            <div className="flex items-center justify-between text-[11px] font-semibold">
                                                <span
                                                    style={{
                                                        color: activeTheme.primary,
                                                    }}
                                                >
                                                    {notice.tag}
                                                </span>
                                                <span className="inline-flex items-center gap-1 text-[#545454]">
                                                    <Calendar className="size-3" />
                                                    {notice.date}
                                                </span>
                                            </div>
                                            <div className="mt-2.5 text-[14px] leading-snug font-bold text-black">
                                                {notice.title}
                                            </div>
                                            <p className="mt-2 text-[12.5px] leading-relaxed text-[#545454]">
                                                {notice.desc}
                                            </p>
                                            <div className="mt-3 inline-flex items-center gap-1 text-[11.5px] font-semibold text-black">
                                                <FileText className="size-3" />
                                                Open circular
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e2e2] bg-[#f6f6f6] px-5 py-3.5 text-[12px] text-[#545454] sm:px-8">
                        <span>
                            Every campus launches with its own domain, branding,
                            and isolated database.
                        </span>
                        <Link
                            href="/school-website-request"
                            className="inline-flex items-center gap-1 font-semibold text-black hover:underline"
                        >
                            Request this style
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
