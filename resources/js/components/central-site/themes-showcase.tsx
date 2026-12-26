import {
    ArrowLeft,
    ArrowRight,
    Award,
    Bell,
    BookOpen,
    Building2,
    Calendar,
    Check,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    FlaskConical,
    GraduationCap,
    Mail,
    MapPin,
    Menu,
    Monitor,
    Phone,
    Play,
    ShieldCheck,
    Smartphone,
    Tablet,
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
    primary: '#6e00b3',
    secondary: '#f59e0b',
    accent: '#f3e8ff',
    surface: '#faf8ff',
    ink: '#12101a',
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

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

type ThemesShowcaseProps = {
    themes: CentralThemeItem[];
};

const HERO_SLIDES = [
    {
        headlineTop: 'A Brighter',
        headlineAccent: 'Tomorrow',
        headlineBottom: 'Starts Here.',
        subtitle:
            'Nurturing young minds with values, knowledge and innovation.',
        image: '/images/central-home/campus-hero.webp',
    },
    {
        headlineTop: 'Modern Labs,',
        headlineAccent: 'Smart',
        headlineBottom: 'Classrooms.',
        subtitle:
            'Interactive STEM education, robotics, and digital learning spaces.',
        image: '/images/central-home/campus-smart-class.webp',
    },
    {
        headlineTop: 'Knowledge &',
        headlineAccent: 'Leadership',
        headlineBottom: 'Every Day.',
        subtitle:
            'Empowering students with 12,000+ library titles and mentorship.',
        image: '/images/central-home/campus-library.webp',
    },
];

function ThemeLiveSiteContent({
    theme,
    device,
    slideIndex,
    onPrevSlide,
    onNextSlide,
}: {
    theme: CentralThemeItem;
    device: DeviceMode;
    slideIndex: number;
    onPrevSlide: () => void;
    onNextSlide: () => void;
}) {
    const { primary, secondary, accent, surface, ink } = resolvePalette(theme);
    const isMobile = device === 'mobile';
    const isTablet = device === 'tablet';
    const activeSlide = HERO_SLIDES[slideIndex % HERO_SLIDES.length];

    return (
        <div
            className="min-h-full font-sans transition-colors duration-300"
            style={{ backgroundColor: surface, color: ink }}
        >
            {/* Theme Header / Navbar */}
            <div
                className="sticky top-0 z-20 border-b bg-white/95 backdrop-blur-md"
                style={{ borderColor: `${ink}12` }}
            >
                <div
                    className={cn(
                        'flex items-center justify-between',
                        isMobile ? 'px-3.5 py-2.5' : 'px-5 py-2.5',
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
                                className="text-[11px] leading-tight font-bold"
                                style={{ color: ink }}
                            >
                                Sunrise Public School
                            </div>
                            <div
                                className="text-[9px] font-medium opacity-65"
                                style={{ color: ink }}
                            >
                                Excellence in Education
                            </div>
                        </div>
                    </div>

                    {isMobile ? (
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
                        <div className="flex items-center gap-3 text-[10px] font-semibold">
                            <span style={{ color: primary }}>Home</span>
                            <span className="opacity-70">About</span>
                            <span className="opacity-70">Academics</span>
                            {!isTablet && (
                                <>
                                    <span className="opacity-70">
                                        Activities
                                    </span>
                                    <span className="opacity-70">Gallery</span>
                                    <span className="opacity-70">Contact</span>
                                </>
                            )}
                            <span
                                className="rounded-full px-3 py-1 text-[10px] font-bold text-white shadow-xs"
                                style={{ backgroundColor: primary }}
                            >
                                Admission
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Hero Section (Mockup-inspired split hero with campus image + floating cards) */}
            <section className="relative overflow-hidden bg-white">
                <div
                    className="pointer-events-none absolute inset-0 opacity-50"
                    style={{
                        background: `radial-gradient(circle at 18% 25%, ${accent} 0%, transparent 55%), linear-gradient(135deg, ${surface} 0%, #ffffff 65%)`,
                    }}
                />

                <div
                    className={cn(
                        'relative grid items-center gap-4',
                        isMobile
                            ? 'grid-cols-1 px-4 pt-5 pb-6'
                            : 'grid-cols-[1.05fr_0.95fr] px-6 pt-7 pb-10',
                    )}
                >
                    <div className="relative z-10">
                        <h3
                            className={cn(
                                'font-extrabold tracking-tight',
                                isMobile
                                    ? 'text-xl leading-[1.15]'
                                    : isTablet
                                      ? 'text-2xl leading-[1.12]'
                                      : 'text-[28px] leading-[1.08]',
                            )}
                            style={{ color: ink }}
                        >
                            {activeSlide.headlineTop}{' '}
                            <span className="block" style={{ color: primary }}>
                                {activeSlide.headlineAccent}
                            </span>
                            {activeSlide.headlineBottom}
                        </h3>

                        <p
                            className="mt-2.5 max-w-xs text-[11px] leading-relaxed opacity-75"
                            style={{ color: ink }}
                        >
                            {activeSlide.subtitle}
                        </p>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            <span
                                className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[10px] font-bold text-white shadow-sm"
                                style={{ backgroundColor: primary }}
                            >
                                Apply for Admission
                                <ArrowRight className="size-3" />
                            </span>
                            <span
                                className="inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1.5 text-[10px] font-semibold shadow-2xs"
                                style={{
                                    borderColor: `${ink}18`,
                                    color: ink,
                                }}
                            >
                                <span
                                    className="flex size-3.5 items-center justify-center rounded-full text-white"
                                    style={{ backgroundColor: primary }}
                                >
                                    <Play className="size-2 fill-current" />
                                </span>
                                Watch Video
                            </span>
                        </div>
                    </div>

                    {/* Campus Visual */}
                    <div className="relative">
                        <div className="overflow-hidden rounded-2xl border border-black/5 shadow-md">
                            <img
                                src={activeSlide.image}
                                alt="School campus preview"
                                className={cn(
                                    'w-full object-cover',
                                    isMobile ? 'h-36' : 'h-48',
                                )}
                            />
                        </div>
                        <button
                            type="button"
                            onClick={onPrevSlide}
                            aria-label="Previous slide"
                            className="absolute top-1/2 -left-2.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#12101a] shadow-sm transition hover:scale-105"
                        >
                            <ChevronLeft className="size-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={onNextSlide}
                            aria-label="Next slide"
                            className="absolute top-1/2 -right-2.5 flex size-6 -translate-y-1/2 items-center justify-center rounded-full border border-black/10 bg-white/95 text-[#12101a] shadow-sm transition hover:scale-105"
                        >
                            <ChevronRight className="size-3.5" />
                        </button>
                    </div>
                </div>

                {/* 4 Floating Quick-Feature Cards */}
                <div
                    className={cn(
                        'relative z-10 grid gap-2.5 pb-5',
                        isMobile
                            ? 'grid-cols-2 px-4'
                            : '-mt-3 grid-cols-4 px-6',
                    )}
                >
                    {[
                        {
                            icon: GraduationCap,
                            title: 'Academics',
                            sub: 'Quality education for all',
                            color: primary,
                        },
                        {
                            icon: Trophy,
                            title: 'Activities',
                            sub: 'Sports, arts and more',
                            color: secondary,
                        },
                        {
                            icon: Users,
                            title: 'Our Faculty',
                            sub: 'Experienced & dedicated',
                            color: '#0ea5e9',
                        },
                        {
                            icon: Building2,
                            title: 'Campus Life',
                            sub: 'Safe, green & modern',
                            color: '#10b981',
                        },
                    ].map((card) => (
                        <div
                            key={card.title}
                            className="rounded-xl border bg-white p-2.5 text-center shadow-sm"
                            style={{ borderColor: `${ink}10` }}
                        >
                            <div
                                className="mx-auto flex size-7 items-center justify-center rounded-lg"
                                style={{
                                    backgroundColor: `${card.color}18`,
                                    color: card.color,
                                }}
                            >
                                <card.icon className="size-3.5" />
                            </div>
                            <div
                                className="mt-1.5 text-[11px] font-bold"
                                style={{ color: ink }}
                            >
                                {card.title}
                            </div>
                            <div
                                className="mt-0.5 text-[9px] leading-tight opacity-65"
                                style={{ color: ink }}
                            >
                                {card.sub}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Live Notice Board & Circulars */}
            <section className={cn(isMobile ? 'px-4 py-5' : 'px-6 py-6')}>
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
                            className="flex items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2.5 shadow-2xs"
                            style={{ borderColor: `${ink}12` }}
                        >
                            <div className="min-w-0">
                                <div
                                    className="truncate text-[11px] font-semibold"
                                    style={{ color: ink }}
                                >
                                    {notice.title}
                                </div>
                                <div
                                    className="mt-0.5 flex items-center gap-1.5 text-[10px] opacity-65"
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

            {/* Facilities & Infrastructure */}
            <section
                className={cn(
                    'border-y bg-white',
                    isMobile ? 'px-4 py-5' : 'px-6 py-6',
                )}
                style={{ borderColor: `${ink}10` }}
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
                        isMobile ? 'grid-cols-1' : 'grid-cols-2',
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
                    ].map((item) => (
                        <div
                            key={item.title}
                            className="rounded-xl border p-3"
                            style={{
                                backgroundColor: surface,
                                borderColor: `${ink}12`,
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

            {/* Principal Message */}
            <section className={cn(isMobile ? 'px-4 py-5' : 'px-6 py-6')}>
                <div
                    className="rounded-2xl border p-4"
                    style={{
                        backgroundColor: accent,
                        borderColor: `${primary}25`,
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

            {/* Footer */}
            <footer
                className={cn(
                    'text-white',
                    isMobile ? 'px-4 py-5' : 'px-6 py-6',
                )}
                style={{ backgroundColor: ink }}
            >
                <div
                    className={cn(
                        'grid gap-4',
                        isMobile ? 'grid-cols-1' : 'grid-cols-2',
                    )}
                >
                    <div>
                        <div className="flex items-center gap-2 text-xs font-bold">
                            <GraduationCap className="size-4" />
                            Sunrise Public School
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
                            {theme.name} Theme
                        </div>
                        <div className="mt-2">
                            © 2026 Sunrise Public School. All rights reserved.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default function ThemesShowcase({ themes }: ThemesShowcaseProps) {
    const [activeIndex, setActiveIndex] = React.useState<number>(0);
    const [device, setDevice] = React.useState<DeviceMode>('desktop');
    const [slideIndex, setSlideIndex] = React.useState<number>(0);

    const cardRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
    const previewScrollRef = React.useRef<HTMLDivElement | null>(null);
    const isProgrammaticScrollRef = React.useRef<boolean>(false);
    const scrollUnlockTimerRef = React.useRef<number | null>(null);

    const activeTheme = themes[activeIndex] ?? themes[0];

    const handleSelectTheme = (index: number) => {
        isProgrammaticScrollRef.current = true;

        if (scrollUnlockTimerRef.current !== null) {
            window.clearTimeout(scrollUnlockTimerRef.current);
        }

        scrollUnlockTimerRef.current = window.setTimeout(() => {
            isProgrammaticScrollRef.current = false;
        }, 700);

        setActiveIndex(index);

        const targetCard = cardRefs.current[index];

        if (targetCard) {
            targetCard.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }

        if (previewScrollRef.current) {
            previewScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // Sync active theme preview with the main browser scrollbar on the right
    React.useEffect(() => {
        if (themes.length === 0) {
            return;
        }

        const handleMainScroll = () => {
            if (isProgrammaticScrollRef.current) {
                return;
            }

            const viewportFocusY = window.innerHeight * 0.42;
            let closestIdx = 0;
            let closestDist = Number.POSITIVE_INFINITY;

            cardRefs.current.forEach((cardEl, idx) => {
                if (!cardEl) {
                    return;
                }

                const rect = cardEl.getBoundingClientRect();
                const cardCenterY = rect.top + rect.height / 2;
                const dist = Math.abs(cardCenterY - viewportFocusY);

                if (dist < closestDist) {
                    closestDist = dist;
                    closestIdx = idx;
                }
            });

            setActiveIndex(closestIdx);
        };

        window.addEventListener('scroll', handleMainScroll, { passive: true });
        window.addEventListener('resize', handleMainScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleMainScroll);
            window.removeEventListener('resize', handleMainScroll);
        };
    }, [themes.length]);

    if (!activeTheme) {
        return null;
    }

    const activePalette = resolvePalette(activeTheme);

    return (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_420px] xl:grid-cols-[minmax(0,1fr)_460px]">
            {/* Left Stage: Sticky Device Mockup on Studio Pedestal + Device Switcher */}
            <div className="flex flex-col items-center lg:sticky lg:top-24">
                <div className="relative flex w-full flex-col items-center justify-center rounded-3xl border border-[#e6e2f0] bg-gradient-to-b from-[#faf8ff] via-[#f3effc] to-[#eae3f8] px-4 pt-8 pb-7 shadow-[0_24px_60px_-28px_rgba(18,16,26,0.22)] sm:px-8">
                    {/* Ambient radial glow */}
                    <div
                        className="pointer-events-none absolute top-6 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full opacity-25 blur-3xl transition-colors duration-500"
                        style={{ backgroundColor: activePalette.primary }}
                    />

                    {/* Device Frame */}
                    {device === 'desktop' ? (
                        <div className="relative z-10 w-full max-w-[740px] transition-all duration-300">
                            {/* MacBook Screen Bezel */}
                            <div className="overflow-hidden rounded-t-[20px] border-[8px] border-[#17161d] bg-[#17161d] shadow-[0_28px_60px_-15px_rgba(18,16,26,0.45)]">
                                {/* Camera Notch */}
                                <div className="flex items-center justify-center bg-[#17161d] pb-1.5">
                                    <span className="size-1.5 rounded-full bg-[#363442]" />
                                </div>

                                {/* Live Theme Screen */}
                                <div
                                    ref={previewScrollRef}
                                    className="h-[430px] overflow-y-auto scroll-smooth rounded-[10px] bg-white sm:h-[470px]"
                                >
                                    <ThemeLiveSiteContent
                                        theme={activeTheme}
                                        device="desktop"
                                        slideIndex={slideIndex}
                                        onPrevSlide={() =>
                                            setSlideIndex(
                                                (prev) =>
                                                    (prev -
                                                        1 +
                                                        HERO_SLIDES.length) %
                                                    HERO_SLIDES.length,
                                            )
                                        }
                                        onNextSlide={() =>
                                            setSlideIndex(
                                                (prev) =>
                                                    (prev + 1) %
                                                    HERO_SLIDES.length,
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            {/* MacBook Aluminum Base */}
                            <div className="relative mx-auto h-3.5 w-[104%] -translate-x-[2%] rounded-b-xl bg-gradient-to-b from-[#e4e2ec] via-[#cfccd9] to-[#a7a3b4] shadow-[0_14px_24px_-8px_rgba(18,16,26,0.35)]">
                                <div className="mx-auto h-1 w-24 rounded-b-md bg-[#9d99aa]" />
                            </div>
                        </div>
                    ) : device === 'tablet' ? (
                        <div className="relative z-10 w-full max-w-[540px] transition-all duration-300">
                            <div className="overflow-hidden rounded-[28px] border-[10px] border-[#17161d] bg-[#17161d] shadow-[0_28px_60px_-15px_rgba(18,16,26,0.45)]">
                                <div className="flex items-center justify-center bg-[#17161d] pb-1.5">
                                    <span className="size-1.5 rounded-full bg-[#363442]" />
                                </div>
                                <div
                                    ref={previewScrollRef}
                                    className="h-[460px] overflow-y-auto scroll-smooth rounded-[16px] bg-white"
                                >
                                    <ThemeLiveSiteContent
                                        theme={activeTheme}
                                        device="tablet"
                                        slideIndex={slideIndex}
                                        onPrevSlide={() =>
                                            setSlideIndex(
                                                (prev) =>
                                                    (prev -
                                                        1 +
                                                        HERO_SLIDES.length) %
                                                    HERO_SLIDES.length,
                                            )
                                        }
                                        onNextSlide={() =>
                                            setSlideIndex(
                                                (prev) =>
                                                    (prev + 1) %
                                                    HERO_SLIDES.length,
                                            )
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="relative z-10 w-full max-w-[305px] transition-all duration-300">
                            <div className="rounded-[40px] border-[7px] border-[#17161d] bg-[#111015] p-2 shadow-[0_28px_60px_-15px_rgba(18,16,26,0.5)]">
                                <div className="flex items-center justify-between rounded-t-[28px] bg-[#17161d] px-4 pt-2 pb-1.5 text-[10px] font-semibold text-white">
                                    <span>9:41</span>
                                    <span className="h-3.5 w-16 rounded-full bg-black" />
                                    <span className="text-[9px] text-white/75">
                                        5G
                                    </span>
                                </div>
                                <div
                                    ref={previewScrollRef}
                                    className="h-[460px] overflow-y-auto scroll-smooth rounded-b-[26px] bg-white"
                                >
                                    <ThemeLiveSiteContent
                                        theme={activeTheme}
                                        device="mobile"
                                        slideIndex={slideIndex}
                                        onPrevSlide={() =>
                                            setSlideIndex(
                                                (prev) =>
                                                    (prev -
                                                        1 +
                                                        HERO_SLIDES.length) %
                                                    HERO_SLIDES.length,
                                            )
                                        }
                                        onNextSlide={() =>
                                            setSlideIndex(
                                                (prev) =>
                                                    (prev + 1) %
                                                    HERO_SLIDES.length,
                                            )
                                        }
                                    />
                                </div>
                                <div className="mt-1.5 flex justify-center">
                                    <span className="h-1 w-20 rounded-full bg-white/30" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Pedestal Base Reflection */}
                    <div className="mt-4 h-3 w-3/4 max-w-md rounded-full bg-gradient-to-r from-transparent via-white/90 to-transparent shadow-sm" />

                    {/* Slide Dots */}
                    <div className="mt-3 flex items-center gap-1.5">
                        {HERO_SLIDES.map((s, idx) => (
                            <button
                                key={s.headlineAccent}
                                type="button"
                                aria-label={`Slide ${idx + 1}`}
                                onClick={() => setSlideIndex(idx)}
                                className={cn(
                                    'h-1.5 rounded-full transition-all',
                                    idx === slideIndex
                                        ? 'w-6 bg-[#6e00b3]'
                                        : 'w-2.5 bg-[#cfc7df] hover:bg-[#a99bc4]',
                                )}
                            />
                        ))}
                    </div>

                    {/* Device Switcher Pill Bar */}
                    <div className="mt-4 inline-flex items-center gap-1 rounded-2xl border border-[#e2dced] bg-white p-1.5 shadow-md">
                        {(
                            [
                                {
                                    id: 'desktop',
                                    label: 'Desktop',
                                    icon: Monitor,
                                },
                                {
                                    id: 'tablet',
                                    label: 'Tablet',
                                    icon: Tablet,
                                },
                                {
                                    id: 'mobile',
                                    label: 'Mobile',
                                    icon: Smartphone,
                                },
                            ] as const
                        ).map((item) => {
                            const isActive = device === item.id;

                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setDevice(item.id)}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition',
                                        isActive
                                            ? 'bg-gradient-to-r from-[#6e00b3] to-[#8a2be2] text-white shadow-sm'
                                            : 'text-[#3c374b] hover:bg-[#f4f1fb]',
                                    )}
                                >
                                    <item.icon className="size-3.5" />
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Right Column: EXPLORE Website Themes (Full-height Bigger Cards, synced to main scrollbar) */}
            <aside className="rounded-3xl border border-[#e6e2f0] bg-white/95 p-5 shadow-[0_20px_50px_-24px_rgba(18,16,26,0.16)] sm:p-6">
                <div className="mb-5">
                    <div className="text-[11px] font-bold tracking-[0.16em] text-[#6e00b3] uppercase">
                        Explore
                    </div>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#12101a]">
                        Website Themes
                    </h2>
                    <p className="mt-1 text-xs text-[#645e73]">
                        Scroll down the page to preview each theme live in the
                        frame.
                    </p>
                </div>

                <div className="space-y-4">
                    {themes.map((theme, idx) => {
                        const palette = resolvePalette(theme);
                        const isActive = idx === activeIndex;
                        const thumbSrc =
                            HERO_SLIDES[idx % HERO_SLIDES.length].image;

                        return (
                            <button
                                key={theme.key}
                                ref={(el) => {
                                    cardRefs.current[idx] = el;
                                }}
                                type="button"
                                onClick={() => handleSelectTheme(idx)}
                                className={cn(
                                    'group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-300',
                                    isActive
                                        ? 'border-[#6e00b3] bg-[#faf7ff] shadow-[0_18px_36px_-16px_rgba(110,0,179,0.42)] ring-2 ring-[#6e00b3]/25'
                                        : 'border-[#e8e4f1] bg-white hover:border-[#cbbfe2] hover:bg-[#fcfbfe] hover:shadow-md',
                                )}
                            >
                                {/* Bigger Campus Thumbnail */}
                                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-black/10 shadow-xs">
                                    <img
                                        src={thumbSrc}
                                        alt={theme.name}
                                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                    <div
                                        className="absolute inset-0 opacity-30 mix-blend-multiply"
                                        style={{
                                            backgroundColor: palette.primary,
                                        }}
                                    />
                                </div>

                                {/* Bigger Theme Info + Palette Dots */}
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="truncate text-base font-bold text-[#12101a]">
                                            {theme.name}
                                        </span>
                                        {isActive ? (
                                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#6e00b3] to-[#8a2be2] px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
                                                <Check className="size-3" />
                                                Active
                                            </span>
                                        ) : (
                                            <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#e6e2f0] bg-[#f8f7fb] text-[#4b455b] transition group-hover:border-[#6e00b3] group-hover:text-[#6e00b3]">
                                                <ArrowLeft className="size-3.5 rotate-180" />
                                            </span>
                                        )}
                                    </div>

                                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#645e73]">
                                        {theme.description}
                                    </p>

                                    <div className="mt-2.5 flex items-center gap-2">
                                        {[
                                            palette.primary,
                                            palette.secondary,
                                            palette.accent,
                                        ].map((color, cIdx) => (
                                            <span
                                                key={`${theme.key}-dot-${cIdx}`}
                                                className="size-3.5 rounded-full border border-black/10 shadow-2xs"
                                                style={{
                                                    backgroundColor: color,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </aside>
        </div>
    );
}
