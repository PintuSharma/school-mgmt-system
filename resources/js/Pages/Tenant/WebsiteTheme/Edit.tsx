import { Link, useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolTheme } from '@/types/school';
import React from 'react';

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

export default function WebsiteThemeEdit({
    settings,
    themes,
    themePalettes,
    themeAccess,
    previewUrl,
}: Props) {
    const form = useForm<ThemeSettingsForm>(settings);
    const fallbackTheme = Object.values(themePalettes)[0];

    if (!fallbackTheme) {
        return null;
    }

    const selectedTheme =
        themePalettes[form.data.theme_key] ?? fallbackTheme;
    const hasUnsavedChanges = form.data.theme_key !== settings.theme_key;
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
    const selectedThemeAccess = themeStateFor(form.data.theme_key);
    const selectedThemeRequiresPaidPlan =
        selectedThemeAccess.requires_paid_plan;
    const selectedThemeRequiresSeparatePayment =
        selectedThemeAccess.requires_separate_payment;
    const selectedThemeLocked =
        !selectedThemeAccess.is_unlocked &&
        (selectedThemeRequiresPaidPlan ||
            selectedThemeRequiresSeparatePayment);
    const hasSeparatelyPaidThemes = Object.values(themeAccess).some(
        (access) => access.requires_separate_payment,
    );

    const selectTheme = (themeKey: string) => {
        form.setData('theme_key', themeKey);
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

        selectTheme(themeKey);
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

    const buttonLabelFor = (
        themeKey: string,
        isLiveTheme: boolean,
        active: boolean,
    ) => {
        const access = themeStateFor(themeKey);

        if (access.requires_separate_payment && !access.is_unlocked) {
            return access.is_checkout_available ? 'Buy theme' : 'Unavailable';
        }

        if (access.requires_paid_plan && !access.is_unlocked) {
            return 'Paid plan required';
        }

        if (form.processing && active) {
            return 'Applying...';
        }

        return isLiveTheme ? 'Live theme' : 'Apply theme';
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

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                applyTheme(form.data.theme_key);
            }}
        >
            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="card shadow-sm">
                        <div className="card-body">
                            <div className="d-flex align-items-start justify-content-between mb-4 flex-wrap gap-3">
                                <div>
                                    <h1 className="h3 mb-1">Website theme</h1>
                                    <p className="mb-0 text-muted">
                                        Preview a tenant website theme in a new
                                        window, then save the one you want to
                                        make live.
                                    </p>
                                </div>
                                <Link
                                    href="/website-settings"
                                    className="btn btn-outline-secondary"
                                >
                                    Back to website settings
                                </Link>
                            </div>

                            {form.errors.theme_key && (
                                <div className="alert alert-danger mb-4">
                                    {form.errors.theme_key}
                                </div>
                            )}

                            {hasSeparatelyPaidThemes && (
                                <div className="alert alert-info mb-4">
                                    You can preview every theme first. Separately
                                    paid themes open their own one-time payment
                                    page when you try to apply them, and that
                                    purchase stays separate from your school
                                    plan.
                                </div>
                            )}

                            <div className="row g-3">
                                {Object.entries(themes).map(
                                    ([value, label]) => {
                                        const palette =
                                            themePalettes[value] ??
                                            selectedTheme;
                                        const active =
                                            form.data.theme_key === value;
                                        const isLiveTheme =
                                            settings.theme_key === value;
                                        const access = themeStateFor(value);
                                        const isPaidTheme = palette.access === 'paid';
                                        const themeModule =
                                            resolveTenantTheme(value);
                                        const PreviewCard =
                                            themeModule.PreviewCard;

                                        return (
                                            <div
                                                key={value}
                                                className="col-md-6"
                                            >
                                                <div className="card h-100 border-0 shadow-sm">
                                                    <div className="card-body p-0">
                                                        <PreviewCard
                                                            manifest={{
                                                                key: value,
                                                                name: palette.name,
                                                                description:
                                                                    palette.description,
                                                                access:
                                                                    palette.access,
                                                                palette: {
                                                                    primary:
                                                                        palette.primary,
                                                                    secondary:
                                                                        palette.secondary,
                                                                    accent: palette.accent,
                                                                    surface:
                                                                        palette.surface,
                                                                    ink: palette.ink,
                                                                },
                                                            }}
                                                            active={active}
                                                            onSelect={() =>
                                                                selectTheme(
                                                                    value,
                                                                )
                                                            }
                                                        />
                                                    </div>
                                                    <div className="card-footer border-0 bg-white pt-0">
                                                        <div className="mb-2 d-flex align-items-center justify-content-between gap-2">
                                                            <span
                                                                className={`badge ${isPaidTheme ? 'text-bg-dark' : 'text-bg-light border'}`}
                                                            >
                                                                {isPaidTheme
                                                                    ? 'Paid theme'
                                                                    : 'Free theme'}
                                                            </span>
                                                            <span className="small text-muted">
                                                                {label}
                                                            </span>
                                                        </div>
                                                        <div className="d-flex gap-2">
                                                            <button
                                                                type="button"
                                                                className={`btn flex-fill ${isLiveTheme ? 'btn-primary' : 'btn-outline-primary'}`}
                                                                onClick={() =>
                                                                    applyTheme(
                                                                        value,
                                                                    )
                                                                }
                                                                disabled={buttonDisabledFor(
                                                                    value,
                                                                )}
                                                            >
                                                                {buttonLabelFor(
                                                                    value,
                                                                    isLiveTheme,
                                                                    active,
                                                                )}
                                                            </button>
                                                            <a
                                                                href={previewHrefFor(
                                                                    value,
                                                                )}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="btn btn-outline-secondary flex-fill"
                                                            >
                                                                Preview
                                                            </a>
                                                        </div>
                                                        {access.requires_separate_payment &&
                                                        !access.is_unlocked &&
                                                        access.payment_product_price &&
                                                        access.payment_product_currency ? (
                                                            <div className="mt-2 small text-muted">
                                                                One-time unlock:{' '}
                                                                {
                                                                    access.payment_product_currency
                                                                }{' '}
                                                                {
                                                                    access.payment_product_price
                                                                }
                                                            </div>
                                                        ) : null}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    },
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    {selectedTheme && (
                        <div className="card shadow-sm">
                            <div className="card-body">
                                <div className="d-flex align-items-start justify-content-between gap-3">
                                    <div>
                                        <h2 className="h5 mb-1">
                                            {selectedTheme.name}
                                        </h2>
                                        <p className="small mb-0 text-muted">
                                            {selectedTheme.description}
                                        </p>
                                    </div>
                                    <div className="d-flex flex-column align-items-end gap-2">
                                        <span
                                            className={`badge ${selectedTheme.access === 'paid' ? 'text-bg-dark' : 'text-bg-light border'}`}
                                        >
                                            {selectedTheme.access === 'paid'
                                                ? 'Paid theme'
                                                : 'Free theme'}
                                        </span>
                                        <span
                                            className={`badge ${hasUnsavedChanges ? 'text-bg-warning' : 'text-bg-success'}`}
                                        >
                                            {hasUnsavedChanges
                                                ? 'Unsaved selection'
                                                : 'Live theme'}
                                        </span>
                                    </div>
                                </div>

                                <div className="d-flex mt-3 flex-wrap gap-2">
                                    {[
                                        selectedTheme.primary,
                                        selectedTheme.secondary,
                                        selectedTheme.accent,
                                        selectedTheme.surface,
                                    ].map((color) => (
                                        <span
                                            key={color}
                                            className="rounded-circle border"
                                            style={{
                                                width: 20,
                                                height: 20,
                                                backgroundColor: color,
                                                display: 'inline-block',
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="card mt-4 shadow-sm">
                        <div className="card-body">
                            <h2 className="h5 mb-1">Theme actions</h2>
                            <p className="small mb-3 text-muted">
                                Open the selected design on the public homepage
                                in a new window, or apply the selected theme to
                                make it live for visitors.
                            </p>

                            {selectedThemeLocked && (
                                <div className="alert alert-warning py-2">
                                    {selectedThemeRequiresSeparatePayment
                                        ? 'This theme is sold separately. Preview it anytime, then use the payment page to unlock and apply it for this school.'
                                        : 'Upgrade to a paid plan to apply this theme.'}
                                </div>
                            )}

                            {selectedThemeRequiresSeparatePayment &&
                            selectedThemeAccess.payment_product_price &&
                            selectedThemeAccess.payment_product_currency ? (
                                <div className="alert alert-light border py-2">
                                    One-time unlock:{' '}
                                    {
                                        selectedThemeAccess.payment_product_currency
                                    }{' '}
                                    {selectedThemeAccess.payment_product_price}.
                                    This purchase is separate from your school
                                    plan.
                                </div>
                            ) : null}

                            <div className="d-grid gap-2">
                                <a
                                    href={previewHrefFor(form.data.theme_key)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-outline-primary"
                                >
                                    Preview in new window
                                </a>
                                <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-outline-secondary"
                                >
                                    Open current website
                                </a>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    disabled={
                                        buttonDisabledFor(
                                            form.data.theme_key,
                                        )
                                    }
                                    onClick={(event) => {
                                        event.preventDefault();
                                        applyTheme(form.data.theme_key);
                                    }}
                                >
                                    {selectedThemeRequiresSeparatePayment &&
                                    !selectedThemeAccess.is_unlocked
                                        ? 'Buy and apply theme'
                                        : selectedThemeLocked
                                        ? 'Paid plan required'
                                        : form.processing
                                          ? 'Applying selected theme...'
                                          : 'Apply selected theme'}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="card mt-4 shadow-sm">
                        <div className="card-body">
                            <h2 className="h5 mb-1">How it works</h2>
                            <p className="small mb-0 text-muted">
                                Preview does not change the live school website.
                                The theme goes live when you use Apply theme.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}

WebsiteThemeEdit.layout = (page: React.ReactNode) => (
    <TenantLayout title="Website Theme">{page}</TenantLayout>
);
