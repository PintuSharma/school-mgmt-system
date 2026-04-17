import ThemePreviewCard from '../shared/theme-preview-card';
import type { TenantThemePreviewProps } from '../types';

export default function SunriseThemePreview(props: TenantThemePreviewProps) {
    return (
        <ThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-0',
                chromeClassName: 'pt-0',
                navClassName: 'rounded-0',
                navPillClassName: 'rounded-0',
                heroClassName: 'bg-[#fffaf3]',
                footerClassName: 'pt-0',
            }}
        />
    );
}
