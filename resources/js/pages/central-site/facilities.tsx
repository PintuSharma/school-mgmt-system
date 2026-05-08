import CentralCard from '@/components/central-site/card';
import SiteLayout from '@/components/central-site/site-layout';
import { facilityCards } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import { MonitorPlay, PanelsTopLeft, ShieldEllipsis } from 'lucide-react';

export default function FacilitiesPage(props: SharedCentralPageProps) {
    return (
        <SiteLayout
            currentPath={props.currentPath}
            eyebrow="Frontend Facilities"
            title="The central frontend now has the polish to match the platform behind it."
            description="These are not campus facilities in the tenant-site sense. They are the public-facing capabilities that make the superadmin frontend feel trustworthy, modern, and easier to navigate."
        >
            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {facilityCards.map((item, index) => (
                        <CentralCard
                            key={item.title}
                            className="central-soft-card"
                        >
                            <span className="inline-flex rounded-full bg-slate-950 p-3 text-white">
                                {index === 0 ? (
                                    <MonitorPlay className="size-4" />
                                ) : index === 1 ? (
                                    <PanelsTopLeft className="size-4" />
                                ) : (
                                    <ShieldEllipsis className="size-4" />
                                )}
                            </span>
                            <h2 className="mt-5 font-[Sora] text-xl font-semibold text-slate-950">
                                {item.title}
                            </h2>
                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                {item.description}
                            </p>
                        </CentralCard>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-8 md:px-6 md:py-12">
                <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
                    <CentralCard className="central-panel">
                        <div className="central-section-kicker">Visual system</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                            A warmer palette, stronger font pairing, and motion that feels deliberate.
                        </h2>
                        <div className="mt-8 grid gap-4 sm:grid-cols-2">
                            {[
                                'Sora headlines for sharper product presence',
                                'Manrope body copy for smoother readability',
                                'Orange, blue, teal, and slate tones instead of a flat default look',
                                'Floating orbs and reveal transitions for more atmosphere',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="rounded-[24px] border border-white/70 bg-white/80 px-5 py-5 text-sm leading-7 text-slate-700"
                                >
                                    {item}
                                </div>
                            ))}
                        </div>
                    </CentralCard>

                    <CentralCard className="central-panel bg-[linear-gradient(160deg,#0f172a_0%,#1e3a8a_50%,#0f766e_100%)] text-white">
                        <div className="central-section-kicker text-orange-300">
                            Navigation
                        </div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold">
                            Every menu now stands on its own page.
                        </h2>
                        <p className="mt-4 text-base leading-8 text-white/80">
                            That means visitors no longer rely on one long scrolling homepage to understand the platform. They can move page by page through the story.
                        </p>
                        <div className="mt-8 grid gap-3">
                            {['Home', 'About', 'Modules', 'Facilities', 'Blog', 'Contact'].map(
                                (item) => (
                                    <div
                                        key={item}
                                        className="rounded-[20px] bg-white/8 px-4 py-4 text-sm font-medium text-white/85"
                                    >
                                        {item}
                                    </div>
                                ),
                            )}
                        </div>
                    </CentralCard>
                </div>
            </section>
        </SiteLayout>
    );
}
