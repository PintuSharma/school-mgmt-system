import ThemePreviewCard from '../shared/theme-preview-card';
import type { TenantThemePreviewProps } from '../types';

export default function PrismThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5',
                buttonStyle: {
                    background:
                        'linear-gradient(180deg, rgba(7,17,31,0.96), rgba(15,23,42,0.94))',
                },
                chromeStyle: {
                    background:
                        'radial-gradient(circle at top right, rgba(249,115,22,0.16), transparent 18%)',
                },
                heroStyle: {
                    background:
                        'linear-gradient(180deg, rgba(14,165,233,0.14), rgba(255,255,255,0.92))',
                },
                panelStyle: {
                    boxShadow: '0 20px 42px -26px rgba(15,23,42,0.58)',
                },
                footerStyle: { paddingTop: 0 },
                activeRingStyle: {
                    boxShadow:
                        '0 0 0 2px #0ea5e9, 0 24px 50px -28px rgba(249,115,22,0.55)',
                },
            }}
        />
    );
}
