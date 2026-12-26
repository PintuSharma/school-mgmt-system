import { Palette } from 'lucide-react';
import { Reveal } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import ThemesShowcase from '@/components/central-site/themes-showcase';
import type { CentralThemeItem } from '@/components/central-site/themes-showcase';

type CentralThemesPageProps = SharedCentralPageProps & {
    themes: CentralThemeItem[];
};

export default function ThemesPage(props: CentralThemesPageProps) {
    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="School Website Themes — SchoolMS Platform"
            description="Preview all tenant school website themes in live mobile and desktop frames."
        >
            <section className="relative overflow-hidden border-b border-[#ece9f4] bg-gradient-to-b from-[#faf8ff] via-white to-[#f6f4fb] pt-28 pb-10 sm:pt-32 sm:pb-12">
                <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[38rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#6e00b3]/10 via-[#ff4d00]/10 to-[#6e00b3]/10 blur-3xl" />
                <div className="ub-container relative">
                    <Reveal>
                        <div className="mx-auto max-w-3xl text-center">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3dcf2] bg-white px-3 py-1 text-xs font-semibold text-[#6e00b3] shadow-2xs">
                                <Palette className="size-3.5" />
                                {props.themes.length} Tenant Website Themes
                            </span>
                            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#12101a] sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                                Tenant{' '}
                                <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                    Theme Showcase
                                </span>
                            </h1>
                            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#5c586b] sm:text-base">
                                Scroll down to step through every stacked theme
                                card on the left and right and preview it live
                                in the center frame.
                            </p>
                        </div>
                    </Reveal>
                </div>
            </section>

            <section className="bg-[#f6f4fb] py-10 sm:py-14">
                <div className="ub-container">
                    <ThemesShowcase themes={props.themes} />
                </div>
            </section>
        </PremiumShell>
    );
}
