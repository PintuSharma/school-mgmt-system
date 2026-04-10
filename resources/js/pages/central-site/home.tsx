import SiteLayout from '@/components/central-site/site-layout';
import {
    heroTags,
    moduleCards,
    storyCards,
} from '@/components/central-site/site-content';
import type {
    BlogPreview,
    SharedCentralPageProps,
} from '@/components/central-site/site-types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BadgeCheck,
    Orbit,
    Sparkles,
    Star,
} from 'lucide-react';

export default function CentralHomePage(props: SharedCentralPageProps) {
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
                    <div className="mt-8 grid gap-4 sm:grid-cols-3">
                        {props.stats.map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[26px] border border-white/70 bg-white/85 px-5 py-5 shadow-[0_18px_44px_rgba(15,23,42,0.08)]"
                            >
                                <div className="font-[Sora] text-3xl font-semibold text-slate-950">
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
            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                    <Card className="central-panel central-fade-up">
                        <div className="central-section-kicker">Why this matters</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold tracking-tight text-slate-950">
                            The frontend now sells the platform before the dashboard has to.
                        </h2>
                        <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">
                            A stronger public experience helps schools trust the product faster, understand the multi-school model, and move smoothly into onboarding or admin access.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Button asChild className="rounded-full bg-slate-950 text-white">
                                <Link href="/modules">
                                    Explore Modules
                                    <ArrowRight className="ml-2 size-4" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="rounded-full border-slate-300 bg-white/75"
                            >
                                <Link href="/contact">Talk to the Platform</Link>
                            </Button>
                        </div>
                    </Card>

                    <div className="grid gap-4 sm:grid-cols-3">
                        {storyCards.map((item, index) => (
                            <Card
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
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="flex items-end justify-between gap-6">
                    <div>
                        <div className="central-section-kicker">Platform preview</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                            Key modules now introduced through a cleaner public narrative.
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
                        <Card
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
                        </Card>
                    ))}
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                    <Card className="central-panel">
                        <div className="central-section-kicker">Plans</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
                            Launch paths that fit different school growth stages.
                        </h2>
                        <div className="mt-8 grid gap-4">
                            {props.plans.map((plan) => (
                                <div
                                    key={plan.slug}
                                    className="rounded-[28px] border border-white/70 bg-white/85 px-6 py-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <div className="font-[Sora] text-xl font-semibold text-slate-950">
                                                {plan.name}
                                            </div>
                                            <div className="mt-2 text-sm leading-7 text-slate-600">
                                                {plan.description}
                                            </div>
                                        </div>
                                        <div className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
                                            {plan.price}
                                        </div>
                                    </div>
                                    <div className="mt-5 flex flex-wrap gap-2">
                                        {plan.features.map((feature) => (
                                            <span key={feature} className="central-chip">
                                                {feature}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <Card className="central-panel bg-[linear-gradient(180deg,rgba(15,23,42,0.96)_0%,rgba(30,41,59,0.96)_100%)] text-white">
                        <div className="central-section-kicker text-orange-300">
                            What changed
                        </div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold">
                            Separate pages, stronger motion, cleaner hierarchy.
                        </h2>
                        <div className="mt-8 space-y-4">
                            {[
                                'A sticky glass header and mobile menu',
                                'A more expressive color system and typography mix',
                                'Animated cards, glowing background shapes, and softer reveals',
                                'Dedicated frontend pages for Home, About, Modules, Facilities, Blog, and Contact',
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
                    </Card>
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-5 py-8 md:px-6 md:py-12">
                <div className="flex items-end justify-between gap-6">
                    <div>
                        <div className="central-section-kicker">From the blog</div>
                        <h2 className="mt-4 font-[Sora] text-3xl font-semibold text-slate-950">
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
            </section>
        </SiteLayout>
    );
}

function BlogCard({ post }: { post: BlogPreview }) {
    return (
        <Card className="central-soft-card overflow-hidden p-0">
            <div
                className="h-48"
                style={{
                    background: post.image
                        ? `linear-gradient(180deg, rgba(15,23,42,0.16), rgba(15,23,42,0.52)), url(${post.image}) center/cover`
                        : 'linear-gradient(135deg, #1d4ed8 0%, #0f766e 50%, #f97316 100%)',
                }}
            />
            <div className="px-6 py-6">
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
        </Card>
    );
}
