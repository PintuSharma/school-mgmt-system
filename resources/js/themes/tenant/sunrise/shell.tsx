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
                pageClassName: 'text-[#1f0a03]',
                pageStyle: {
                    backgroundImage: `radial-gradient(ellipse 60% 40% at 10% 0%, rgba(245, 158, 11, 0.12), transparent 60%), radial-gradient(ellipse 50% 40% at 95% 15%, rgba(154, 52, 18, 0.08), transparent 60%), linear-gradient(180deg, #fffbf5 0%, ${palette.surface} 50%, #fff4e6 100%)`,
                },
                headerClassName:
                    'sunrise-header-glow border-b border-[#f59e0b]/20 bg-[#1a0803]/95 text-white shadow-[0_14px_34px_-18px_rgba(0,0,0,0.65)] backdrop-blur-xl',
                brandMarkClassName: 'rounded-xl ring-1 ring-[#fcd34d]/30',
                brandMarkStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                brandKickerClassName: 'text-[#fcd34d]',
                brandNameClassName: 'font-serif text-white',
                mobileMenuButtonClassName:
                    'border-white/20 bg-white/10 text-white hover:bg-white/20',
                eyebrowClassName:
                    'rounded-full border-[#ebd5be] bg-[#fff3e4] text-[#9a3412]',
                titleClassName: 'font-serif text-[#1f0a03]',
                introClassName: 'text-[#7c2d12]/85',
                primaryButtonClassName:
                    'rounded-full px-8 uppercase tracking-[0.12em] shadow-[0_14px_30px_-14px_rgba(154,52,18,0.55)]',
                primaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, #ea580c)`,
                },
                secondaryButtonClassName:
                    'rounded-full border-[#ebd5be] bg-[#fffaf3] text-[#7c2d12] hover:bg-[#ffedd5]/60',
                statCardClassName:
                    'rounded-[22px] border-[#ebd5be] bg-white/95 shadow-[0_14px_32px_-24px_rgba(67,20,7,0.22)]',
                statLabelClassName: 'text-[#9a3412]/80',
                statValueClassName: 'font-serif text-[#1f0a03]',
                heroInfoCardClassName:
                    'rounded-[26px] border-[#ebd5be] bg-white/95 shadow-[0_24px_56px_-28px_rgba(67,20,7,0.24)]',
                heroInfoHeaderClassName: 'rounded-none',
                heroInfoHeaderStyle: {
                    background: `linear-gradient(135deg, #1a0803 0%, ${palette.primary} 60%, #b45309 100%)`,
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
                ctaTitleClassName: 'font-serif text-[#1f0a03]',
                ctaBodyClassName: 'text-[#7c2d12]/85',
                ctaPrimaryButtonClassName:
                    'rounded-full uppercase tracking-[0.12em]',
                ctaPrimaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, #ea580c)`,
                },
                ctaSecondaryButtonClassName:
                    'rounded-full border-[#ebd5be] text-[#7c2d12] hover:bg-[#fff3e4]',
                ctaRightClassName: 'bg-[#1a0803] text-white',
                footerClassName:
                    'border-[#f59e0b]/20 bg-[linear-gradient(160deg,#1a0803_0%,#2c0f06_55%,#431407_100%)] text-white',
                footerNameClassName: 'font-serif text-white',
                footerMetaClassName: 'text-[#fed7aa]/80',
                footerLinksClassName: 'justify-start lg:justify-end',
                footerLinkClassName:
                    'text-[#fed7aa] hover:text-white uppercase tracking-[0.1em] font-semibold',
            }}
        />
    );
}
