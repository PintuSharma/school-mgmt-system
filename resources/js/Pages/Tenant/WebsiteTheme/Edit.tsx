import { Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Check,
    ExternalLink,
    Loader2,
    Lock,
    Monitor,
    Smartphone,
    Sparkles,
    X,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import TenantLayout from '@/Layouts/TenantLayout';
import type { SchoolTheme } from '@/types/school';

type ThemePalette = SchoolTheme;

type ThemeSettingsForm = {
    theme_key: string;
};

type ThemeAccessState = {
    is_unlocked: boolean;
    requires_paid_plan: boolean;
    requires_separate_payment: boolean;
    checkout_url: string | null;
    is_checkout_available: boolean;
    payment_product_name: string | null;
    payment_product_price: string | null;
    payment_product_currency: string | null;
};

type Props = {
    settings: ThemeSettingsForm;
    themes: Record<string, string>;
    themePalettes: Record<string, ThemePalette>;
    themeAccess: Record<string, ThemeAccessState>;
    previewUrl: string;
};

type PreviewDevice = 'desktop' | 'mobile';
type FilterTab = 'all' | 'free' | 'paid';

function LiveCardPreview({
    src,
    palette,
    title,
}: {
    src: string;
    palette: ThemePalette;
    title: string;
}) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const [shouldLoad, setShouldLoad] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const [scale, setScale] = useState(0.28);

    useEffect(() => {
        const el = containerRef.current;

        if (!el) {
return;
}

        const updateScale = () => {
            if (el.clientWidth > 0) {
                setScale(el.clientWidth / 1280);
            }
        };

        updateScale();

        const resizeObserver = new ResizeObserver(updateScale);
        resizeObserver.observe(el);

        const intersectionObserver = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setShouldLoad(true);
                    intersectionObserver.disconnect();
                }
            },
            { rootMargin: '250px' },
        );
        intersectionObserver.observe(el);

        return () => {
            resizeObserver.disconnect();
            intersectionObserver.disconnect();
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100"
            style={{ backgroundColor: palette.surface }}
        >
            {/* Instant Palette Skeleton */}
            <div
                className={`absolute inset-0 flex flex-col justify-between p-4 transition-opacity duration-300 ${
                    loaded ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
                style={{
                    background: `linear-gradient(135deg, ${palette.primary}18, ${palette.surface} 55%, ${palette.secondary}20)`,
                }}
            >
                <div className="flex items-center justify-between">
                    <div
                        className="h-2.5 w-20 rounded-full opacity-70"
                        style={{ backgroundColor: palette.primary }}
                    />
                    <div className="flex gap-1.5">
                        <span
                            className="h-2 w-8 rounded-full opacity-40"
                            style={{ backgroundColor: palette.ink }}
                        />
                        <span
                            className="h-2 w-8 rounded-full opacity-40"
                            style={{ backgroundColor: palette.ink }}
                        />
                    </div>
                </div>
                <div className="space-y-2">
                    <div
                        className="h-4 w-3/5 rounded-full opacity-75"
                        style={{ backgroundColor: palette.primary }}
                    />
                    <div
                        className="h-2.5 w-2/5 rounded-full opacity-35"
                        style={{ backgroundColor: palette.ink }}
                    />
                </div>
                <div className="flex items-center justify-between">
                    <div
                        className="h-6 w-20 rounded-full opacity-85"
                        style={{ backgroundColor: palette.accent }}
                    />
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold text-slate-600 shadow-xs backdrop-blur-xs">
                        <Loader2 className="h-3 w-3 animate-spin text-indigo-600" />
                        Loading preview
                    </span>
                </div>
            </div>

            {/* Scaled Live Theme Iframe */}
            {shouldLoad && (
                <iframe
                    src={src}
                    title={`${title} live preview`}
                    loading="lazy"
                    tabIndex={-1}
                    onLoad={() => {
                        window.setTimeout(() => setLoaded(true), 150);
                    }}
                    className={`pointer-events-none absolute top-0 left-0 h-[800px] w-[1280px] origin-top-left border-0 bg-white transition-opacity duration-500 select-none ${
                        loaded ? 'opacity-100' : 'opacity-0'
                    }`}
                    style={{
                        transform: `scale(${scale})`,
                    }}
                />
            )}
        </div>
    );
}

export default function WebsiteThemeEdit({
    settings,
    themes,
    themePalettes,
    themeAccess,
    previewUrl,
}: Props) {
    const form = useForm<ThemeSettingsForm>(settings);
    const [filter, setFilter] = useState<FilterTab>('all');
    const [previewModal, setPreviewModal] = useState<{
        themeKey: string;
        device: PreviewDevice;
    } | null>(null);
    const [iframeLoading, setIframeLoading] = useState(false);

    const fallbackTheme = Object.values(themePalettes)[0];

    const themeEntries = useMemo(() => {
        return Object.entries(themes).filter(([key]) => {
            if (filter === 'all') {
return true;
}

            const palette = themePalettes[key] ?? fallbackTheme;

            if (!palette) {
return true;
}

            return filter === 'paid'
                ? palette.access === 'paid'
                : palette.access !== 'paid';
        });
    }, [themes, filter, themePalettes, fallbackTheme]);

    if (!fallbackTheme) {
        return null;
    }

    const themeStateFor = (themeKey: string): ThemeAccessState => {
        const access = themeAccess[themeKey];

        return {
            is_unlocked: access?.is_unlocked ?? true,
            requires_paid_plan: access?.requires_paid_plan ?? false,
            requires_separate_payment:
                access?.requires_separate_payment ?? false,
            checkout_url: access?.checkout_url ?? null,
            is_checkout_available: access?.is_checkout_available ?? false,
            payment_product_name: access?.payment_product_name ?? null,
            payment_product_price: access?.payment_product_price ?? null,
            payment_product_currency:
                access?.payment_product_currency ?? null,
        };
    };

    const applyTheme = (themeKey: string) => {
        const access = themeStateFor(themeKey);

        if (access.requires_separate_payment && !access.is_unlocked) {
            if (access.checkout_url && typeof window !== 'undefined') {
                window.location.assign(access.checkout_url);
            }

            return;
        }

        if (access.requires_paid_plan && !access.is_unlocked) {
            return;
        }

        form.setData('theme_key', themeKey);
        form.clearErrors('theme_key');
        form.transform(() => ({
            theme_key: themeKey,
        }));
        form.patch('/website-theme', {
            preserveScroll: true,
            onFinish: () => {
                form.transform((data) => data);
            },
        });
    };

    const previewHrefFor = (themeKey: string) => {
        if (typeof window === 'undefined') {
            const separator = previewUrl.includes('?') ? '&' : '?';

            return `${previewUrl}${separator}preview_theme=${encodeURIComponent(themeKey)}`;
        }

        const url = new URL(previewUrl, window.location.origin);
        url.searchParams.set('preview_theme', themeKey);

        return url.toString();
    };

    const openPreview = (themeKey: string, device: PreviewDevice) => {
        setIframeLoading(true);
        setPreviewModal({ themeKey, device });
    };

    const buttonLabelFor = (themeKey: string, isLiveTheme: boolean) => {
        const access = themeStateFor(themeKey);

        if (access.requires_separate_payment && !access.is_unlocked) {
            return access.is_checkout_available ? 'Buy Theme' : 'Unavailable';
        }

        if (access.requires_paid_plan && !access.is_unlocked) {
            return 'Paid Plan';
        }

        if (form.processing && form.data.theme_key === themeKey) {
            return 'Applying...';
        }

        return isLiveTheme ? 'Live Theme' : 'Apply Theme';
    };

    const buttonDisabledFor = (themeKey: string) => {
        const access = themeStateFor(themeKey);

        if (form.processing) {
return true;
}

        if (access.requires_separate_payment && !access.is_unlocked) {
            return !access.is_checkout_available;
        }

        if (access.requires_paid_plan && !access.is_unlocked) {
            return true;
        }

        return false;
    };

    const livePalette = themePalettes[settings.theme_key] ?? fallbackTheme;
    const modalPalette = previewModal
        ? (themePalettes[previewModal.themeKey] ?? fallbackTheme)
        : null;
    const modalIsLive = previewModal?.themeKey === settings.theme_key;

    return (
        <div className="w-full space-y-6">
            {/* Premium Top Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200/90 bg-white/95 px-4 py-2.5 shadow-sm backdrop-blur-xs">
                <div className="flex flex-wrap items-center gap-3">
                    <div
                        className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-slate-100"
                        style={{ borderRadius: '9999px' }}
                    >
                        {(['all', 'free', 'paid'] as FilterTab[]).map(
                            (tab) => (
                                <button
                                    key={tab}
                                    type="button"
                                    onClick={() => setFilter(tab)}
                                    style={{ borderRadius: '9999px' }}
                                    className={`rounded-full px-4 py-2 text-xs font-semibold capitalize transition ${
                                        filter === tab
                                            ? 'bg-black text-white shadow-sm'
                                            : 'text-slate-600 hover:text-black'
                                    }`}
                                >
                                    {tab === 'all'
                                        ? `All Themes (${Object.keys(themes).length})`
                                        : `${tab} Themes`}
                                </button>
                            ),
                        )}
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/90 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
                        <span
                            className="inline-block h-2.5 w-2.5 rounded-full ring-2 ring-emerald-200"
                            style={{ backgroundColor: livePalette.primary }}
                        />
                        Active: {livePalette.name}
                    </span>
                </div>

                <div className="flex items-center gap-2.5">
                    <a
                        href={previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
                    >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open Live Site
                    </a>
                    <Link
                        href="/website-settings"
                        style={{ borderRadius: '9999px' }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 no-underline shadow-2xs transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Settings
                    </Link>
                </div>
            </div>

            {form.errors.theme_key && (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                    {form.errors.theme_key}
                </div>
            )}

            {/* Premium Theme Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {themeEntries.map(([value, label]) => {
                    const palette = themePalettes[value] ?? fallbackTheme;
                    const isLiveTheme = settings.theme_key === value;
                    const access = themeStateFor(value);
                    const isPaidTheme = palette.access === 'paid';
                    const isLocked =
                        !access.is_unlocked &&
                        (access.requires_paid_plan ||
                            access.requires_separate_payment);

                    return (
                        <div
                            key={value}
                            className={`group flex flex-col overflow-hidden rounded-3xl border bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${
                                isLiveTheme
                                    ? 'border-emerald-500 ring-2 ring-emerald-100'
                                    : 'border-slate-200/90 hover:border-indigo-200'
                            }`}
                        >
                            {/* Browser Chrome + Live Theme Preview */}
                            <div className="relative border-b border-slate-100">
                                <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/90 px-4 py-2.5">
                                    <div className="flex items-center gap-1.5">
                                        <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase ${
                                                isPaidTheme
                                                    ? 'bg-slate-900 text-white'
                                                    : 'border border-slate-200 bg-white text-slate-600'
                                            }`}
                                        >
                                            {isPaidTheme && (
                                                <Sparkles className="h-2.5 w-2.5 text-amber-300" />
                                            )}
                                            {isPaidTheme ? 'Pro' : 'Free'}
                                        </span>

                                        {isLiveTheme ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-2xs">
                                                <Check className="h-2.5 w-2.5" />
                                                Live
                                            </span>
                                        ) : isLocked ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                                                <Lock className="h-2.5 w-2.5" />
                                                Locked
                                            </span>
                                        ) : null}
                                    </div>
                                </div>

                                <div
                                    onClick={() =>
                                        openPreview(value, 'desktop')
                                    }
                                    className="cursor-pointer"
                                >
                                    <LiveCardPreview
                                        src={previewHrefFor(value)}
                                        palette={palette}
                                        title={palette.name || label}
                                    />
                                </div>
                            </div>

                            {/* Card Body */}
                            <div className="flex flex-1 flex-col justify-between p-5">
                                <div>
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-base font-bold tracking-tight text-slate-900">
                                            {palette.name || label}
                                        </h3>
                                        <div className="flex items-center gap-1">
                                            {[
                                                palette.primary,
                                                palette.secondary,
                                                palette.accent,
                                            ].map((color) => (
                                                <span
                                                    key={color}
                                                    className="h-3.5 w-3.5 rounded-full border border-black/10 shadow-2xs"
                                                    style={{
                                                        backgroundColor: color,
                                                    }}
                                                    title={color}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
                                        {palette.description}
                                    </p>

                                    {access.requires_separate_payment &&
                                        !access.is_unlocked &&
                                        access.payment_product_price &&
                                        access.payment_product_currency && (
                                            <div className="mt-2.5 inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold text-indigo-700">
                                                One-time unlock:{' '}
                                                {
                                                    access.payment_product_currency
                                                }{' '}
                                                {access.payment_product_price}
                                            </div>
                                        )}
                                </div>

                                {/* Round Action Buttons */}
                                <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => applyTheme(value)}
                                        disabled={buttonDisabledFor(value)}
                                        style={{ borderRadius: '9999px' }}
                                        className={`flex-1 rounded-full px-4 py-2.5 text-xs font-semibold shadow-xs transition disabled:opacity-60 ${
                                            isLiveTheme
                                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                                : 'bg-black text-white hover:bg-neutral-800'
                                        }`}
                                    >
                                        {buttonLabelFor(value, isLiveTheme)}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            openPreview(value, 'desktop')
                                        }
                                        style={{ borderRadius: '9999px' }}
                                        title="Preview on Computer"
                                        aria-label={`Preview ${palette.name} on Computer`}
                                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-black hover:bg-black hover:text-white"
                                    >
                                        <Monitor className="h-4 w-4" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            openPreview(value, 'mobile')
                                        }
                                        style={{ borderRadius: '9999px' }}
                                        title="Preview on Mobile"
                                        aria-label={`Preview ${palette.name} on Mobile`}
                                        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-black hover:bg-black hover:text-white"
                                    >
                                        <Smartphone className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Live Computer / Mobile Preview Modal */}
            {previewModal && modalPalette && (
                <div className="fixed inset-0 z-50 flex flex-col bg-slate-950/80 backdrop-blur-sm">
                    {/* Modal Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 bg-black px-5 py-3 text-white">
                        <div className="flex items-center gap-3">
                            <span
                                className="h-3.5 w-3.5 rounded-full ring-2 ring-white/25"
                                style={{
                                    backgroundColor: modalPalette.primary,
                                }}
                            />
                            <div>
                                <div className="text-sm font-bold">
                                    {modalPalette.name}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                    {previewModal.device === 'desktop'
                                        ? 'Computer (Desktop) Preview'
                                        : 'Mobile Preview (390px)'}
                                </div>
                            </div>
                        </div>

                        {/* Round Device Switcher */}
                        <div
                            className="inline-flex items-center overflow-hidden rounded-full border border-neutral-700 bg-neutral-900"
                            style={{ borderRadius: '9999px' }}
                        >
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewModal((prev) =>
                                        prev
                                            ? { ...prev, device: 'desktop' }
                                            : null,
                                    )
                                }
                                style={{ borderRadius: '9999px' }}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                    previewModal.device === 'desktop'
                                        ? 'bg-white text-black shadow-sm'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                <Monitor className="h-3.5 w-3.5" />
                                Computer
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    setPreviewModal((prev) =>
                                        prev
                                            ? { ...prev, device: 'mobile' }
                                            : null,
                                    )
                                }
                                style={{ borderRadius: '9999px' }}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                    previewModal.device === 'mobile'
                                        ? 'bg-white text-black shadow-sm'
                                        : 'text-slate-300 hover:text-white'
                                }`}
                            >
                                <Smartphone className="h-3.5 w-3.5" />
                                Mobile
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <a
                                href={previewHrefFor(previewModal.themeKey)}
                                target="_blank"
                                rel="noreferrer"
                                style={{ borderRadius: '9999px' }}
                                className="inline-flex items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 no-underline transition hover:bg-neutral-800"
                            >
                                <ExternalLink className="h-3.5 w-3.5" />
                                New Tab
                            </a>
                            <button
                                type="button"
                                onClick={() =>
                                    applyTheme(previewModal.themeKey)
                                }
                                disabled={buttonDisabledFor(
                                    previewModal.themeKey,
                                )}
                                style={{ borderRadius: '9999px' }}
                                className="inline-flex items-center rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black transition hover:bg-slate-200 disabled:opacity-60"
                            >
                                {buttonLabelFor(
                                    previewModal.themeKey,
                                    modalIsLive,
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setPreviewModal(null)}
                                aria-label="Close preview"
                                style={{ borderRadius: '9999px' }}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900 text-slate-300 transition hover:bg-neutral-800 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Preview Viewport */}
                    <div className="relative flex flex-1 items-center justify-center overflow-auto p-4">
                        {iframeLoading && (
                            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                                <div className="flex items-center gap-2 rounded-full bg-slate-900/90 px-4 py-2 text-xs font-semibold text-white shadow-lg">
                                    <Loader2 className="h-4 w-4 animate-spin text-indigo-400" />
                                    Loading preview...
                                </div>
                            </div>
                        )}

                        {previewModal.device === 'desktop' ? (
                            <div className="h-full w-full overflow-hidden rounded-2xl border border-slate-700 bg-white shadow-2xl">
                                <iframe
                                    key={previewModal.themeKey}
                                    src={previewHrefFor(previewModal.themeKey)}
                                    title={`${modalPalette.name} desktop preview`}
                                    onLoad={() => setIframeLoading(false)}
                                    className="h-full w-full border-0"
                                />
                            </div>
                        ) : (
                            <div className="flex h-full max-h-[820px] w-[390px] max-w-full flex-col overflow-hidden rounded-[36px] border-[10px] border-slate-900 bg-white shadow-2xl ring-1 ring-white/15">
                                <div className="flex h-6 shrink-0 items-center justify-center bg-slate-900">
                                    <div className="h-1.5 w-16 rounded-full bg-slate-700" />
                                </div>
                                <iframe
                                    key={previewModal.themeKey}
                                    src={previewHrefFor(previewModal.themeKey)}
                                    title={`${modalPalette.name} mobile preview`}
                                    onLoad={() => setIframeLoading(false)}
                                    className="h-full w-full flex-1 border-0"
                                />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

WebsiteThemeEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Website Theme">{page}</TenantLayout>
);
