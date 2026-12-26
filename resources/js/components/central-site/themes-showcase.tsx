import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    Award,
    Bell,
    BookOpen,
    Calendar,
    CheckCircle2,
    FlaskConical,
    GraduationCap,
    Lock,
    Mail,
    MapPin,
    Menu,
    Monitor,
    Phone,
    ShieldCheck,
    Smartphone,
    Sparkles,
    Trophy,
    Users,
} from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

export type ThemePalette = {
    primary: string;
    secondary: string;
    accent: string;
    surface: string;
    ink: string;
};

export type CentralThemeItem = {
    key: string;
    name: string;
    description: string;
    access: 'free' | 'paid' | string;
    unlock_mode?: string;
    primary?: string;
    secondary?: string;
    accent?: string;
    surface?: string;
    ink?: string;
    palette?: Partial<ThemePalette>;
};

const DEFAULT_PALETTE: ThemePalette = {
    primary: '#0f766e',
    secondary: '#f59e0b',
    accent: '#fef3c7',
    surface: '#ecfeff',
    ink: '#102a43',
};

function resolvePalette(theme: CentralThemeItem): ThemePalette {
    return {
        primary:
            theme.palette?.primary ?? theme.primary ?? DEFAULT_PALETTE.primary,
        secondary:
            theme.palette?.secondary ??
            theme.secondary ??
            DEFAULT_PALETTE.secondary,
        accent: theme.palette?.accent ?? theme.accent ?? DEFAULT_PALETTE.accent,
        surface:
            theme.palette?.surface ?? theme.surface ?? DEFAULT_PALETTE.surface,
        ink: theme.palette?.ink ?? theme.ink ?? DEFAULT_PALETTE.ink,
    };
}

type ThemesShowcaseProps = {
    themes: CentralThemeItem[];
};

function ThemeOptionCard({
    theme,
    active,
    onSelect,
}: {
    theme: CentralThemeItem;
    active: boolean;
    onSelect: () => void;
}) {
    const isPaid = theme.access === 'paid';
    const palette = resolvePalette(theme);

    return (
        <button
            type="button"
            onClick={onSelect}
            className={cn(
                'group w-full rounded-2xl border p-3.5 text-left transition-all duration-200',
                active
                    ? 'border-[#6e00b3] bg-gradient-to-br from-[#6e00b3]/[0.06] to-[#ff4d00]/[0.04] shadow-[0_14px_30px_-14px_rgba(110,0,179,0.45)] ring-1 ring-[#6e00b3]/30'
                    : 'border-[#e6e2f0] bg-white hover:-translate-y-0.5 hover:border-[#c8bedd] hover:shadow-md',
            )}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <div className="flex items-center gap-2">
                        <span
                            className="size-2.5 shrink-0 rounded-full shadow-xs ring-2 ring-white"
                            style={{ backgroundColor: palette.primary }}
                        />
                        <span className="truncate text-sm font-semibold text-[#12101a]">
                            {theme.name}
                        </span>
                    </div>
                </div>
                <span
                    className={cn(
                        'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase',
                        isPaid
                            ? 'bg-amber-500/12 text-amber-700'
                            : 'bg-emerald-500/12 text-emerald-700',
                    )}
                >
                    {isPaid ? 'Pro' : 'Free'}
                </span>
            </div>

            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5c586b]">
                {theme.description}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                    {[
                        palette.primary,
                        palette.secondary,
                        palette.accent,
                        palette.surface,
                    ].map((color, idx) => (
                        <span
                            key={`${theme.key}-swatch-${idx}`}
                            className="size-3.5 rounded-full border border-black/10 shadow-2xs"
                            style={{ backgroundColor: color }}
                        />
                    ))}
                </div>
                <span
                    className={cn(
                        'text-[11px] font-semibold transition-colors',
                        active
                            ? 'text-[#6e00b3]'
                            : 'text-[#847f94] group-hover:text-[#12101a]',
                    )}
                >
                    {active ? 'Previewing' : 'Preview →'}
                </span>
            </div>
        </button>
    );
}

function ThemeLiveSiteContent({
    theme,
    mobilePreview,
}: {
    theme: CentralThemeItem;
    mobilePreview: boolean;
}) {
    const { primary, secondary, accent, surface, ink } = resolvePalette(theme);

    return (
        <div
            className="min-h-full font-sans transition-colors duration-300"
            style={{ backgroundColor: surface, color: ink }}
        >
            {/* Theme Header / Nav */}
            <div
                className="sticky top-0 z-10 border-b backdrop-blur-md"
                style={{
                    backgroundColor: `${surface}ee`,
                    borderColor: `${ink}18`,
                }}
            >
                <div
                    className={cn(
                        'flex items-center justify-between',
                        mobilePreview ? 'px-3.5 py-2.5' : 'px-5 py-3',
                    )}
                >
                    <div className="flex items-center gap-2">
                        <span
                            className="flex size-7 items-center justify-center rounded-lg text-white shadow-xs"
                            style={{ backgroundColor: primary }}
                        >
                            <GraduationCap className="size-4" />
                        </span>
                        <div>
                            <div
                                className="text-xs leading-tight font-bold"
                                style={{ color: ink }}
                            >
                                Sunrise Public Academy
                            </div>
                            <div
                                className="text-[9px] font-medium opacity-70"
                                style={{ color: ink }}
                            >
                                CBSE Affiliated · Est. 2004
                            </div>
                        </div>
                    </div>

                    {mobilePreview ? (
                        <span
                            className="flex size-7 items-center justify-center rounded-lg border"
                            style={{
                                borderColor: `${ink}20`,
                                color: ink,
                            }}
                        >
                            <Menu className="size-3.5" />
                        </span>
                    ) : (
                        <div className="flex items-center gap-3 text-[11px] font-semibold">
                            <span style={{ color: primary }}>Home</span>
                            <span className="opacity-70">About</span>
                            <span className="opacity-70">Admissions</span>
                            <span className="opacity-70">Notices</span>
                            <span
                                className="rounded-full px-2.5 py-1 text-[10px] font-bold text-white"
                                style={{ backgroundColor: primary }}
                            >
                                Student Portal
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Hero Section */}
            <section
                className={cn(
                    'relative overflow-hidden',
                    mobilePreview ? 'px-4 py-6' : 'px-6 py-9',
                )}
                style={{
                    background: `linear-gradient(135deg, ${primary} 0%, ${ink} 100%)`,
                    color: '#ffffff',
                }}
            >
                <div
                    className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full opacity-25 blur-2xl"
                    style={{ backgroundColor: secondary }}
                />
                <div className="relative">
                    <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase"
                        style={{
                            backgroundColor: accent,
                            color: ink,
                        }}
                    >
                        <Sparkles className="size-2.5" />
                        Admissions Open 2026–27
                    </span>

                    <h3
                        className={cn(
                            'mt-3 font-bold tracking-tight text-white',
                            mobilePreview
                                ? 'text-lg leading-snug'
                                : 'max-w-md text-2xl leading-tight',
                        )}
                    >
                        Inspiring Young Minds for Tomorrow&apos;s World
                    </h3>

                    <p className="mt-2 max-w-md text-[11px] leading-relaxed text-white/85">
                        A modern academic campus combining STEM labs, smart
                        classrooms, sports excellence, and holistic mentorship.
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span
                            className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold shadow-sm"
                            style={{
                                backgroundColor: secondary,
                                color: '#111827',
                            }}
                        >
                            Apply for Admission
                            <ArrowRight className="size-3" />
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-white">
                            Explore Campus
                        </span>
                    </div>

                    {/* Hero Stats */}
                    <div
                        className={cn(
                            'mt-5 grid gap-2',
                            mobilePreview ? 'grid-cols-2' : 'grid-cols-3',
                        )}
                    >
                        {[
                            { value: '1,450+', label: 'Active Students' },
                            { value: '98.6%', label: 'Board Results' },
                            { value: '62', label: 'Expert Faculty' },
                        ].map((stat) => (
                            <div
                                key={stat.label}
                                className="rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-xs"
                            >
                                <div className="text-sm font-bold text-white">
                                    {stat.value}
                                </div>
                                <div className="text-[10px] text-white/75">
                                    {stat.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Live Notice Board & Announcements */}
            <section className={cn(mobilePreview ? 'px-4 py-5' : 'px-6 py-7')}>
                <div className="flex items-center justify-between gap-2">
                    <div>
                        <div
                            className="text-[10px] font-bold tracking-wider uppercase"
                            style={{ color: primary }}
                        >
                            Campus Circulars
                        </div>
                        <h4
                            className="text-sm font-bold"
                            style={{ color: ink }}
                        >
                            Latest Notices &amp; Events
                        </h4>
                    </div>
                    <Bell className="size-4" style={{ color: primary }} />
                </div>

                <div className="mt-3 space-y-2">
                    {[
                        {
                            title: 'Annual Science & Robotics Exhibition',
                            date: '14 Jan 2027',
                            tag: 'Event',
                        },
                        {
                            title: 'Pre-Board Examination Timetable Released',
                            date: '08 Jan 2027',
                            tag: 'Academic',
                        },
                        {
                            title: 'Scholarship & Merit Registration Open',
                            date: '02 Jan 2027',
                            tag: 'Admissions',
                        },
                    ].map((notice) => (
                        <div
                            key={notice.title}
                            className="flex items-center justify-between gap-2 rounded-xl border bg-white/85 px-3 py-2.5 shadow-2xs"
                            style={{ borderColor: `${ink}14` }}
                        >
                            <div className="min-w-0">
                                <div
                                    className="truncate text-[11px] font-semibold"
                                    style={{ color: ink }}
                                >
                                    {notice.title}
                                </div>
                                <div
                                    className="mt-0.5 flex items-center gap-1.5 text-[10px] opacity-70"
                                    style={{ color: ink }}
                                >
                                    <Calendar className="size-2.5" />
                                    {notice.date}
                                </div>
                            </div>
                            <span
                                className="shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold"
                                style={{
                                    backgroundColor: accent,
                                    color: ink,
                                }}
                            >
                                {notice.tag}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

            {/* Facilities & Programs */}
            <section
                className={cn(
                    'border-y',
                    mobilePreview ? 'px-4 py-5' : 'px-6 py-7',
                )}
                style={{
                    backgroundColor: '#ffffff',
                    borderColor: `${ink}12`,
                }}
            >
                <div
                    className="text-[10px] font-bold tracking-wider uppercase"
                    style={{ color: primary }}
                >
                    Campus Infrastructure
                </div>
                <h4 className="text-sm font-bold" style={{ color: ink }}>
                    Built for Modern Learning
                </h4>

                <div
                    className={cn(
                        'mt-3 grid gap-2.5',
                        mobilePreview ? 'grid-cols-1' : 'grid-cols-2',
                    )}
                >
                    {[
                        {
                            icon: FlaskConical,
                            title: 'STEM & Science Labs',
                            desc: 'Fully equipped Physics, Chemistry & Robotics labs.',
                        },
                        {
                            icon: BookOpen,
                            title: 'Digital Smart Library',
                            desc: '12,000+ books & interactive e-learning stations.',
                        },
                        {
                            icon: Trophy,
                            title: 'Sports & Athletics',
                            desc: 'Indoor courts, turf ground & certified coaches.',
                        },
                        {
                            icon: Users,
                            title: 'Mentorship & Care',
                            desc: '24:1 student-teacher ratio with parent portal.',
                        },
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="rounded-xl border p-3"
                            style={{
                                backgroundColor: surface,
                                borderColor: `${ink}14`,
                            }}
                        >
                            <div
                                className="flex size-7 items-center justify-center rounded-lg text-white"
                                style={{ backgroundColor: primary }}
                            >
                                <item.icon className="size-3.5" />
                            </div>
                            <div
                                className="mt-2 text-xs font-bold"
                                style={{ color: ink }}
                            >
                                {item.title}
                            </div>
                            <div
                                className="mt-0.5 text-[10px] leading-relaxed opacity-75"
                                style={{ color: ink }}
                            >
                                {item.desc}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Principal Message & Achievements */}
            <section className={cn(mobilePreview ? 'px-4 py-5' : 'px-6 py-7')}>
                <div
                    className="rounded-2xl border p-4"
                    style={{
                        backgroundColor: accent,
                        borderColor: `${primary}30`,
                    }}
                >
                    <div className="flex items-center gap-2">
                        <Award
                            className="size-4 shrink-0"
                            style={{ color: primary }}
                        />
                        <span
                            className="text-xs font-bold"
                            style={{ color: ink }}
                        >
                            Principal&apos;s Note
                        </span>
                    </div>
                    <p
                        className="mt-2 text-[11px] leading-relaxed opacity-85"
                        style={{ color: ink }}
                    >
                        &ldquo;We nurture curiosity, character, and academic
                        confidence in every classroom—keeping parents connected
                        at every milestone.&rdquo;
                    </p>
                    <div
                        className="mt-2.5 flex items-center gap-2 text-[10px] font-bold"
                        style={{ color: primary }}
                    >
                        <CheckCircle2 className="size-3.5" />
                        <span>Dr. Ananya Sharma · Principal</span>
                    </div>
                </div>
            </section>

            {/* Theme Footer */}
            <footer
                className={cn(
                    'text-white',
                    mobilePreview ? 'px-4 py-5' : 'px-6 py-6',
                )}
                style={{ backgroundColor: ink }}
            >
                <div
                    className={cn(
                        'grid gap-4',
                        mobilePreview ? 'grid-cols-1' : 'grid-cols-2',
                    )}
                >
                    <div>
                        <div className="flex items-center gap-2 text-xs font-bold">
                            <GraduationCap className="size-4" />
                            Sunrise Public Academy
                        </div>
                        <div className="mt-2 space-y-1 text-[10px] text-white/75">
                            <div className="flex items-center gap-1.5">
                                <MapPin className="size-3 shrink-0" />
                                Sector 14, Vidhyadhar Nagar, Jaipur
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Phone className="size-3 shrink-0" />
                                +91 98290 12345
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Mail className="size-3 shrink-0" />
                                admissions@sunriseacademy.edu.in
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col justify-between text-[10px] text-white/70 sm:items-end">
                        <div className="flex items-center gap-1.5 font-semibold text-white">
                            <ShieldCheck className="size-3.5" />
                            Powered by {theme.name} Theme
                        </div>
                        <div className="mt-2">
                            © 2026 Sunrise Public Academy. All rights reserved.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default function ThemesShowcase({ themes }: ThemesShowcaseProps) {
    const [selectedKey, setSelectedKey] = React.useState<string>(
        themes[0]?.key ?? 'ocean',
    );
    const [mobilePreview, setMobilePreview] = React.useState<boolean>(false);
    const [scrollPercent, setScrollPercent] = React.useState<number>(0);

    const stageWrapperRef = React.useRef<HTMLDivElement | null>(null);
    const previewScrollRef = React.useRef<HTMLDivElement | null>(null);

    const activeTheme = React.useMemo(
        () => themes.find((t) => t.key === selectedKey) ?? themes[0],
        [themes, selectedKey],
    );

    const midpoint = Math.ceil(themes.length / 2);
    const leftThemes = themes.slice(0, midpoint);
    const rightThemes = themes.slice(midpoint);

    // Sync page mouse scroll down with the theme preview inside the center device frame
    React.useEffect(() => {
        const handlePageScroll = () => {
            const wrapper = stageWrapperRef.current;
            const previewEl = previewScrollRef.current;

            if (!wrapper || !previewEl) {
                return;
            }

            const rect = wrapper.getBoundingClientRect();
            const totalTravel = Math.max(
                1,
                wrapper.offsetHeight - window.innerHeight,
            );
            const passed = Math.min(totalTravel, Math.max(0, -rect.top));
            const ratio = passed / totalTravel;

            const maxPreviewScroll = Math.max(
                0,
                previewEl.scrollHeight - previewEl.clientHeight,
            );

            previewEl.scrollTop = ratio * maxPreviewScroll;
            setScrollPercent(Math.round(ratio * 100));
        };

        window.addEventListener('scroll', handlePageScroll, { passive: true });
        window.addEventListener('resize', handlePageScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handlePageScroll);
            window.removeEventListener('resize', handlePageScroll);
        };
    }, [selectedKey, mobilePreview]);

    const handlePreviewManualScroll = () => {
        const previewEl = previewScrollRef.current;

        if (!previewEl) {
            return;
        }

        const maxScroll = Math.max(
            1,
            previewEl.scrollHeight - previewEl.clientHeight,
        );
        setScrollPercent(
            Math.min(100, Math.round((previewEl.scrollTop / maxScroll) * 100)),
        );
    };

    const handleSelectTheme = (key: string) => {
        setSelectedKey(key);

        if (previewScrollRef.current) {
            previewScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    if (!activeTheme) {
        return null;
    }

    const activePalette = resolvePalette(activeTheme);

    return (
        <div ref={stageWrapperRef} className="relative lg:min-h-[185vh]">
            <div className="lg:sticky lg:top-20">
                {/* Top Control Bar */}
                <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#e6e2f0] bg-white/95 p-4 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-3">
                        <span
                            className="size-3.5 rounded-full ring-2 ring-black/10"
                            style={{
                                backgroundColor: activePalette.primary,
                            }}
                        />
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-[#12101a]">
                                    {activeTheme.name}
                                </span>
                                <span className="rounded-full bg-[#f4f1fb] px-2 py-0.5 text-[10px] font-bold text-[#6e00b3] uppercase">
                                    {activeTheme.access === 'paid'
                                        ? 'Pro Theme'
                                        : 'Included Free'}
                                </span>
                            </div>
                            <div className="text-xs text-[#6e697d]">
                                Scroll down to preview full theme sections
                                inside the{' '}
                                {mobilePreview ? 'mobile' : 'computer'} frame
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Mobile Preview Checkbox Tick */}
                        <label
                            htmlFor="mobile-preview-checkbox"
                            className={cn(
                                'inline-flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition select-none',
                                mobilePreview
                                    ? 'border-[#6e00b3] bg-[#6e00b3]/10 text-[#6e00b3]'
                                    : 'border-[#e2dde9] bg-[#f8f7fb] text-[#272433] hover:border-[#c8bedd]',
                            )}
                        >
                            <input
                                id="mobile-preview-checkbox"
                                type="checkbox"
                                checked={mobilePreview}
                                onChange={(e) =>
                                    setMobilePreview(e.target.checked)
                                }
                                className="size-4 rounded border-[#c4bdd4] accent-[#6e00b3]"
                            />
                            {mobilePreview ? (
                                <Smartphone className="size-4" />
                            ) : (
                                <Monitor className="size-4" />
                            )}
                            <span>Mobile Preview</span>
                        </label>

                        <Link
                            href={`/school-website-request?theme=${encodeURIComponent(activeTheme.key)}`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] px-4 py-2 text-xs font-semibold text-white shadow-md transition hover:opacity-95"
                        >
                            Use This Theme
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>
                </div>

                {/* 3-Column Stage: Left Themes | Center Frame | Right Themes */}
                <div className="grid items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)_260px] xl:grid-cols-[290px_minmax(0,1fr)_290px]">
                    {/* Left Column Themes */}
                    <div className="order-2 grid gap-3 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
                        {leftThemes.map((theme) => (
                            <ThemeOptionCard
                                key={theme.key}
                                theme={theme}
                                active={theme.key === activeTheme.key}
                                onSelect={() => handleSelectTheme(theme.key)}
                            />
                        ))}
                    </div>

                    {/* Center Device Frame */}
                    <div className="order-1 flex flex-col items-center justify-center lg:order-2">
                        {mobilePreview ? (
                            /* Mobile Phone Frame */
                            <div className="w-full max-w-[330px] transition-all duration-300">
                                <div className="relative rounded-[44px] border-[6px] border-[#1c1b22] bg-[#0e0d12] p-2.5 shadow-[0_32px_70px_-18px_rgba(18,16,26,0.55)]">
                                    {/* Dynamic Island & Status Bar */}
                                    <div className="relative flex items-center justify-between rounded-t-[32px] bg-[#14131a] px-5 pt-2.5 pb-2 text-[10px] font-semibold text-white">
                                        <span>9:41</span>
                                        <span className="h-4 w-20 rounded-full bg-black ring-1 ring-white/10" />
                                        <span className="text-[9px] text-white/80">
                                            5G · 100%
                                        </span>
                                    </div>

                                    {/* Mobile Browser Bar */}
                                    <div className="flex items-center justify-between border-b border-black/10 bg-[#f4f4f6] px-3 py-1.5">
                                        <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#3f3c4a]">
                                            <Lock className="size-2.5 text-emerald-600" />
                                            <span>sunriseacademy.edu.in</span>
                                        </div>
                                        <span className="text-[9px] font-bold text-[#6e00b3]">
                                            {scrollPercent}%
                                        </span>
                                    </div>

                                    {/* Scroll Progress Indicator */}
                                    <div className="h-0.5 w-full bg-black/10">
                                        <div
                                            className="h-full transition-all duration-150"
                                            style={{
                                                width: `${scrollPercent}%`,
                                                backgroundColor:
                                                    activePalette.primary,
                                            }}
                                        />
                                    </div>

                                    {/* Scrollable Screen */}
                                    <div
                                        ref={previewScrollRef}
                                        onScroll={handlePreviewManualScroll}
                                        className="h-[520px] overflow-y-auto scroll-smooth rounded-b-[30px] bg-white"
                                    >
                                        <ThemeLiveSiteContent
                                            theme={activeTheme}
                                            mobilePreview={true}
                                        />
                                    </div>

                                    {/* Home Indicator */}
                                    <div className="mt-2 flex justify-center">
                                        <span className="h-1 w-24 rounded-full bg-white/30" />
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Desktop Computer Frame */
                            <div className="w-full transition-all duration-300">
                                <div className="overflow-hidden rounded-[22px] border-[6px] border-[#1c1b22] bg-[#14131a] shadow-[0_32px_70px_-18px_rgba(18,16,26,0.45)]">
                                    {/* Top Webcam & Browser Chrome */}
                                    <div className="flex items-center justify-between border-b border-white/10 bg-[#1e1d26] px-4 py-2.5">
                                        <div className="flex items-center gap-1.5">
                                            <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                                            <span className="size-2.5 rounded-full bg-[#febc2e]" />
                                            <span className="size-2.5 rounded-full bg-[#28c840]" />
                                        </div>

                                        <div className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1 text-[11px] font-medium text-white/90">
                                            <Lock className="size-3 text-emerald-400" />
                                            <span>
                                                https://sunriseacademy.edu.in
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 text-[10px] font-semibold text-white/75">
                                            <span>{activeTheme.name}</span>
                                            <span className="rounded bg-white/10 px-1.5 py-0.5 text-white">
                                                {scrollPercent}%
                                            </span>
                                        </div>
                                    </div>

                                    {/* Scroll Progress Indicator */}
                                    <div className="h-0.5 w-full bg-white/10">
                                        <div
                                            className="h-full transition-all duration-150"
                                            style={{
                                                width: `${scrollPercent}%`,
                                                backgroundColor:
                                                    activePalette.primary,
                                            }}
                                        />
                                    </div>

                                    {/* Scrollable Screen */}
                                    <div
                                        ref={previewScrollRef}
                                        onScroll={handlePreviewManualScroll}
                                        className="h-[520px] overflow-y-auto scroll-smooth bg-white"
                                    >
                                        <ThemeLiveSiteContent
                                            theme={activeTheme}
                                            mobilePreview={false}
                                        />
                                    </div>
                                </div>

                                {/* Computer Monitor Chin & Stand */}
                                <div className="mx-auto flex flex-col items-center">
                                    <div className="h-5 w-24 bg-gradient-to-b from-[#2c2a35] to-[#1b1a22]" />
                                    <div className="h-2.5 w-48 rounded-full bg-gradient-to-r from-[#d4d0df] via-[#f1eff7] to-[#d4d0df] shadow-md" />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column Themes */}
                    <div className="order-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                        {rightThemes.map((theme) => (
                            <ThemeOptionCard
                                key={theme.key}
                                theme={theme}
                                active={theme.key === activeTheme.key}
                                onSelect={() => handleSelectTheme(theme.key)}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
