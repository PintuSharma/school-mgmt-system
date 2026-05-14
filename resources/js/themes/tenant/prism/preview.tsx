import ThemePreviewCard from '../shared/theme-preview-card';
import type { TenantThemePreviewProps } from '../types';

export default function PrismThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5 overflow-hidden',
                buttonStyle: {
                    background:
                        'linear-gradient(180deg, rgba(4,12,27,0.98), rgba(13,30,58,0.96))',
                },
                chromeStyle: {
                    background:
                        'radial-gradient(circle at top right, rgba(251,113,133,0.24), transparent 18%), radial-gradient(circle at left, rgba(56,189,248,0.22), transparent 20%)',
                },
                heroStyle: {
                    background:
                        'linear-gradient(180deg, rgba(56,189,248,0.22), rgba(191,219,254,0.86) 58%, rgba(255,255,255,0.96))',
                },
                panelStyle: {
                    boxShadow: '0 26px 52px -30px rgba(8,17,32,0.62)',
                },
                footerStyle: { paddingTop: 0 },
                activeRingStyle: {
                    boxShadow:
                        '0 0 0 2px #38bdf8, 0 28px 58px -28px rgba(251,113,133,0.55)',
                },
            }}
        />
    );
}
