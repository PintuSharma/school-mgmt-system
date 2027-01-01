import { cn } from '@/lib/utils';
import type { TenantThemePreviewProps } from '../types';

export default function SamsunDarkThemePreview({
    manifest,
    active,
    onSelect,
}: TenantThemePreviewProps) {
    const { palette } = manifest;

    return (
        <button
            type="button"
            className={cn(
                'w-100 rounded-4 border-0 p-0 text-start overflow-hidden position-relative',
            )}
            onClick={onSelect}
            style={{
                backgroundColor: '#000000',
                color: '#ffffff',
                boxShadow: active
                    ? `0 0 0 2px ${palette.primary}, 0 22px 44px -22px ${palette.primary}`
                    : '0 18px 36px -24px rgba(0, 0, 0, 0.7)',
            }}
        >
            <div className="px-3 pt-3 pb-0">
                <div
                    className="rounded-top-4 px-3 py-3"
                    style={{
                        background: `linear-gradient(135deg, #09090b 0%, ${palette.secondary} 65%, ${palette.primary} 100%)`,
                        color: '#ffffff',
                        border: '1px solid rgba(255,255,255,0.1)',
                    }}
                >
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <div>
                            <div className="small text-uppercase fw-semibold opacity-75">
                                {manifest.name}
                            </div>
                            <div className="fw-semibold">
                                OLED Dark Flagship
                            </div>
                        </div>
                        <div className="d-flex flex-column align-items-end gap-2">
                            <span
                                className="rounded-pill px-3 py-1 small fw-semibold"
                                style={{
                                    backgroundColor: palette.primary,
                                    color: '#ffffff',
                                }}
                            >
                                Free
                            </span>
                            <span
                                className="rounded-pill px-3 py-1 small fw-semibold"
                                style={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                                    color: '#ffffff',
                                }}
                            >
                                {active ? 'Selected' : 'Preview'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-3 py-3">
                <div
                    className="rounded-3 p-3 mb-2"
                    style={{
                        backgroundColor: '#0d0d10',
                        border: '1px solid rgba(255,255,255,0.08)',
                    }}
                >
                    <div className="small fw-semibold text-white">
                        Samsung-Inspired Dark UI
                    </div>
                    <div
                        className="small"
                        style={{ color: 'rgba(255,255,255,0.65)' }}
                    >
                        {manifest.description}
                    </div>
                </div>
            </div>
        </button>
    );
}
