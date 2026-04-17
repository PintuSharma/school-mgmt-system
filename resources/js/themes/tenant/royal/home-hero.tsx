import ThemeHomeHero from '../shared/theme-home-hero';
import type { TenantThemeHomeHeroProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function RoyalThemeHomeHero(
    props: TenantThemeHomeHeroProps,
) {
    return (
        <ThemeHomeHero
            {...props}
            config={{
                rootClassName: 'shadow-[0_32px_90px_rgba(37,99,235,0.22)]',
                rootStyle: {
                    background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.secondary} 100%)`,
                },
                imageOverlayStyle: {
                    background:
                        'linear-gradient(90deg, rgba(15,23,42,0.45) 0%, rgba(30,41,59,0.18) 42%, rgba(255,255,255,0.05) 100%)',
                    opacity: 1,
                },
                accentOverlayStyle: {
                    background:
                        'radial-gradient(circle at 18% 24%, rgba(219,234,254,0.18), transparent 28%), radial-gradient(circle at 82% 26%, rgba(255,255,255,0.12), transparent 24%)',
                },
                sideGlowStyle: {
                    background:
                        'radial-gradient(circle at left center, rgba(255,255,255,0.24), transparent 62%)',
                    opacity: 1,
                    mixBlendMode: 'screen',
                    clipPath: 'ellipse(72% 86% at 34% 50%)',
                },
                badgeClassName:
                    'rounded-full border border-white/18 bg-white/12 text-white shadow-none backdrop-blur',
                badgeIconClassName:
                    'rounded-full border-white/30 text-white',
                primaryButtonClassName:
                    'h-14 rounded-full border-0 bg-white px-8 text-sm font-semibold tracking-[0.2em] text-[#1d4ed8] uppercase shadow-xl shadow-blue-900/20 hover:bg-white/95',
                secondaryButtonClassName:
                    'h-14 rounded-full border-white/40 bg-white/8 px-8 text-sm font-semibold tracking-[0.18em] text-white uppercase backdrop-blur hover:bg-white/16',
                metaPillClassName:
                    'rounded-full border border-white/18 bg-white/12 px-4 py-2 backdrop-blur',
                mediaHaloStyle: {
                    background:
                        'radial-gradient(circle, rgba(255,255,255,0.16), rgba(255,255,255,0))',
                },
                mediaFrameClassName:
                    'relative rounded-[34px] border border-white/18 bg-white/10 p-4 shadow-[0_28px_60px_rgba(23,37,84,0.25)] backdrop-blur-xl',
                mediaImageClassName:
                    'aspect-square w-full rounded-[26px] object-cover shadow-2xl',
                mediaFallbackClassName:
                    'flex aspect-square w-full items-center justify-center rounded-[26px] border border-white/24 bg-black/16 text-center text-white/88',
                slideIndicatorRingClassName: 'border-white/60',
                imageDotActiveStyle: { backgroundColor: '#dbeafe' },
                imageDotInactiveStyle: {
                    backgroundColor: 'rgba(219,234,254,0.35)',
                },
            }}
        />
    );
}
