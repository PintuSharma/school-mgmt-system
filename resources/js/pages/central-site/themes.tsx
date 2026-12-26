import { Link } from '@inertiajs/react';
import { ArrowRight, Palette, Sparkles } from 'lucide-react';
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
            description="Preview all tenant school website themes in live desktop computer and mobile frames before launching your campus portal."
        >
            {/* Compact Hero Header */}
            <section className="relative overflow-hidden border-b border-[#ece9f4] bg-gradient-to-b from-[#faf8ff] via-white to-[#f6f4fb] pt-28 pb-12 sm:pt-32 sm:pb-14">
                <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[38rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#6e00b3]/10 via-[#ff4d00]/10 to-[#6e00b3]/10 blur-3xl" />
                <div className="ub-container relative">
                    <Reveal>
                        <div className="mx-auto max-w-3xl text-center">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e3dcf2] bg-white px-3 py-1 text-xs font-semibold text-[#6e00b3] shadow-2xs">
                                <Palette className="size-3.5" />
                                {props.themes.length} Tenant Website Themes
                            </span>
                            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#12101a] sm:text-4xl lg:text-[44px] lg:leading-[1.12]">
                                Preview Every{' '}
                                <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                    School Theme Live
                                </span>
                            </h1>
                            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#5c586b] sm:text-base">
                                Pick any theme from the left or right panels,
                                toggle Mobile Preview to switch between Computer
                                and Phone frames, and scroll down to inspect the
                                full layout.
                            </p>
                        </div>
                    </Reveal>
                </div>
            </section>

            {/* Interactive Left/Right Themes + Center Computer/Mobile Frame */}
            <section className="bg-[#f6f4fb] py-10 sm:py-14">
                <div className="ub-container">
                    <ThemesShowcase themes={props.themes} />
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="border-t border-[#ece9f4] bg-white py-14">
                <div className="ub-container">
                    <div className="flex flex-col items-center justify-between gap-6 rounded-3xl border border-[#e6e2f0] bg-gradient-to-r from-[#12101a] via-[#1c162b] to-[#12101a] px-6 py-8 text-white shadow-xl sm:flex-row sm:px-10">
                        <div>
                            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                                <Sparkles className="size-3.5" />
                                Switch themes anytime from your school dashboard
                            </div>
                            <h2 className="mt-1.5 text-xl font-bold sm:text-2xl">
                                Ready to launch your school website?
                            </h2>
                        </div>
                        <Link
                            href="/school-website-request"
                            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#12101a] shadow-lg transition hover:bg-white/90"
                        >
                            Request Your Website
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}
