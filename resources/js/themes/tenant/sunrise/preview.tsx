import type { TenantThemePreviewProps } from '../types';
import ThemePreviewCard from './theme-preview-card';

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
