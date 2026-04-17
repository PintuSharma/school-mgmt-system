import ThemeShell from '../shared/theme-shell';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;

export default function OceanThemeShell(props: TenantThemeLayoutProps) {
    return (
        <ThemeShell
            {...props}
            Navigation={Navigation}
            config={{
                pageStyle: {
                    backgroundImage: `radial-gradient(circle at top left, ${palette.accent}, transparent 22%), linear-gradient(180deg, #ffffff 0%, ${palette.surface} 58%, #ffffff 100%)`,
                },
                headerClassName: 'border-white/60 bg-white/80 backdrop-blur-xl',
                brandMarkStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                portalButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                primaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                heroInfoHeaderStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                ctaPrimaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                ctaRightClassName: 'relative overflow-hidden',
                footerClassName: 'border-black/5 bg-white/85 backdrop-blur',
            }}
        />
    );
}
