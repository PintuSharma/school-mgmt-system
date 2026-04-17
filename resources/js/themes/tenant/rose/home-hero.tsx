import ThemeHomeHero from '../shared/theme-home-hero';
import type { TenantThemeHomeHeroProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

export default function RoseThemeHomeHero(
    props: TenantThemeHomeHeroProps,
) {
    return (
        <ThemeHomeHero
            {...props}
            config={{
                rootStyle: {
                    background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.secondary} 100%)`,
                },
                imageOverlayStyle: {
                    background:
                        'linear-gradient(90deg, rgba(80,7,36,0.48) 0%, rgba(80,7,36,0.18) 42%, rgba(255,255,255,0.05) 100%)',
                    opacity: 1,
                },
                accentOverlayStyle: {
                    background:
                        'radial-gradient(circle at 18% 20%, rgba(252,231,243,0.18), transparent 26%), radial-gradient(circle at 78% 28%, rgba(255,255,255,0.12), transparent 24%)',
                },
                badgeClassName:
                    'rounded-full border border-white/18 bg-white/14 text-white shadow-none backdrop-blur',
                badgeIconClassName:
                    'rounded-full border-white/30 text-white',
                titleClassName:
                    'mt-7 max-w-3xl text-4xl leading-[0.98] font-black tracking-tight text-white sm:text-5xl lg:text-[4.4rem]',
                primaryButtonClassName:
                    'h-14 rounded-full border-0 bg-white px-8 text-sm font-semibold tracking-[0.2em] text-rose-900 uppercase shadow-xl shadow-rose-900/16 hover:bg-white/95',
                secondaryButtonClassName:
                    'h-14 rounded-full border-white/50 bg-white/8 px-8 text-sm font-semibold tracking-[0.18em] text-white uppercase backdrop-blur hover:bg-white/16',
                metaPillClassName:
                    'rounded-full border border-white/18 bg-white/12 px-4 py-2 backdrop-blur',
                mediaFrameClassName:
                    'relative rounded-[40px] border border-white/16 bg-white/10 p-4 shadow-[0_28px_60px_rgba(80,7,36,0.24)] backdrop-blur',
                mediaImageClassName:
                    'aspect-square w-full rounded-[28px] object-cover shadow-2xl',
                mediaFallbackClassName:
                    'flex aspect-square w-full items-center justify-center rounded-[28px] border border-white/20 bg-black/16 text-center text-white/86',
                imageDotActiveStyle: { backgroundColor: '#fce7f3' },
                imageDotInactiveStyle: {
                    backgroundColor: 'rgba(252,231,243,0.35)',
                },
            }}
        />
    );
}
