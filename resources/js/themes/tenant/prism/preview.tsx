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
                        'linear-gradient(180deg, rgba(39,8,90,0.98), rgba(68,22,130,0.96))',
                },
                chromeStyle: {
                    background:
                        'radial-gradient(circle at top right, rgba(245,158,11,0.28), transparent 18%), radial-gradient(circle at left, rgba(168,85,247,0.24), transparent 20%)',
                },
                heroStyle: {
                    background:
                        'linear-gradient(180deg, rgba(139,92,246,0.26), rgba(237,224,255,0.88) 58%, rgba(255,255,255,0.96))',
                },
                panelStyle: {
                    boxShadow: '0 26px 52px -30px rgba(47,10,120,0.58)',
                },
                footerStyle: { paddingTop: 0 },
                activeRingStyle: {
                    boxShadow:
                        '0 0 0 2px #8b5cf6, 0 28px 58px -28px rgba(245,158,11,0.45)',
                },
            }}
        />
    );
}
