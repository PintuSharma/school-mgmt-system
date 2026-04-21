import ThemePreviewCard from '../shared/theme-preview-card';
import type { TenantThemePreviewProps } from '../types';

export default function EduraThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5',
                buttonStyle: {
                    background:
                        'linear-gradient(180deg, rgba(247,251,255,1), rgba(255,255,255,1))',
                },
                chromeStyle: {
                    background:
                        'linear-gradient(180deg, rgba(230,241,255,0.86), rgba(247,251,255,0))',
                },
                navClassName: 'rounded-5 border border-0',
                navPillClassName: 'border-0',
                heroStyle: {
                    background:
                        'linear-gradient(180deg, rgba(234,244,255,0.96), rgba(255,255,255,0.98))',
                },
                panelClassName: 'rounded-5 border-0',
                panelStyle: {
                    background:
                        'linear-gradient(135deg, rgba(22,93,255,1), rgba(14,140,255,1))',
                },
                footerStyle: {
                    background:
                        'linear-gradient(180deg, rgba(247,251,255,0), rgba(234,244,255,0.9))',
                },
            }}
        />
    );
}
