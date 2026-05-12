import ThemeShell from '../shared/theme-shell';
import type { TenantThemeLayoutProps } from '../types';
import Navigation from './navigation';
import manifest from './theme.json';

const palette = manifest.palette;

export default function PrismThemeShell(props: TenantThemeLayoutProps) {
    return (
        <ThemeShell
            {...props}
            Navigation={Navigation}
            config={{
                pageClassName: 'theme-prism-3d',
                pageStyle: {
                    backgroundImage:
                        'radial-gradient(circle at 12% 12%, rgba(14,165,233,0.22), transparent 18%), radial-gradient(circle at 86% 10%, rgba(249,115,22,0.22), transparent 18%), radial-gradient(circle at 78% 78%, rgba(59,130,246,0.18), transparent 16%), linear-gradient(180deg, #030712 0%, #0b1120 28%, #111c33 58%, #edf5ff 100%)',
                },
                headerClassName:
                    'border-white/10 bg-[#050b18]/68 shadow-[0_18px_55px_rgba(15,23,42,0.35)] backdrop-blur-2xl',
                brandMarkClassName: 'rounded-[1.35rem] ring-1 ring-white/12',
                brandMarkStyle: {
                    background:
                        'linear-gradient(145deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04)), linear-gradient(135deg, #0ea5e9, #f97316)',
                },
                brandKickerClassName:
                    'theme-prism-brand text-white/92 tracking-[0.32em]',
                mobileMenuButtonClassName:
                    'border-white/12 bg-white/8 text-white backdrop-blur',
                statCardClassName:
                    'prism-3d-card prism-3d-float border-white/12 bg-white/82 backdrop-blur-xl',
                statLabelClassName: 'text-slate-500',
                statValueClassName: 'theme-prism-title text-slate-950',
                heroInfoCardClassName:
                    'prism-3d-card prism-3d-float border-white/10 bg-[#07101f]/88 text-white backdrop-blur-2xl',
                heroInfoHeaderClassName: 'relative overflow-hidden',
                heroInfoHeaderStyle: {
                    background:
                        'linear-gradient(135deg, rgba(14,165,233,0.9), rgba(249,115,22,0.9))',
                },
                heroInfoTitleClassName: 'theme-prism-title',
                heroInfoBodyClassName: 'bg-transparent',
                announcementCardClassName:
                    'prism-3d-card border-white/10 bg-white/84 backdrop-blur-xl',
                primaryButtonClassName:
                    'rounded-full border-0 px-6 shadow-[0_20px_45px_-24px_rgba(14,165,233,0.72)]',
                primaryButtonStyle: {
                    background: `linear-gradient(135deg, ${palette.secondary}, ${palette.accent})`,
                },
                secondaryButtonClassName:
                    'rounded-full border-white/14 bg-white/80 text-slate-950 hover:bg-white',
                ctaCardClassName:
                    'prism-3d-card border-white/10 bg-[#06101d]/90 text-white backdrop-blur-2xl',
                ctaLeftClassName: 'bg-transparent',
                ctaLabelClassName: 'text-white/65',
                ctaTitleClassName: 'theme-prism-title text-white',
                ctaBodyClassName: 'text-white/74',
                ctaPrimaryButtonClassName:
                    'rounded-full border-0 text-slate-950 shadow-[0_20px_45px_-24px_rgba(251,146,60,0.72)]',
                ctaPrimaryButtonStyle: {
                    background: 'linear-gradient(135deg, #f8fafc, #fdba74)',
                },
                ctaSecondaryButtonClassName:
                    'rounded-full border-white/16 bg-white/6 text-white hover:bg-white/12',
                footerClassName:
                    'border-white/10 bg-[linear-gradient(135deg,#020617_0%,#0b1120_48%,#172554_100%)]',
                footerNameClassName: 'theme-prism-title text-white',
                footerMetaClassName: 'text-white/64',
                footerLinkClassName: 'text-white/68 hover:text-white',
            }}
        />
    );
}
