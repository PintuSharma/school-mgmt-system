import ThemePreviewCard from '../shared/theme-preview-card';
import type { TenantThemePreviewProps } from '../types';

export default function LavenderThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5',
                buttonStyle: {
                    background:
                        'linear-gradient(180deg, rgba(247,247,255,1), rgba(255,255,255,1))',
                },
                heroStyle: {
                    background:
                        'linear-gradient(180deg, rgba(236,234,255,0.95), rgba(248,250,255,0.96))',
                },
                panelClassName: 'rounded-5 border-0',
                panelStyle: {
                    background:
                        'linear-gradient(135deg, rgba(111,103,246,1), rgba(154,150,255,1))',
                },
                footerStyle: {
                    background:
                        'linear-gradient(180deg, rgba(247,247,255,0), rgba(247,247,255,0.75))',
                },
            }}
        />
    );
}
