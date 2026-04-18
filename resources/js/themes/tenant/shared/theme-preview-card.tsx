import { cn } from '@/lib/utils';
import type React from 'react';
import type { TenantThemePreviewProps } from '../types';

export type ThemePreviewConfig = {
    buttonClassName?: string;
    buttonStyle?: React.CSSProperties;
    chromeClassName?: string;
    chromeStyle?: React.CSSProperties;
    navClassName?: string;
    navPillClassName?: string;
    heroClassName?: string;
    heroStyle?: React.CSSProperties;
    panelClassName?: string;
    panelStyle?: React.CSSProperties;
    footerClassName?: string;
    footerStyle?: React.CSSProperties;
    activeRingStyle?: React.CSSProperties;
};

export default function ThemePreviewCard({
    manifest,
    active,
    onSelect,
    config,
}: TenantThemePreviewProps & {
    config?: ThemePreviewConfig;
}) {
    const { palette } = manifest;

    return (
        <button
            type="button"
            className={cn(
                'w-100 rounded-4 border-0 p-0 text-start shadow-sm overflow-hidden position-relative',
                config?.buttonClassName,
            )}
            onClick={onSelect}
            style={{
                backgroundColor: '#ffffff',
                boxShadow: active
                    ? `0 0 0 2px ${palette.primary}, 0 22px 44px -26px ${palette.primary}`
                    : '0 18px 36px -28px rgba(15, 23, 42, 0.28)',
                ...config?.buttonStyle,
                ...(active ? config?.activeRingStyle : undefined),
            }}
        >
            <div
                className={cn(
                    'px-3 pt-3 pb-0',
                    config?.chromeClassName,
                )}
                style={config?.chromeStyle}
            >
                <div
                    className={cn(
                        'rounded-top-4 px-3 py-3',
                        config?.navClassName,
                    )}
                    style={{
                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                        color: '#ffffff',
                    }}
                >
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <div>
                            <div className="small text-uppercase fw-semibold opacity-75">
                                {manifest.name}
                            </div>
                            <div className="fw-semibold">
                                Tenant Website Theme
                            </div>
                        </div>
                        <div className="d-flex flex-column align-items-end gap-2">
                            <span
                                className={cn(
                                    'rounded-pill px-3 py-1 small fw-semibold',
                                    config?.navPillClassName,
                                )}
                                style={{
                                    backgroundColor: palette.accent,
                                    color: palette.ink,
                                }}
                            >
                                {manifest.access === 'paid' ? 'Paid' : 'Free'}
                            </span>
                            <span
                                className="rounded-pill px-3 py-1 small fw-semibold"
                                style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.18)',
                                    color: '#ffffff',
                                }}
                            >
                                {active ? 'Selected' : 'Preview'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div
                className={cn('px-3 py-3', config?.heroClassName)}
                style={{
                    backgroundColor: palette.surface,
                    color: palette.ink,
                    ...config?.heroStyle,
                }}
            >
                <div className="fw-semibold">Header • Navigation • Hero</div>
                <div className="small mt-2" style={{ lineHeight: 1.55 }}>
                    {manifest.description}
                </div>

                <div className="row g-2 mt-1">
                    <div className="col-7">
                        <div
                            className={cn('rounded-4 p-3 h-100', config?.panelClassName)}
                            style={{
                                background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                color: '#ffffff',
                                minHeight: 88,
                                ...config?.panelStyle,
                            }}
                        >
                            <div className="small text-uppercase opacity-75 fw-semibold">
                                Homepage Hero
                            </div>
                            <div className="fw-semibold mt-2">
                                Admissions & updates
                            </div>
                        </div>
                    </div>
                    <div className="col-5">
                        <div
                            className="rounded-4 h-100 p-3 border"
                            style={{
                                backgroundColor: '#ffffff',
                                borderColor: palette.accent,
                                minHeight: 88,
                            }}
                        >
                            <div className="small text-uppercase text-muted fw-semibold">
                                Content
                            </div>
                            <div className="mt-2 d-flex gap-2 flex-wrap">
                                {[palette.primary, palette.secondary, palette.accent]
                                    .map((color) => (
                                        <span
                                            key={color}
                                            className="rounded-circle border"
                                            style={{
                                                width: 16,
                                                height: 16,
                                                display: 'inline-block',
                                                backgroundColor: color,
                                            }}
                                        />
                                    ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div
                className={cn('px-3 pb-3 pt-0', config?.footerClassName)}
                style={config?.footerStyle}
            >
                <div
                    className="rounded-bottom-4 px-3 py-3"
                    style={{
                        backgroundColor: palette.ink,
                        color: '#ffffff',
                    }}
                >
                    <div className="small text-uppercase fw-semibold opacity-75">
                        Footer
                    </div>
                    <div className="small mt-2 opacity-85">
                        School info, quick links, and branded closing section.
                    </div>
                </div>
            </div>
        </button>
    );
}
