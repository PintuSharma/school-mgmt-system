import type { TenantThemePreviewProps } from '../types';
import ThemePreviewCard from './theme-preview-card';

export default function RoseThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5',
                heroStyle: {
                    background:
                        'linear-gradient(180deg, rgba(255,241,242,0.95), rgba(255,255,255,0.92))',
                },
                panelClassName: 'rounded-5',
            }}
        />
    );
}
