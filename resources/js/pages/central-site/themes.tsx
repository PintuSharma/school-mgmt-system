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
            <section className="relative overflow-x-clip bg-white pt-24 pb-16 sm:pt-28 sm:pb-20">
                <div className="ub-container relative">
                    <ThemesShowcase themes={props.themes} />
                </div>
            </section>
        </PremiumShell>
    );
}
