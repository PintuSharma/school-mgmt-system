import CentralCard from '@/components/central-site/card';
import SiteLayout from '@/components/central-site/site-layout';
import {
    heroTags,
    moduleCards,
    storyCards,
} from '@/components/central-site/site-content';
import type {
    CentralHomePageProps,
    BlogPreview,
} from '@/components/central-site/site-types';
import TestimonialCarousel from '@/components/central-site/testimonial-carousel';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    Orbit,
    Rocket,
    Sparkles,
    Star,
} from 'lucide-react';

export default function CentralHomePage(props: CentralHomePageProps) {
    return (
        <SiteLayout
            currentPath={props.currentPath}
            eyebrow="Modern School Platform"
            title="A bold superadmin frontend for managing many school websites with confidence."
            description="The central site now works like a modern product homepage: animated, clearer, more colorful, and split into dedicated pages that explain the platform properly."
            hero={
                <div className="central-hero-card">
                    <div className="flex flex-wrap items-center gap-3">
                        {heroTags.map((tag) => (
                            <span key={tag} className="central-pill">
                                <Sparkles className="size-3.5" />
                                {tag}
                            </span>
                        ))}
                    </div>
                    <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
                        {props.stats.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[22px] border border-white/70 bg-white/85 px-4 py-4 shadow-[0_18px_44px_rgba(15,23,42,0.08)] sm:rounded-[26px] sm:px-5 sm:py-5"
                            >
                                <div className="font-[Sora] text-2xl font-semibold text-slate-950 sm:text-3xl">
                                    {item.value}
                                </div>
                                <div className="mt-2 text-sm leading-6 text-slate-500">
                                    {item.label}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            }
        >
            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-5 md:px-6 md:py-10">
                <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                    <CentralCard className="central-panel central-fade-up">
                        <div className="central-section-kicker">
                            Why this matters
                        </div>
                        <h2 className="mt-4 font-[Sora] text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
                            The frontend now sells the platform before the
                            dashboard has to.
                        </h2>
                        <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
                            A stronger public experience helps schools trust the
                            product faster, understand the multi-school model,
                            and move smoothly into onboarding or admin access.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            <Button
                                asChild
                                className="w-full rounded-full bg-slate-950 text-white sm:w-auto"
                            >
                                <Link href="/modules">
                                    Explore Modules
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="w-full rounded-full border-slate-300 bg-white/75 sm:w-auto"
                            >
                                <Link href="/contact">
                                    Talk to the Platform
                                </Link>
                            </Button>
                        </div>
                    </CentralCard>

                    <div className="grid gap-4 sm:grid-cols-3">
                        {storyCards.map((item, index) => (
                            <CentralCard
                                key={item.title}
                                className="central-soft-card central-fade-up"
                                style={{ animationDelay: `${index * 110}ms` }}
                            >
                                <div className="inline-flex rounded-full bg-slate-950 p-3 text-white">
                                    {index === 0 ? (
                                        <Orbit className="size-4" />
                                    ) : index === 1 ? (
                                        <BadgeCheck className="size-4" />
                                    ) : (
                                        <Star className="size-4" />
                                    )}
                                </div>
                                <h3 className="mt-5 font-[Sora] text-xl font-semibold text-slate-950">
                                    {item.title}
                                </h3>
                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    {item.description}
                                </p>
                            </CentralCard>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-5 md:px-6 md:py-10">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                    <div>
                        <div className="central-section-kicker">
                            Platform preview
                        </div>
                        <h2 className="mt-4 font-[Sora] text-2xl font-semibold text-slate-950 sm:text-3xl">
                            Key modules now introduced through a cleaner public
                            narrative.
                        </h2>
                    </div>
                    <Button
                        asChild
                        variant="outline"
                        className="hidden rounded-full border-slate-300 bg-white/70 lg:inline-flex"
                    >
                        <Link href="/modules">View all modules</Link>
                    </Button>
                </div>

                <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {moduleCards.slice(0, 6).map((item, index) => (
                        <CentralCard
                            key={item.title}
                            className="central-soft-card central-fade-up"
                            style={{ animationDelay: `${index * 90}ms` }}
                        >
                            <h3 className="font-[Sora] text-xl font-semibold text-slate-950">
                                {item.title}
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                {item.description}
                            </p>
                        </CentralCard>
                    ))}
                </div>
                <div className="mt-6 lg:hidden">
                    <Button
                        asChild
                        variant="outline"
                        className="w-full rounded-full border-slate-300 bg-white/70"
                    >
                        <Link href="/modules">View all modules</Link>
                    </Button>
                </div>
            </section>

            {props.testimonials.length > 0 ? (
                <section className="mx-auto max-w-7xl px-4 py-6 sm:px-5 md:px-6 md:py-10">
                    <TestimonialCarousel
                        testimonials={props.testimonials}
                        summary={props.testimonialSummary}
                    />
                </section>
            ) : null}

            <section className="mx-auto max-w-7xl px-4 py-6 sm:px-5 md:px-6 md:py-10">
                <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                    <CentralCard className="central-panel">
                        <div className="central-section-kicker">
                            Pricing Preview
                        </div>
                        <h2 className="mt-4 font-[Sora] text-2xl font-semibold text-slate-950 sm:text-3xl">
                            Pricing now has its own dedicated page with more
                            room to compare plans properly.
                        </h2>
                        <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
                            The homepage now gives a quick snapshot, while the
                            new pricing page explains rollout fit, plan
                            highlights, and next steps in a cleaner way.
                        </p>
                        <div
                            className={cn(
                                'mt-8 grid gap-4',
                                props.plans.length === 1
                                    ? 'md:max-w-sm md:grid-cols-1'
                                    : props.plans.length === 2
                                      ? 'md:grid-cols-2'
                                      : 'md:grid-cols-2 xl:grid-cols-3',
                            )}
                        >
                            {props.plans.map((plan, index) => (
                                <div
                                    key={plan.slug}
                                    className="flex min-h-[20rem] flex-col rounded-[24px] border border-white/70 bg-white/85 px-4 py-4 shadow-[0_16px_40px_rgba(15,23,42,0.08)] sm:min-h-[22rem] sm:rounded-[28px] sm:px-5 sm:py-5"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="font-[Sora] text-xl font-semibold text-slate-950">
                                            {plan.name}
                                        </div>
                                        {index === 1 ? (
                                            <span className="rounded-full bg-orange-100 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-orange-600 uppercase">
                                                Popular
                                            </span>
                                        ) : null}
                                    </div>
                                    <div className="mt-4 text-2xl font-semibold text-slate-950">
                                        {plan.price}
                                    </div>
                                    <div className="mt-3 text-sm leading-7 text-slate-600">
                                        {plan.description}
                                    </div>
                                    <div className="mt-auto flex items-center gap-2 pt-4 text-sm text-slate-500">
                                        <span className="inline-flex rounded-full bg-slate-100 p-2 text-slate-700">
                                            <Rocket className="size-4" />
                                        </span>
                                        <span>
                                            {plan.autoProvision
                                                ? 'Auto-provisioning available'
                                                : 'Managed provisioning'}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8">
                            <Button
                                asChild
                                className="w-full rounded-full bg-slate-950 text-white sm:w-auto"
                            >
                                <Link href="/pricing">
                                    View Pricing Page
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                        </div>
                    </CentralCard>

                    <CentralCard className="central-panel !border-white/10 !bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(30,41,59,0.96)_100%)] text-white">
                        <div className="central-section-kicker text-orange-300">
                            Pricing notes
                        </div>
                        <h2 className="mt-4 font-[Sora] text-2xl font-semibold sm:text-3xl">
                            Simple for launch teams, flexible enough for larger
                            rollouts.
                        </h2>
                        <div className="mt-8 space-y-4">
                            {[
                                'Plans are ordered from lighter rollout needs to more operationally mature setups.',
                                'The new pricing page gives each plan enough breathing room to feel easier to compare.',
                                'Visitors can move directly from pricing into the website request and checkout flow.',
                                'Custom rollout conversations can still start from the request form when a school needs something more tailored.',
                            ].map((item) => (
                                <div
                                    key={item}
                                    className="flex items-start gap-3 rounded-[22px] bg-white/8 px-4 py-4"
                                >
                                    <span className="mt-1 inline-flex rounded-full bg-orange-500/20 p-2 text-orange-300">
                                        <Sparkles className="size-4" />
                                    </span>
                                    <span className="text-sm leading-7 text-white/80">
                                        {item}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 rounded-[24px] border border-white/10 bg-white/8 px-5 py-5">
                            <div className="text-sm font-semibold tracking-[0.2em] text-white/55 uppercase">
                                Next step
                            </div>
                            <p className="mt-3 text-sm leading-7 text-white/75">
                                Share your school name, preferred domain, and
                                selected plan to start the onboarding
                                conversation.
                            </p>
                            <Button
                                asChild
                                className="mt-5 w-full rounded-full bg-white text-slate-950 hover:bg-white/90 sm:w-auto"
                            >
                                <Link href="/school-website-request">
                                    Request Website
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                        </div>
                    </CentralCard>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-5 md:px-6 md:py-12">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                    <div>
                        <div className="central-section-kicker">
                            From the blog
                        </div>
                        <h2 className="mt-4 font-[Sora] text-2xl font-semibold text-slate-950 sm:text-3xl">
                            Recent platform stories and rollout updates.
                        </h2>
                    </div>
                    <Button
                        asChild
                        variant="outline"
                        className="hidden rounded-full border-slate-300 bg-white/70 lg:inline-flex"
                    >
                        <Link href="/blog">Open blog page</Link>
                    </Button>
                </div>

                <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {props.recentBlogs.slice(0, 3).map((post, index) => (
                        <BlogCard key={`${post.slug}-${index}`} post={post} />
                    ))}
                </div>
                <div className="mt-6 lg:hidden">
                    <Button
                        asChild
                        variant="outline"
                        className="w-full rounded-full border-slate-300 bg-white/70"
                    >
                        <Link href="/blog">Open blog page</Link>
                    </Button>
                </div>
            </section>
        </SiteLayout>
    );
}

function BlogCard({ post }: { post: BlogPreview }) {
    return (
        <CentralCard className="central-soft-card overflow-hidden p-0">
            <div
                className="h-44 sm:h-48"
                style={{
                    background: post.image
                        ? `linear-gradient(180deg, rgba(15,23,42,0.16), rgba(15,23,42,0.52)), url(${post.image}) center/cover`
                        : 'linear-gradient(135deg, #1d4ed8 0%, #0f766e 50%, #f97316 100%)',
                }}
            />
            <div className="px-5 py-5 sm:px-6 sm:py-6">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase">
                    <span className="central-chip">{post.category}</span>
                    <span>{post.date}</span>
                </div>
                <h3 className="mt-4 font-[Sora] text-xl font-semibold text-slate-950">
                    {post.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">
                    {post.excerpt}
                </p>
                <div className="mt-5 text-sm font-medium text-slate-500">
                    {post.author}
                </div>
            </div>
        </CentralCard>
    );
}
