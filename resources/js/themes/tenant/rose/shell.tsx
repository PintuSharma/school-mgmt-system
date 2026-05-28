import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import ThemeShell from './theme-shell';
import manifest from './theme.json';

const palette = manifest.palette;

export default function RoseThemeShell(props: TenantThemeLayoutProps) {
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
                    backgroundImage: `radial-gradient(circle at 14% 12%, rgba(190,24,93,0.18), transparent 18%), radial-gradient(circle at 82% 10%, rgba(251,113,133,0.18), transparent 18%), linear-gradient(180deg, #fff9fb 0%, ${palette.surface} 55%, #fff5f8 100%)`,
                },
                headerClassName:
                    'border-rose-100 bg-[linear-gradient(135deg,rgba(255,255,255,0.84),rgba(255,228,238,0.92))] shadow-[0_16px_36px_rgba(190,24,93,0.08)] backdrop-blur-xl',
                brandMarkClassName: 'rounded-full',
                brandMarkStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                brandKickerClassName: 'text-rose-500/72',
                brandNameClassName: 'text-rose-950',
                navClassName: 'gap-3',
                navLinkClassName:
                    'rounded-full px-4 py-2 text-rose-800/70 hover:bg-rose-50 hover:text-rose-950',
                navLinkActiveClassName: 'bg-rose-100 text-rose-950',
                languageGroupClassName:
                    'rounded-full border-rose-100 bg-white/72 backdrop-blur',
                languageButtonClassName: 'text-rose-700',
                languageButtonActiveClassName: 'bg-rose-900 text-white',
                portalButtonClassName:
                    'rounded-full px-6 shadow-lg shadow-rose-900/12',
                portalButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                mobileMenuButtonClassName:
                    'border-rose-100 bg-white/70 text-rose-950',
                mobilePanelClassName:
                    'border-rose-100 bg-white/92 shadow-xl backdrop-blur',
                eyebrowClassName:
                    'border-rose-100 bg-white/92 text-rose-900 shadow-sm',
                titleClassName: 'text-rose-950',
                introClassName: 'text-rose-900/72',
                primaryButtonClassName:
                    'rounded-full px-7 shadow-lg shadow-rose-900/12',
                primaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                secondaryButtonClassName:
                    'rounded-full border-rose-100 bg-white text-rose-900',
                statCardClassName:
                    'border-rose-100 bg-white/92 shadow-lg shadow-rose-900/5',
                heroInfoCardClassName:
                    'border-rose-100 bg-white/92 shadow-xl shadow-rose-900/6',
                planBadgeClassName: 'rounded-full',
                announcementCardClassName:
                    'border-rose-100 bg-rose-50/80 shadow-sm',
                announcementIconStyle: {
                    backgroundColor: palette.primary,
                },
                ctaCardClassName: 'shadow-[0_22px_50px_rgba(190,24,93,0.08)]',
                ctaLeftClassName: 'bg-white',
                ctaRightClassName: 'relative overflow-hidden',
                footerClassName:
                    'border-rose-100/90 bg-[linear-gradient(135deg,rgba(255,244,247,0.9),rgba(255,228,238,0.96))] backdrop-blur-xl',
                footerNameClassName: 'text-rose-950',
                footerMetaClassName: 'text-rose-800/70',
                footerLinksClassName: 'justify-start lg:justify-end',
                footerLinkClassName: 'text-rose-800/70 hover:text-rose-950',
            }}
        />
    );
}
