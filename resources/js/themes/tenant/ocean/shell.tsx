import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import ThemeShell from './theme-shell';
import manifest from './theme.json';

const palette = manifest.palette;

export default function OceanThemeShell(props: TenantThemeLayoutProps) {
    return (
        <ThemeShell
            {...props}
            Navigation={Navigation}
            config={{
                themeClassName: `theme-${manifest.key}`,
                sectionClassName: `theme-${manifest.key}__section`,
                headingClassName: `theme-${manifest.key}__heading`,
                paragraphClassName: `theme-${manifest.key}__paragraph`,
                cardClassName: `theme-${manifest.key}__card`,
                pageStyle: {
                    backgroundImage: `radial-gradient(circle at top left, ${palette.accent}, transparent 22%), linear-gradient(180deg, #ffffff 0%, ${palette.surface} 58%, #ffffff 100%)`,
                },
                headerClassName:
                    'border-cyan-100/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.78),rgba(236,254,255,0.92))] backdrop-blur-xl',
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
                footerClassName:
                    'border-cyan-100/70 bg-[linear-gradient(135deg,rgba(240,249,255,0.88),rgba(224,242,254,0.96))] backdrop-blur-xl',
                footerNameClassName: 'text-slate-950',
                footerMetaClassName: 'text-cyan-900/72',
                footerLinksClassName: 'justify-start lg:justify-end',
                footerLinkClassName: 'text-cyan-900/78 hover:text-slate-950',
            }}
        />
    );
}
