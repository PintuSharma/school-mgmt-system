import ThemeHomeHero from '../shared/theme-home-hero';
import type { TenantThemeHomeHeroProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function SunriseThemeHomeHero(
    props: TenantThemeHomeHeroProps,
) {
    return (
        <ThemeHomeHero
            {...props}
            config={{
                rootClassName: 'rounded-none ring-0 shadow-none',
                rootStyle: {
                    background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.secondary} 100%)`,
                },
                accentOverlayStyle: {
                    background:
                        'linear-gradient(90deg, rgba(67,20,7,0.72) 0%, rgba(154,52,18,0.38) 45%, rgba(245,158,11,0.3) 100%)',
                },
                badgeClassName:
                    'rounded-none bg-[#fff7ed] text-[#7c2d12] shadow-none',
                badgeIconClassName:
                    'rounded-none border-[#f0b37e] text-[#9a3412]',
                titleClassName:
                    'mt-7 max-w-3xl text-4xl leading-[1.02] font-bold tracking-tight text-white sm:text-5xl lg:text-[4.2rem] font-serif',
                descriptionClassName:
                    'mt-5 max-w-2xl text-lg leading-8 text-white/90 font-serif sm:text-[1.18rem]',
                primaryButtonClassName:
                    'h-14 rounded-none border-0 bg-[#fff7ed] px-8 text-sm font-semibold tracking-[0.2em] text-[#7c2d12] uppercase shadow-none',
                secondaryButtonClassName:
                    'h-14 rounded-none border-white/70 bg-transparent px-8 text-sm font-semibold tracking-[0.18em] text-white uppercase hover:bg-white/10',
                metaPillClassName: 'font-serif',
                mediaFrameClassName:
                    'relative rounded-none border border-white/30 bg-white/10 p-3 shadow-none backdrop-blur',
                mediaImageClassName: 'aspect-square w-full rounded-none object-cover',
                mediaFallbackClassName:
                    'flex aspect-square w-full items-center justify-center rounded-none border border-white/20 bg-black/20 text-center text-white/80',
                slideIndicatorRingClassName: 'rounded-none border-white/80',
                imageDotActiveStyle: { backgroundColor: '#fff7ed' },
                imageDotInactiveStyle: {
                    backgroundColor: 'rgba(255, 247, 237, 0.35)',
                },
            }}
        />
    );
}
