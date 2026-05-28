import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import ThemeShell from './theme-shell';
import manifest from './theme.json';

const palette = manifest.palette;

export default function ForestThemeShell(props: TenantThemeLayoutProps) {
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
                    backgroundImage: `radial-gradient(circle at 12% 12%, rgba(22,101,52,0.18), transparent 20%), radial-gradient(circle at 88% 8%, rgba(14,165,233,0.18), transparent 22%), linear-gradient(180deg, #f7fff8 0%, ${palette.surface} 48%, #effaf4 100%)`,
                },
                headerClassName:
                    'border-emerald-950/10 bg-[linear-gradient(135deg,rgba(2,44,34,0.92),rgba(6,95,70,0.88),rgba(15,118,110,0.82))] text-white backdrop-blur-xl',
                brandMarkClassName: 'rounded-3xl ring-1 ring-white/20',
                brandMarkStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                brandKickerClassName: 'text-emerald-100/70',
                brandNameClassName: 'text-white',
                navClassName: 'gap-3',
                navLinkClassName:
                    'rounded-full px-4 py-2 text-emerald-50/72 hover:bg-white/10 hover:text-white',
                navLinkActiveClassName: 'bg-white/12 text-white',
                languageGroupClassName:
                    'rounded-full border-white/10 bg-white/8 backdrop-blur',
                languageButtonClassName: 'text-emerald-50/72',
                languageButtonActiveClassName: 'bg-white text-emerald-950',
                portalButtonClassName:
                    'rounded-full px-6 shadow-lg shadow-emerald-950/25',
                portalButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                mobileMenuButtonClassName:
                    'border-white/20 bg-white/8 text-white backdrop-blur',
                mobilePanelClassName:
                    'border-white/10 bg-emerald-950/92 text-white backdrop-blur',
                mobilePanelLinkClassName:
                    'rounded-2xl px-3 py-2 text-sm font-medium text-emerald-50/85 hover:bg-white/8',
                mobilePortalLinkClassName:
                    'rounded-2xl bg-white px-3 py-2 text-sm font-semibold text-emerald-950',
                eyebrowClassName:
                    'border-white/40 bg-white/76 text-emerald-950 shadow-sm',
                titleClassName: 'text-emerald-950',
                introClassName: 'text-emerald-950/72',
                secondaryButtonClassName:
                    'border-emerald-950/10 bg-white/90 text-emerald-950',
                statCardClassName:
                    'border-emerald-950/8 bg-white/86 backdrop-blur-xl shadow-lg shadow-emerald-950/6',
                heroInfoCardClassName:
                    'border-white/60 bg-white/86 backdrop-blur-xl',
                announcementCardClassName:
                    'border-emerald-950/8 bg-emerald-50/80 backdrop-blur',
                ctaLeftClassName: 'bg-white/92 backdrop-blur',
                ctaRightClassName: 'relative overflow-hidden',
                footerClassName:
                    'border-emerald-900/20 bg-[linear-gradient(135deg,#021f18_0%,#064e3b_56%,#0f766e_100%)] text-white backdrop-blur-xl',
                footerNameClassName: 'text-white',
                footerMetaClassName: 'text-emerald-100/75',
                footerLinksClassName: 'justify-start lg:justify-end',
                footerLinkClassName: 'text-emerald-100/70 hover:text-white',
            }}
        />
    );
}
