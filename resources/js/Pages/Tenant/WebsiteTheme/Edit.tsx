import { Link, useForm } from '@inertiajs/react';
import TenantLayout from '@/Layouts/TenantLayout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolTheme } from '@/types/school';
import React from 'react';

type ThemePalette = SchoolTheme;

type ThemeSettingsForm = {
    theme_key: string;
};

type Props = {
    settings: ThemeSettingsForm;
    themes: Record<string, string>;
    themePalettes: Record<string, ThemePalette>;
    hasPaidThemeAccess: boolean;
    previewUrl: string;
};

export default function WebsiteThemeEdit({
    settings,
    themes,
    themePalettes,
    hasPaidThemeAccess,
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
    const selectedThemeRequiresPaidPlan = selectedTheme?.access === 'paid';
    const selectedThemeLocked =
        selectedThemeRequiresPaidPlan && !hasPaidThemeAccess;

    const selectTheme = (themeKey: string) => {
        form.setData('theme_key', themeKey);
    };

    const applyTheme = (themeKey: string) => {
        const theme = themePalettes[themeKey];

        if (theme?.access === 'paid' && !hasPaidThemeAccess) {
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

                            {!hasPaidThemeAccess && (
                                <div className="alert alert-info mb-4">
                                    Free plans can preview paid themes, but
                                    applying them requires an active paid plan.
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
                                        const isPaidTheme =
                                            palette.access === 'paid';
                                        const locked =
                                            isPaidTheme &&
                                            !hasPaidThemeAccess;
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
                                                                disabled={
                                                                    form.processing ||
                                                                    locked
                                                                }
                                                            >
                                                                {locked
                                                                    ? 'Paid only'
                                                                    : form.processing &&
                                                                        active
                                                                      ? 'Applying...'
                                                                      : isLiveTheme
                                                                        ? 'Live theme'
                                                                        : 'Apply theme'}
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
                                            className={`badge ${selectedThemeRequiresPaidPlan ? 'text-bg-dark' : 'text-bg-light border'}`}
                                        >
                                            {selectedThemeRequiresPaidPlan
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
                                    Upgrade to a paid plan to apply this theme.
                                </div>
                            )}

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
                                        form.processing || selectedThemeLocked
                                    }
                                    onClick={(event) => {
                                        event.preventDefault();
                                        applyTheme(form.data.theme_key);
                                    }}
                                >
                                    {selectedThemeLocked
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
