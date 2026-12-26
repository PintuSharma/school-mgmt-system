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
            description="Explore and preview all tenant school website themes across desktop, tablet, and mobile frames."
        >
            <section className="relative overflow-x-clip bg-gradient-to-b from-[#faf8ff] via-[#f6f4fb] to-white pt-24 pb-16 sm:pt-28 sm:pb-20">
                <div className="pointer-events-none absolute -top-24 left-1/3 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-[#6e00b3]/10 via-[#ff4d00]/8 to-transparent blur-3xl" />
                <div className="ub-container relative">
                    <ThemesShowcase themes={props.themes} />
                </div>
            </section>
        </PremiumShell>
    );
}
