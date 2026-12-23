import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import * as React from 'react';
import {
    OptimizedPicture,
    Reveal,
} from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import type {
    BlogPreview,
    SharedCentralPageProps,
} from '@/components/central-site/site-types';

const BLOG_FALLBACK_BASES = [
    'campus-classroom',
    'campus-library',
    'story-desk',
    'campus-hero',
];

export default function BlogPage(props: SharedCentralPageProps) {
    const [featured, ...posts] = props.recentBlogs;

    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Platform Blog — SchoolMS Stories & Updates"
            description="Recent stories, product notes, and rollout updates from the SchoolMS platform team."
        >
            {/* Hero */}
            <section className="ub-hero-canvas pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="ub-container">
                    <div className="max-w-3xl">
                        <div className="ub-fade-enter ub-kicker mb-4">
                            Platform Journal
                        </div>
                        <h1 className="ub-hero-title">
                            <span className="ub-line-mask">
                                <span className="ub-line-inner">
                                    Stories, product notes,
                                </span>
                            </span>
                            <span className="ub-line-mask">
                                <span className="ub-line-inner ub-line-delay-1">
                                    <span className="text-[#6e00b3]">
                                        and rollout updates.
                                    </span>
                                </span>
                            </span>
                        </h1>
                        <p className="ub-fade-enter ub-fade-delay-1 ub-body-lead mt-5 max-w-2xl">
                            Launch announcements, school onboarding stories, and
                            platform thinking from the SchoolMS team.
                        </p>
                    </div>
                </div>
            </section>

            {/* Featured Story */}
            {featured ? (
                <section className="border-t border-[#ece9f4] bg-white pt-12 pb-6 md:pt-16 md:pb-10">
                    <div className="ub-container">
                        <Reveal>
                            <FeaturedStoryCard post={featured} />
                        </Reveal>
                    </div>
                </section>
            ) : null}

            {/* Story Grid */}
            {posts.length > 0 ? (
                <section className="bg-white py-12 md:py-16">
                    <div className="ub-container">
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                            {posts.map((post, index) => (
                                <Reveal
                                    key={`${post.slug}-${index}`}
                                    delayMs={index * 75}
                                    className="md:h-full"
                                >
                                    <BlogCard
                                        post={post}
                                        fallbackBase={
                                            BLOG_FALLBACK_BASES[
                                                (index + 1) %
                                                    BLOG_FALLBACK_BASES.length
                                            ]
                                        }
                                    />
                                </Reveal>
                            ))}
                        </div>
                    </div>
                </section>
            ) : null}
        </PremiumShell>
    );
}

function FeaturedStoryCard({ post }: { post: BlogPreview }) {
    const [imageFailed, setImageFailed] = React.useState(false);
    const cleanedImage = post.image?.trim() ?? '';
    const showRemoteImage = cleanedImage !== '' && !imageFailed;

    return (
        <article className="ub-story-card ub-media-hover overflow-hidden">
            <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
                <div className="ub-media-frame aspect-[16/10] rounded-none shadow-none lg:aspect-auto lg:min-h-[340px]">
                    {showRemoteImage ? (
                        <img
                            src={cleanedImage}
                            alt={post.title}
                            width={960}
                            height={600}
                            loading="eager"
                            decoding="async"
                            onError={() => setImageFailed(true)}
                            className="size-full object-cover"
                        />
                    ) : (
                        <OptimizedPicture
                            baseName={BLOG_FALLBACK_BASES[0]}
                            alt={post.title}
                            width={960}
                            height={600}
                            sizes="(max-width: 1024px) 100vw, 50vw"
                            priority
                            className="size-full object-cover"
                        />
                    )}
                    <span className="absolute top-4 left-4 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-white uppercase backdrop-blur-md">
                        Featured · {post.category}
                    </span>
                </div>

                <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                    <div className="text-[12px] font-semibold tracking-[0.08em] text-[#6e00b3] uppercase">
                        {post.date}
                        {post.author ? ` · ${post.author}` : ''}
                    </div>
                    <h2 className="ub-section-title mt-3 !text-[1.6rem] sm:!text-[2rem]">
                        {post.title}
                    </h2>
                    <p className="mt-3.5 text-[15px] leading-relaxed text-[#52525b]">
                        {post.excerpt}
                    </p>
                    <div className="mt-6">
                        <Link
                            href="/school-website-request"
                            className="ub-btn ub-btn-brand !rounded-full"
                        >
                            Request Website
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </div>
        </article>
    );
}

function BlogCard({
    post,
    fallbackBase,
}: {
    post: BlogPreview;
    fallbackBase: string;
}) {
    const [imageFailed, setImageFailed] = React.useState(false);
    const cleanedImage = post.image?.trim() ?? '';
    const showRemoteImage = cleanedImage !== '' && !imageFailed;

    return (
        <article className="ub-story-card ub-media-hover">
            <div className="ub-media-frame aspect-[16/10] rounded-none shadow-none">
                {showRemoteImage ? (
                    <img
                        src={cleanedImage}
                        alt={post.title}
                        width={960}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        onError={() => setImageFailed(true)}
                        className="size-full object-cover"
                    />
                ) : (
                    <OptimizedPicture
                        baseName={fallbackBase}
                        alt={post.title}
                        width={960}
                        height={600}
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="size-full object-cover"
                    />
                )}
                <span className="absolute top-3.5 left-3.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-white uppercase backdrop-blur-md">
                    {post.category}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="text-[12px] font-medium text-[#6c6778]">
                    {post.date}
                    {post.author ? ` · ${post.author}` : ''}
                </div>
                <h3 className="ub-blog-title mt-2.5 line-clamp-2">
                    {post.title}
                </h3>
                <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-[#52525b]">
                    {post.excerpt}
                </p>
            </div>
        </article>
    );
}
