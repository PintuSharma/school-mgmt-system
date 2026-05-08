import CentralCard from '@/components/central-site/card';
import SiteLayout from '@/components/central-site/site-layout';
import { contactChannels } from '@/components/central-site/site-content';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import { Button } from '@/components/ui/button';
import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';

export default function ContactPage(props: SharedCentralPageProps) {
    return (
        <SiteLayout
            currentPath={props.currentPath}
            eyebrow="Contact & Next Steps"
            title="Give schools a clearer next step from the public site into the platform."
            description="The contact page is designed as an action hub: request a website, open superadmin access, or review platform updates without forcing users back through the homepage."
        >
            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-5 md:grid-cols-3">
                    {contactChannels.map((channel) => (
                        <CentralCard
                            key={channel.title}
                            className="central-soft-card"
                        >
                            <h2 className="font-[Sora] text-2xl font-semibold text-slate-950">
                                {channel.title}
                            </h2>
                            <p className="mt-4 text-sm leading-7 text-slate-600">
                                {channel.body}
                            </p>
                            <div className="mt-6">
                                <Button
                                    asChild
                                    className="rounded-full bg-slate-950 text-white"
                                >
                                    <Link href={channel.href}>
                                        {channel.cta}
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                </Button>
                            </div>
                        </CentralCard>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-8 md:px-6 md:py-12">
                <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
                    <CentralCard className="central-panel">
                        <div className="central-section-kicker">Recommended flow</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                            A simple path from interest to rollout.
                        </h2>
                        <div className="mt-8 space-y-4">
                            {[
                                'Review the platform pages and module overview',
                                'Open the school website request form with the preferred domain and plan',
                                'Move into superadmin operations after onboarding begins',
                            ].map((item, index) => (
                                <div
                                    key={item}
                                    className="rounded-[24px] border border-white/70 bg-white/80 px-5 py-5"
                                >
                                    <div className="text-sm font-semibold tracking-[0.22em] text-orange-600 uppercase">
                                        Step {index + 1}
                                    </div>
                                    <div className="mt-3 text-sm leading-7 text-slate-700">
                                        {item}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CentralCard>

                    <CentralCard className="central-panel bg-[linear-gradient(150deg,#0f172a_0%,#1e3a8a_52%,#f97316_140%)] text-white">
                        <div className="central-section-kicker text-orange-300">
                            Why this page exists
                        </div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold">
                            Not every visitor starts on the homepage.
                        </h2>
                        <p className="mt-4 text-base leading-8 text-white/80">
                            A separate contact page helps the frontend behave more like a real product website, especially for people coming from referrals, blog links, or direct outreach.
                        </p>
                        <div className="mt-8 rounded-[28px] bg-white/10 px-6 py-6 text-sm leading-7 text-white/80">
                            The result is a superadmin frontend that feels more complete, more intentional, and easier to trust at first glance.
                        </div>
                    </CentralCard>
                </div>
            </section>
        </SiteLayout>
    );
}
