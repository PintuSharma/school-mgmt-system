import ThemePreviewCard from '../shared/theme-preview-card';
import type { TenantThemePreviewProps } from '../types';

export default function RoyalThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5',
                buttonStyle: {
                    background:
                        'linear-gradient(180deg, rgba(255,255,255,0.86), rgba(255,255,255,0.68))',
                    backdropFilter: 'blur(12px)',
                },
                chromeStyle: { paddingBottom: 0 },
                heroStyle: {
                    background:
                        'linear-gradient(180deg, rgba(239,246,255,0.92), rgba(255,255,255,0.82))',
                },
                footerStyle: { paddingTop: 0 },
            }}
        />
    );
}
