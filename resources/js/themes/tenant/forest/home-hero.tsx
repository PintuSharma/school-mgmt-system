import ThemeHomeHero from '../shared/theme-home-hero';
import type { TenantThemeHomeHeroProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function ForestThemeHomeHero(
    props: TenantThemeHomeHeroProps,
) {
    return (
        <ThemeHomeHero
            {...props}
            config={{
                rootStyle: {
                    background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.secondary} 100%)`,
                },
                accentOverlayStyle: {
                    background:
                        'linear-gradient(90deg, rgba(5,46,22,0.62) 0%, rgba(22,101,52,0.36) 42%, rgba(14,165,233,0.24) 100%)',
                },
                sideGlowStyle: {
                    background:
                        'radial-gradient(circle at left center, rgba(220,252,231,0.28), transparent 62%)',
                    opacity: 1,
                    mixBlendMode: 'screen',
                    clipPath: 'ellipse(72% 86% at 34% 50%)',
                },
                badgeClassName:
                    'rounded-full border border-white/12 bg-emerald-950/45 text-white shadow-none backdrop-blur',
                badgeIconClassName:
                    'rounded-full border-white/20 text-emerald-50',
                primaryButtonClassName:
                    'h-14 rounded-full border-0 bg-white px-8 text-sm font-semibold tracking-[0.18em] text-emerald-950 uppercase shadow-xl hover:bg-white/95',
                secondaryButtonClassName:
                    'h-14 rounded-full border-white/50 bg-transparent px-8 text-sm font-semibold tracking-[0.18em] text-white uppercase hover:bg-white/10',
                mediaFrameClassName:
                    'relative rounded-[36px] border border-white/12 bg-white/10 p-4 shadow-[0_28px_60px_rgba(5,46,22,0.28)] backdrop-blur',
                mediaImageClassName:
                    'aspect-square w-full rounded-[26px] object-cover shadow-2xl',
                mediaFallbackClassName:
                    'flex aspect-square w-full items-center justify-center rounded-[26px] border border-white/20 bg-black/20 text-center text-white/80',
                imageDotActiveStyle: { backgroundColor: '#dcfce7' },
                imageDotInactiveStyle: {
                    backgroundColor: 'rgba(220,252,231,0.35)',
                },
            }}
        />
    );
}
