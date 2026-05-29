import type { TenantThemePreviewProps } from '../types';
import ShalaDarpanThemePreviewCard from './theme-preview-card';

export default function ShalaDarpanThemePreview(
    props: TenantThemePreviewProps,
) {
    return (
        <ShalaDarpanThemePreviewCard
            {...props}
            config={{
                buttonClassName: 'rounded-5',
                chromeClassName: 'pb-0',
                navClassName: 'rounded-top-5',
                heroStyle: { backgroundColor: '#f4fbff' },
                panelClassName: 'rounded-5',
                footerStyle: { marginTop: -6 },
            }}
        />
    );
}
