import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Calendar,
    Clock,
    Eye,
    Tag,
    User,
} from 'lucide-react';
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

type SingleBlogPost = {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    image: string | null;
    image_alt: string;
    date: string | null;
    author: string;
    reading_time_minutes: number;
    views_count: number;
    tags: string[];
    meta_title: string;
    meta_description: string;
};

type Props = SharedCentralPageProps & {
    post: SingleBlogPost;
    relatedPosts: BlogPreview[];
};

const FALLBACK_BASES = [
    'campus-classroom',
    'campus-library',
    'story-desk',
    'campus-hero',
];

export default function CentralBlogShowPage({
    currentPath,
    post,
    relatedPosts,
}: Props) {
    const [imageFailed, setImageFailed] = React.useState(false);
    const cleanedImage = post.image?.trim() ?? '';
    const showRemoteImage = cleanedImage !== '' && !imageFailed;

    return (
        <PremiumShell
            currentPath={currentPath || '/blog'}
            title={`${post.meta_title || post.title} — SchoolMS Journal`}
            description={post.meta_description || post.excerpt}
        >
            <article className="bg-white pt-8 pb-16 sm:pt-12 sm:pb-20">
                <div className="ub-container">
                    {/* Back Navigation */}
                    <div className="mx-auto max-w-4xl">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-2 !rounded-full border border-[#e2dced] bg-[#faf9fc] px-4 py-2 text-xs font-semibold !text-[#12101a] !no-underline transition hover:border-[#c8bedd] hover:bg-white"
                        >
                            <ArrowLeft className="size-3.5" />
                            <span>Back to Journal</span>
                        </Link>

                        {/* Article Header */}
                        <div className="mt-6">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="ub-kicker">
                                    {post.category}
                                </span>
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6c6778]">
                                    <Clock className="size-3.5 text-[#6e00b3]" />
                                    {post.reading_time_minutes} min read
                                </span>
                                {post.views_count > 0 ? (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6c6778]">
                                        <Eye className="size-3.5 text-[#6e00b3]" />
                                        {post.views_count} views
                                    </span>
                                ) : null}
                            </div>

                            <h1 className="ub-display mt-4 !text-[2rem] !leading-[1.12] sm:!text-[2.75rem]">
                                {post.title}
                            </h1>

                            {post.excerpt ? (
                                <p className="mt-4 text-base leading-relaxed text-[#52525b] sm:text-lg">
                                    {post.excerpt}
                                </p>
                            ) : null}

                            <div className="mt-6 flex flex-wrap items-center gap-4 border-y border-[#ece9f4] py-4 text-sm text-[#52525b]">
                                <span className="inline-flex items-center gap-2 font-semibold text-[#12101a]">
                                    <User className="size-4 text-[#6e00b3]" />
                                    {post.author}
                                </span>
                                {post.date ? (
                                    <span className="inline-flex items-center gap-2">
                                        <Calendar className="size-4 text-[#6e00b3]" />
                                        {post.date}
                                    </span>
                                ) : null}
                            </div>
                        </div>

                        {/* Featured Image */}
                        <div className="mt-8 overflow-hidden rounded-[28px] border border-[#ece9f4] bg-[#faf9fc]">
                            <div className="aspect-[16/9] w-full">
                                {showRemoteImage ? (
                                    <img
                                        src={cleanedImage}
                                        alt={post.image_alt || post.title}
                                        onError={() => setImageFailed(true)}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    <OptimizedPicture
                                        baseName={FALLBACK_BASES[0]}
                                        alt={post.image_alt || post.title}
                                        width={1200}
                                        height={675}
                                        sizes="(max-width: 1024px) 100vw, 900px"
                                        priority
                                        className="size-full object-cover"
                                    />
                                )}
                            </div>
                        </div>

                        {/* Article Body */}
                        <div
                            className="mt-8 text-[16px] leading-8 text-[#27272a] [&_a]:font-semibold [&_a]:text-[#6e00b3] [&_a]:underline [&_blockquote]:my-6 [&_blockquote]:rounded-r-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-[#6e00b3] [&_blockquote]:bg-[#faf9fc] [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:italic [&_h2]:mt-9 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#12101a] [&_h3]:mt-7 [&_h3]:mb-2.5 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#12101a] [&_img]:my-6 [&_img]:rounded-2xl [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
                            dangerouslySetInnerHTML={{ __html: post.content }}
                        />

                        {/* Tags */}
                        {post.tags.length > 0 ? (
                            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-[#ece9f4] pt-6">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#6c6778] uppercase">
                                    <Tag className="size-3.5 text-[#6e00b3]" />
                                    Tags:
                                </span>
                                {post.tags.map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded-full border border-[#e6e2ee] bg-[#faf9fc] px-3 py-1 text-xs font-semibold text-[#4b455b]"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        ) : null}

                        {/* Bottom CTA Card */}
                        <div className="mt-12 rounded-[28px] border border-[#e6e2ee] bg-[#faf9fc] p-6 sm:p-8">
                            <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                                <div>
                                    <div className="ub-kicker">
                                        Launch Your School Online
                                    </div>
                                    <h2 className="ub-card-title mt-2 !text-xl sm:!text-2xl">
                                        Ready to set up your school website?
                                    </h2>
                                    <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#52525b]">
                                        Get a custom-domain school website,
                                        isolated database, and complete campus
                                        admin portal in 3–5 days.
                                    </p>
                                </div>
                                <Link
                                    href="/school-website-request"
                                    className="ub-btn ub-btn-brand !rounded-full shrink-0"
                                >
                                    <span>Request Website</span>
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Related Stories */}
                    {relatedPosts.length > 0 ? (
                        <div className="mt-16 border-t border-[#ece9f4] pt-12">
                            <div className="flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <div className="ub-kicker">
                                        More from the Journal
                                    </div>
                                    <h2 className="ub-section-title mt-2 !text-2xl sm:!text-3xl">
                                        Related stories
                                    </h2>
                                </div>
                                <Link
                                    href="/blog"
                                    className="inline-flex items-center gap-1.5 text-sm font-bold !text-[#6e00b3] !no-underline hover:!underline"
                                >
                                    <span>View all posts</span>
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>

                            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                                {relatedPosts.map((item, idx) => (
                                    <Reveal
                                        key={item.slug}
                                        delayMs={idx * 70}
                                        className="md:h-full"
                                    >
                                        <RelatedCard
                                            post={item}
                                            fallbackBase={
                                                FALLBACK_BASES[
                                                    (idx + 1) %
                                                        FALLBACK_BASES.length
                                                ]
                                            }
                                        />
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>
            </article>
        </PremiumShell>
    );
}

function RelatedCard({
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
        <article className="ub-story-card ub-media-hover flex flex-col">
            <Link
                href={`/blog/${post.slug}`}
                className="ub-media-frame block aspect-[16/10] rounded-none shadow-none"
            >
                {showRemoteImage ? (
                    <img
                        src={cleanedImage}
                        alt={post.title}
                        onError={() => setImageFailed(true)}
                        className="size-full object-cover"
                    />
                ) : (
                    <OptimizedPicture
                        baseName={fallbackBase}
                        alt={post.title}
                        width={960}
                        height={600}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="size-full object-cover"
                    />
                )}
                <span className="absolute top-3.5 left-3.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-semibold tracking-[0.06em] text-white uppercase backdrop-blur-md">
                    {post.category}
                </span>
            </Link>

            <div className="flex flex-1 flex-col p-5">
                <div className="text-[12px] font-medium text-[#6c6778]">
                    {post.date}
                    {post.author ? ` · ${post.author}` : ''}
                </div>
                <h3 className="ub-blog-title mt-2 line-clamp-2">
                    <Link
                        href={`/blog/${post.slug}`}
                        className="!text-[#12101a] !no-underline transition hover:!text-[#6e00b3]"
                    >
                        {post.title}
                    </Link>
                </h3>
                <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-[#52525b]">
                    {post.excerpt}
                </p>
                <div className="mt-auto pt-4">
                    <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold !text-[#6e00b3] !no-underline transition hover:gap-2"
                    >
                        <span>Read article</span>
                        <ArrowRight className="size-3.5" />
                    </Link>
                </div>
            </div>
        </article>
    );
}
