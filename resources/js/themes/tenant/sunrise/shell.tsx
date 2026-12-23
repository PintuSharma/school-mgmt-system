import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import ThemeShell from './theme-shell';
import manifest from './theme.json';

const palette = manifest.palette;

export default function SunriseThemeShell(props: TenantThemeLayoutProps) {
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
                pageClassName: 'text-[#2c0f06]',
                pageStyle: {
                    backgroundImage: `radial-gradient(ellipse 60% 40% at 10% 0%, rgba(245, 158, 11, 0.12), transparent 60%), radial-gradient(ellipse 50% 40% at 95% 15%, rgba(154, 52, 18, 0.08), transparent 60%), linear-gradient(180deg, #fffbf5 0%, ${palette.surface} 50%, #fff4e6 100%)`,
                },
                headerClassName:
                    'border-[#ebd5be]/80 bg-[#fffbf5]/90 shadow-[0_6px_24px_-18px_rgba(67,20,7,0.28)] backdrop-blur-xl',
                brandMarkClassName: 'rounded-xl',
                brandMarkStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                brandKickerClassName: 'text-[#9a3412]',
                brandNameClassName: 'font-serif text-[#2c0f06]',
                navClassName: 'gap-6 uppercase tracking-[0.12em]',
                navLinkClassName:
                    'border-b-2 border-transparent pb-1 text-[#7c2d12] hover:border-[#d97706] hover:text-[#2c0f06]',
                navLinkActiveClassName: 'border-[#c2410c] text-[#2c0f06]',
                languageGroupClassName:
                    'rounded-full border-[#ebd5be] bg-[#fff3e4]',
                languageButtonClassName: 'rounded-full text-[#7c2d12]',
                languageButtonActiveClassName: 'bg-[#2c0f06] text-white',
                portalButtonClassName:
                    'rounded-full px-6 uppercase tracking-[0.12em] shadow-md',
                portalButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, #c2410c)`,
                },
                mobilePanelClassName:
                    'rounded-2xl border-[#ebd5be] bg-[#fffaf3] shadow-xl',
                mobilePanelLinkClassName:
                    'rounded-xl border-b border-[#f4d9bf] px-3 text-[#7c2d12]',
                mobilePortalLinkClassName:
                    'rounded-full bg-[#2c0f06] text-white',
                eyebrowClassName:
                    'rounded-full border-[#ebd5be] bg-[#fff3e4] text-[#9a3412]',
                titleClassName: 'font-serif text-[#2c0f06]',
                introClassName: 'text-[#7c2d12]/85',
                primaryButtonClassName:
                    'rounded-full px-8 uppercase tracking-[0.12em] shadow-[0_14px_30px_-14px_rgba(154,52,18,0.55)]',
                primaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, #c2410c)`,
                },
                secondaryButtonClassName:
                    'rounded-full border-[#ebd5be] bg-[#fffaf3] text-[#7c2d12] hover:bg-[#ffedd5]/60',
                statCardClassName:
                    'rounded-[22px] border-[#ebd5be] bg-white/95 shadow-[0_14px_32px_-24px_rgba(67,20,7,0.22)]',
                statLabelClassName: 'text-[#9a3412]/80',
                statValueClassName: 'font-serif text-[#2c0f06]',
                heroInfoCardClassName:
                    'rounded-[26px] border-[#ebd5be] bg-white/95 shadow-[0_24px_56px_-28px_rgba(67,20,7,0.24)]',
                heroInfoHeaderClassName: 'rounded-none',
                heroInfoHeaderStyle: {
                    background: `linear-gradient(135deg, #2c0f06 0%, ${palette.primary} 60%, #b45309 100%)`,
                },
                heroInfoTaglineClassName: 'font-serif tracking-[0.16em]',
                planBadgeClassName: 'rounded-full',
                announcementCardClassName:
                    'rounded-2xl border-[#ebd5be] bg-[#fff7ed]',
                announcementIconClassName: 'rounded-full',
                ctaCardClassName:
                    'rounded-[28px] overflow-hidden border border-[#ebd5be] shadow-[0_28px_64px_-32px_rgba(67,20,7,0.25)]',
                ctaLeftClassName: 'bg-[#fffdf9]',
                ctaLabelClassName: 'font-serif text-[#9a3412]',
                ctaTitleClassName: 'font-serif text-[#2c0f06]',
                ctaBodyClassName: 'text-[#7c2d12]/85',
                ctaPrimaryButtonClassName:
                    'rounded-full uppercase tracking-[0.12em]',
                ctaPrimaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, #c2410c)`,
                },
                ctaSecondaryButtonClassName:
                    'rounded-full border-[#ebd5be] text-[#7c2d12] hover:bg-[#fff3e4]',
                ctaRightClassName: 'bg-[#2c0f06] text-white',
                footerClassName:
                    'border-[#ebd5be] bg-[linear-gradient(180deg,#fff5e8_0%,#fde8d0_100%)]',
                footerNameClassName: 'font-serif text-[#2c0f06]',
                footerMetaClassName: 'text-[#7c2d12]/85',
                footerLinksClassName: 'justify-start lg:justify-end',
                footerLinkClassName:
                    'text-[#7c2d12] hover:text-[#2c0f06] uppercase tracking-[0.1em] font-semibold',
            }}
        />
    );
}
