import {
    ArrowLeft,
    Check,
    Loader2,
    Monitor,
    Smartphone,
    Tablet,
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

const THUMBNAIL_IMAGES = [
    '/images/central-home/campus-hero-sm.webp',
    '/images/central-home/campus-smart-class-sm.webp',
    '/images/central-home/campus-library-sm.webp',
    '/images/central-home/campus-classroom-sm.webp',
];

const DEVICE_VIEWPORT_WIDTH: Record<DeviceMode, number> = {
    desktop: 1280,
    tablet: 820,
    mobile: 390,
};

function ScaledThemeIframe({
    themeKey,
    themeName,
    device,
}: {
    themeKey: string;
    themeName: string;
    device: DeviceMode;
}) {
    const containerRef = React.useRef<HTMLDivElement | null>(null);
    const [box, setBox] = React.useState<{ width: number; height: number }>({
        width: 720,
        height: 460,
    });
    const [loadedKey, setLoadedKey] = React.useState<string>('');

    const targetWidth = DEVICE_VIEWPORT_WIDTH[device];
    const previewUrl = `/themes/${encodeURIComponent(themeKey)}/preview`;
    const isLoading = loadedKey !== `${themeKey}:${device}`;

    React.useEffect(() => {
        const el = containerRef.current;

        if (!el) {
            return;
        }

        const updateSize = () => {
            if (!el) {
                return;
            }

            setBox({
                width: Math.max(240, el.clientWidth),
                height: Math.max(320, el.clientHeight),
            });
        };

        updateSize();

        if (typeof ResizeObserver !== 'undefined') {
            const observer = new ResizeObserver(updateSize);
            observer.observe(el);

            return () => observer.disconnect();
        }

        window.addEventListener('resize', updateSize);

        return () => window.removeEventListener('resize', updateSize);
    }, [device]);

    const scale = Math.min(1, box.width / targetWidth);
    const scaledHeight = Math.round(box.height / scale);

    return (
        <div
            ref={containerRef}
            className="relative h-full w-full overflow-hidden bg-white"
        >
            {isLoading ? (
                <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-white/85 backdrop-blur-xs">
                    <Loader2 className="size-5 animate-spin text-[#6e00b3]" />
                    <span className="text-xs font-semibold text-[#3c374b]">
                        Loading {themeName}...
                    </span>
                </div>
            ) : null}

            <iframe
                key={`${themeKey}-${device}`}
                src={previewUrl}
                title={`${themeName} live theme preview`}
                onLoad={() => setLoadedKey(`${themeKey}:${device}`)}
                style={{
                    width: `${targetWidth}px`,
                    height: `${scaledHeight}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                }}
                className="border-0 bg-white"
            />
        </div>
    );
}

export default function ThemesShowcase({ themes }: ThemesShowcaseProps) {
    const [activeIndex, setActiveIndex] = React.useState<number>(0);
    const [device, setDevice] = React.useState<DeviceMode>('desktop');

    const cardRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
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
                block: 'nearest',
            });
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

            if (window.scrollY <= 40) {
                setActiveIndex(0);

                return;
            }

            if (
                window.scrollY + window.innerHeight >=
                document.documentElement.scrollHeight - 40
            ) {
                setActiveIndex(themes.length - 1);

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
            <div className="flex flex-col items-center lg:sticky lg:top-20">
                <div className="relative flex w-full flex-col items-center justify-center rounded-3xl border border-[#e6e2f0] bg-[#f7f6fb] px-4 py-4 shadow-[0_24px_60px_-28px_rgba(18,16,26,0.14)] sm:px-7 sm:py-5">
                    {/* Ambient radial glow */}
                    <div
                        className="pointer-events-none absolute top-6 left-1/2 h-56 w-80 -translate-x-1/2 rounded-full opacity-15 blur-3xl transition-colors duration-500"
                        style={{ backgroundColor: activePalette.primary }}
                    />

                    {/* Device Frame */}
                    {device === 'desktop' ? (
                        <div className="relative z-10 w-full max-w-[760px] transition-all duration-300">
                            {/* MacBook Screen Bezel */}
                            <div className="overflow-hidden rounded-t-[20px] border-[8px] border-[#17161d] bg-[#17161d] shadow-[0_28px_60px_-15px_rgba(18,16,26,0.45)]">
                                <div className="flex items-center justify-center bg-[#17161d] pb-1.5">
                                    <span className="size-1.5 rounded-full bg-[#363442]" />
                                </div>

                                <div className="h-[420px] overflow-hidden rounded-[10px] bg-white sm:h-[min(480px,calc(100vh-235px))]">
                                    <ScaledThemeIframe
                                        themeKey={activeTheme.key}
                                        themeName={activeTheme.name}
                                        device="desktop"
                                    />
                                </div>
                            </div>

                            {/* MacBook Aluminum Base */}
                            <div className="relative mx-auto h-3.5 w-[104%] -translate-x-[2%] rounded-b-xl bg-gradient-to-b from-[#e4e2ec] via-[#cfccd9] to-[#a7a3b4] shadow-[0_14px_24px_-8px_rgba(18,16,26,0.35)]">
                                <div className="mx-auto h-1 w-24 rounded-b-md bg-[#9d99aa]" />
                            </div>
                        </div>
                    ) : device === 'tablet' ? (
                        <div className="relative z-10 w-full max-w-[580px] transition-all duration-300">
                            <div className="overflow-hidden rounded-[28px] border-[10px] border-[#17161d] bg-[#17161d] shadow-[0_28px_60px_-15px_rgba(18,16,26,0.45)]">
                                <div className="flex items-center justify-center bg-[#17161d] pb-1.5">
                                    <span className="size-1.5 rounded-full bg-[#363442]" />
                                </div>
                                <div className="h-[480px] overflow-hidden rounded-[16px] bg-white sm:h-[min(560px,calc(100vh-230px))]">
                                    <ScaledThemeIframe
                                        themeKey={activeTheme.key}
                                        themeName={activeTheme.name}
                                        device="tablet"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="relative z-10 w-full max-w-[330px] transition-all duration-300">
                            <div className="rounded-[40px] border-[7px] border-[#17161d] bg-[#111015] p-2 shadow-[0_28px_60px_-15px_rgba(18,16,26,0.5)]">
                                <div className="flex items-center justify-between rounded-t-[28px] bg-[#17161d] px-4 pt-2 pb-1.5 text-[10px] font-semibold text-white">
                                    <span>9:41</span>
                                    <span className="h-3.5 w-16 rounded-full bg-black" />
                                    <span className="text-[9px] text-white/75">
                                        5G
                                    </span>
                                </div>
                                <div className="h-[490px] overflow-hidden rounded-b-[26px] bg-white sm:h-[min(575px,calc(100vh-245px))]">
                                    <ScaledThemeIframe
                                        themeKey={activeTheme.key}
                                        themeName={activeTheme.name}
                                        device="mobile"
                                    />
                                </div>
                                <div className="mt-1.5 flex justify-center">
                                    <span className="h-1 w-20 rounded-full bg-white/30" />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Pedestal Base Reflection */}
                    <div className="mt-2.5 h-2 w-3/4 max-w-md rounded-full bg-gradient-to-r from-transparent via-white/90 to-transparent shadow-sm" />

                    {/* Active Theme Indicator Dots */}
                    <div className="mt-2 flex items-center gap-1.5">
                        {themes.map((t, idx) => (
                            <button
                                key={t.key}
                                type="button"
                                aria-label={`Preview ${t.name}`}
                                onClick={() => handleSelectTheme(idx)}
                                className={cn(
                                    'h-1.5 !rounded-full transition-all',
                                    idx === activeIndex
                                        ? 'w-6 bg-[#6e00b3]'
                                        : 'w-2 bg-[#cfc7df] hover:bg-[#a99bc4]',
                                )}
                            />
                        ))}
                    </div>

                    {/* Device Switcher Pill Bar (Round selection, no top/bottom outer padding) */}
                    <div className="mt-2.5 inline-flex items-center gap-1 overflow-hidden !rounded-full border border-[#e2dced] bg-white p-0 shadow-md select-none">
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
                                        'inline-flex items-center gap-1.5 !rounded-full px-5 py-2.5 text-xs font-semibold transition',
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

            {/* Right Column: EXPLORE Website Themes (Distinct card colors, rounded corners, and spacing) */}
            <aside className="rounded-3xl border border-[#e6e2f0] bg-[#f7f6fb] p-5 shadow-[0_20px_50px_-24px_rgba(18,16,26,0.14)] sm:p-6">
                <div className="mb-5">
                    <div className="text-[11px] font-bold tracking-[0.16em] text-[#6e00b3] uppercase">
                        Explore
                    </div>
                    <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#12101a]">
                        Website Themes
                    </h2>
                    <p className="mt-1 text-xs text-[#645e73]">
                        Scroll down the page to preview each actual theme live
                        in the frame.
                    </p>
                </div>

                <div className="flex flex-col gap-5">
                    {themes.map((theme, idx) => {
                        const palette = resolvePalette(theme);
                        const isActive = idx === activeIndex;
                        const thumbSrc =
                            THUMBNAIL_IMAGES[idx % THUMBNAIL_IMAGES.length];

                        return (
                            <button
                                key={theme.key}
                                ref={(el) => {
                                    cardRefs.current[idx] = el;
                                }}
                                type="button"
                                onClick={() => handleSelectTheme(idx)}
                                className={cn(
                                    'group flex w-full items-center gap-4 !rounded-3xl border p-4 text-left transition-all duration-300',
                                    isActive
                                        ? 'border-[#6e00b3] bg-[#f2ebff] shadow-[0_18px_36px_-16px_rgba(110,0,179,0.42)] ring-2 ring-[#6e00b3]/25'
                                        : 'border-[#e3def0] bg-[#ffffff] shadow-xs hover:border-[#cbbfe2] hover:bg-[#fcfbfe] hover:shadow-md',
                                )}
                            >
                                {/* Bigger Campus Thumbnail */}
                                <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border border-black/10 shadow-xs">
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
                                    <div className="flex items-start justify-between gap-2">
                                        <span className="text-[15px] leading-snug font-bold text-[#12101a]">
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
