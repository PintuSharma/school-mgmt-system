import type { TenantThemePreviewProps } from '../types';
import ThemePreviewCard from './theme-preview-card';

export default function ForestThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5',
                chromeClassName: 'pb-0',
                navClassName: 'rounded-top-5',
                heroStyle: { backgroundColor: '#f5fff7' },
                panelClassName: 'rounded-5',
                footerStyle: { marginTop: -6 },
            }}
        />
    );
}
