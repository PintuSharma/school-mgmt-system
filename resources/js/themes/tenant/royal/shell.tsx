import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import ThemeShell from './theme-shell';
import manifest from './theme.json';

const palette = manifest.palette;

export default function RoyalThemeShell(props: TenantThemeLayoutProps) {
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
                    backgroundImage: `radial-gradient(circle at 20% 12%, rgba(29,78,216,0.2), transparent 20%), radial-gradient(circle at 82% 10%, rgba(124,58,237,0.2), transparent 20%), linear-gradient(180deg, #f8fbff 0%, ${palette.surface} 52%, #eef4ff 100%)`,
                },
                headerClassName:
                    'border-white/40 bg-[linear-gradient(135deg,rgba(255,255,255,0.42),rgba(219,234,254,0.54),rgba(237,233,254,0.46))] shadow-[0_16px_40px_rgba(59,130,246,0.12)] backdrop-blur-2xl',
                brandMarkClassName: 'rounded-[1.4rem] ring-1 ring-white/70',
                brandMarkStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                brandKickerClassName: 'text-blue-800/65',
                brandNameClassName: 'text-slate-950',
                navClassName: 'gap-3',
                navLinkClassName:
                    'rounded-full px-4 py-2 text-slate-700 hover:bg-white/80 hover:text-slate-950',
                navLinkActiveClassName:
                    'bg-white text-slate-950 shadow-sm shadow-blue-900/10',
                languageGroupClassName:
                    'rounded-full border-white/70 bg-white/60 backdrop-blur',
                languageButtonClassName: 'text-slate-600',
                languageButtonActiveClassName:
                    'bg-slate-950 text-white shadow-sm',
                portalButtonClassName:
                    'rounded-full px-6 shadow-xl shadow-blue-900/20',
                portalButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                mobileMenuButtonClassName:
                    'border-white/50 bg-white/55 text-slate-900 backdrop-blur',
                mobilePanelClassName:
                    'border-white/55 bg-white/72 backdrop-blur-2xl shadow-xl',
                secondaryButtonClassName:
                    'border-white/70 bg-white/70 text-slate-900 backdrop-blur',
                statCardClassName:
                    'border-white/60 bg-white/62 backdrop-blur-xl shadow-lg shadow-blue-900/7',
                heroInfoCardClassName:
                    'border-white/60 bg-white/62 backdrop-blur-xl',
                heroInfoHeaderClassName: 'relative overflow-hidden',
                heroInfoHeaderStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                heroInfoBodyClassName: 'backdrop-blur',
                announcementCardClassName:
                    'border-white/70 bg-white/72 backdrop-blur',
                ctaCardClassName:
                    'border border-white/60 bg-white/52 backdrop-blur-2xl',
                ctaLeftClassName: 'bg-white/72 backdrop-blur',
                ctaRightClassName: 'relative overflow-hidden',
                footerClassName:
                    'border-white/30 bg-[linear-gradient(135deg,#0b1120_0%,#1e3a8a_44%,#2563eb_68%,#7c3aed_100%)] backdrop-blur-xl',
                footerNameClassName: 'text-white',
                footerMetaClassName: 'text-blue-100/72',
                footerLinksClassName: 'justify-start lg:justify-end',
                footerLinkClassName: 'text-blue-100/72 hover:text-white',
            }}
        />
    );
}
