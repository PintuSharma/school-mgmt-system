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
                pageClassName: 'text-[#431407]',
                pageStyle: {
                    backgroundImage: `linear-gradient(180deg, #fff9f2 0%, ${palette.surface} 48%, #fff3e7 100%)`,
                },
                headerClassName:
                    'border-[#f1d5bd] bg-[linear-gradient(135deg,rgba(255,250,243,0.96),rgba(255,237,213,0.94))] shadow-sm backdrop-blur-md',
                brandMarkClassName: 'rounded-none',
                brandMarkStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                brandKickerClassName: 'text-[#9a3412]',
                brandNameClassName: 'font-serif text-[#431407]',
                navClassName: 'gap-6 uppercase tracking-[0.14em]',
                navLinkClassName:
                    'border-b-2 border-transparent pb-1 text-[#7c2d12] hover:border-[#d97706] hover:text-[#431407]',
                navLinkActiveClassName: 'border-[#d97706] text-[#431407]',
                languageGroupClassName:
                    'rounded-none border-[#f1d5bd] bg-[#fff7ed]',
                languageButtonClassName: 'rounded-none text-[#7c2d12]',
                languageButtonActiveClassName: 'bg-[#431407] text-white',
                portalButtonClassName:
                    'rounded-none px-6 uppercase tracking-[0.14em] shadow-none',
                portalButtonStyle: {
                    backgroundColor: palette.primary,
                },
                mobilePanelClassName:
                    'rounded-none border-[#f1d5bd] bg-[#fffaf3] shadow-xl',
                mobilePanelLinkClassName:
                    'rounded-none border-b border-[#f4d9bf] px-0 text-[#7c2d12]',
                mobilePortalLinkClassName:
                    'rounded-none bg-[#431407] text-white',
                eyebrowClassName:
                    'rounded-none border-[#f1d5bd] bg-[#fff7ed] text-[#7c2d12]',
                titleClassName: 'font-serif text-[#431407]',
                introClassName: 'text-[#7c2d12]/80',
                primaryButtonClassName:
                    'rounded-none px-8 uppercase tracking-[0.14em]',
                primaryButtonStyle: {
                    backgroundColor: palette.primary,
                },
                secondaryButtonClassName:
                    'rounded-none border-[#f1d5bd] bg-[#fffaf3] text-[#7c2d12]',
                statCardClassName:
                    'rounded-none border-[#f1d5bd] bg-[#fffaf3] shadow-none',
                statLabelClassName: 'text-[#9a3412]/70',
                statValueClassName: 'text-[#431407]',
                heroInfoCardClassName:
                    'rounded-none border-[#f1d5bd] bg-[#fffdf9] shadow-none',
                heroInfoHeaderClassName: 'rounded-none',
                heroInfoHeaderStyle: {
                    background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                },
                heroInfoTaglineClassName: 'font-serif tracking-[0.18em]',
                planBadgeClassName: 'rounded-none',
                announcementCardClassName:
                    'rounded-none border-[#f1d5bd] bg-[#fff7ed]',
                announcementIconClassName: 'rounded-none',
                ctaCardClassName: 'rounded-none overflow-hidden shadow-none',
                ctaLeftClassName: 'bg-[#fffaf3]',
                ctaLabelClassName: 'font-serif text-[#9a3412]',
                ctaTitleClassName: 'font-serif text-[#431407]',
                ctaBodyClassName: 'text-[#7c2d12]/80',
                ctaPrimaryButtonClassName:
                    'rounded-none uppercase tracking-[0.14em]',
                ctaPrimaryButtonStyle: {
                    backgroundColor: palette.primary,
                },
                ctaSecondaryButtonClassName:
                    'rounded-none border-[#f1d5bd] text-[#7c2d12]',
                ctaRightClassName: 'bg-[#431407] text-white',
                footerClassName:
                    'border-[#f1d5bd] bg-[linear-gradient(135deg,#fff1e2_0%,#fed7aa_56%,#fdba74_100%)]',
                footerNameClassName: 'font-serif text-[#431407]',
                footerMetaClassName: 'text-[#7c2d12]',
                footerLinksClassName: 'justify-start lg:justify-end',
                footerLinkClassName:
                    'text-[#7c2d12] hover:text-[#431407] uppercase tracking-[0.12em]',
            }}
        />
    );
}
