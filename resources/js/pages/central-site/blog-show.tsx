import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Calendar,
    ChevronLeft,
    ChevronRight,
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
    gallery_images?: string[];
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
    const slides = React.useMemo(() => {
        const list = [post.image, ...(post.gallery_images ?? [])]
            .map((item) => item?.trim() ?? '')
            .filter(Boolean);

        return Array.from(new Set(list));
    }, [post.image, post.gallery_images]);

    const [activeSlide, setActiveSlide] = React.useState(0);
    const [paused, setPaused] = React.useState(false);

    React.useEffect(() => {
        setActiveSlide(0);
    }, [post.slug]);

    React.useEffect(() => {
        if (slides.length <= 1 || paused) {
            return;
        }

        const timer = window.setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % slides.length);
        }, 4000);

        return () => window.clearInterval(timer);
    }, [slides.length, paused]);

    const prevSlide = () =>
        setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
    const nextSlide = () =>
        setActiveSlide((prev) => (prev + 1) % slides.length);

    return (
        <PremiumShell
            currentPath={currentPath || '/blog'}
            title={`${post.meta_title || post.title} — SchoolMS Journal`}
            description={post.meta_description || post.excerpt}
        >
            <article className="ub-hero-canvas bg-white pt-8 pb-16 sm:pt-12 sm:pb-20">
                <div className="ub-container">
                    {/* Top Back Link */}
                    <div className="mb-6">
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-2 !rounded-full border border-[#e2dced] bg-white px-4 py-2 text-xs font-semibold !text-[#12101a] !no-underline shadow-sm transition hover:border-[#c8bedd] hover:bg-[#faf9fc]"
                        >
                            <ArrowLeft className="size-3.5" />
                            <span>Back to Journal</span>
                        </Link>
                    </div>

                    {/* Editorial Float Layout: Right-side Hero Image Slider + Left-to-Full-Width Flowing Content */}
                    <div className="flow-root">
                        {/* Right-side Layered Hero Image Slider */}
                        <div
                            className="ub-hero-stage mb-8 lg:float-right lg:mt-1 lg:mb-6 lg:ml-12 lg:w-[46%]"
                            onMouseEnter={() => setPaused(true)}
                            onMouseLeave={() => setPaused(false)}
                        >
                            <div className="ub-hero-plate" aria-hidden="true" />
                            <div className="ub-hero-curtain relative">
                                {slides.length > 0 ? (
                                    slides.map((src, idx) => (
                                        <img
                                            key={`${src}-${idx}`}
                                            src={src}
                                            alt={`${post.image_alt || post.title} (${idx + 1}/${slides.length})`}
                                            className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${
                                                idx === activeSlide
                                                    ? 'opacity-100'
                                                    : 'pointer-events-none opacity-0'
                                            }`}
                                        />
                                    ))
                                ) : (
                                    <OptimizedPicture
                                        baseName={FALLBACK_BASES[0]}
                                        alt={post.image_alt || post.title}
                                        width={1152}
                                        height={864}
                                        sizes="(max-width: 1024px) 100vw, 46vw"
                                        priority
                                        className="size-full object-cover"
                                    />
                                )}

                                {slides.length > 1 ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={prevSlide}
                                            aria-label="Previous image"
                                            className="absolute top-1/2 left-3 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center !rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                                        >
                                            <ChevronLeft className="size-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={nextSlide}
                                            aria-label="Next image"
                                            className="absolute top-1/2 right-3 z-20 inline-flex size-9 -translate-y-1/2 items-center justify-center !rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                                        >
                                            <ChevronRight className="size-4" />
                                        </button>
                                        <div className="absolute right-4 bottom-4 z-20 flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1.5 backdrop-blur-md">
                                            {slides.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() =>
                                                        setActiveSlide(idx)
                                                    }
                                                    aria-label={`Show image ${idx + 1}`}
                                                    className={`h-1.5 !rounded-full transition-all ${
                                                        idx === activeSlide
                                                            ? 'w-5 bg-white'
                                                            : 'w-1.5 bg-white/45 hover:bg-white/75'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    </>
                                ) : null}
                            </div>

                            <div className="ub-hero-top-badge hidden items-center gap-2 sm:flex">
                                <BookOpen className="size-3.5 text-[#6e00b3]" />
                                <span>
                                    {post.category}
                                    {slides.length > 1
                                        ? ` · ${activeSlide + 1}/${slides.length}`
                                        : ''}
                                </span>
                            </div>

                            <div className="ub-hero-trip-card">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className="ub-live-dot"
                                            aria-hidden="true"
                                        />
                                        <span className="text-[11.5px] font-semibold tracking-[0.06em] text-white uppercase">
                                            SchoolMS Journal
                                        </span>
                                    </div>
                                    <span className="text-[12px] font-medium text-[#b8b3c4]">
                                        {post.reading_time_minutes} min read
                                    </span>
                                </div>
                                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] font-medium text-white">
                                    <span className="inline-flex items-center gap-1.5">
                                        <User className="size-3.5 text-[#d7a6ff]" />
                                        {post.author}
                                    </span>
                                    {post.date ? (
                                        <span className="inline-flex items-center gap-1.5 text-[#d6d1e3]">
                                            <Calendar className="size-3.5 text-[#d7a6ff]" />
                                            {post.date}
                                        </span>
                                    ) : null}
                                    {post.views_count > 0 ? (
                                        <span className="inline-flex items-center gap-1.5 text-[#3fd284]">
                                            <Eye className="size-3.5" />
                                            {post.views_count} views
                                        </span>
                                    ) : null}
                                </div>
                            </div>
                        </div>

                        {/* Left-side Heading, Meta, Excerpt & Flowing Article Content */}
                        <div className="ub-kicker mb-4">{post.category}</div>

                        <h1 className="ub-display !text-[2.1rem] !leading-[1.08] sm:!text-[2.85rem] lg:!text-[3.1rem]">
                            {post.title}
                        </h1>

                        <div className="mt-5 flex flex-wrap items-center gap-4 border-b border-[#ece9f4] pb-4 text-sm text-[#52525b]">
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#12101a]">
                                <User className="size-4 text-[#6e00b3]" />
                                {post.author}
                            </span>
                            {post.date ? (
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar className="size-4 text-[#6e00b3]" />
                                    {post.date}
                                </span>
                            ) : null}
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="size-4 text-[#6e00b3]" />
                                {post.reading_time_minutes} min read
                            </span>
                        </div>

                        {post.excerpt ? (
                            <p className="ub-body-lead mt-5 text-[17px] leading-relaxed text-[#4b455b]">
                                {post.excerpt}
                            </p>
                        ) : null}

                        {/* Article Body: flows beside image on left, then wraps full-width underneath */}
                        <div
                            className="mt-6 text-[16px] leading-8 text-[#27272a] [&_a]:font-semibold [&_a]:text-[#6e00b3] [&_a]:underline [&_blockquote]:my-6 [&_blockquote]:rounded-r-2xl [&_blockquote]:border-l-4 [&_blockquote]:border-[#6e00b3] [&_blockquote]:bg-[#faf9fc] [&_blockquote]:px-5 [&_blockquote]:py-3 [&_blockquote]:italic [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#12101a] [&_h3]:mt-6 [&_h3]:mb-2.5 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#12101a] [&_img]:my-6 [&_img]:rounded-2xl [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
                            dangerouslySetInnerHTML={{ __html: post.content }}
                        />
                    </div>

                    {/* Tags */}
                    {post.tags.length > 0 ? (
                        <div className="clear-both mt-10 flex flex-wrap items-center gap-2 border-t border-[#ece9f4] pt-6">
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
                    <div className="clear-both mt-12 rounded-[28px] border border-[#e6e2ee] bg-[#faf9fc] p-6 sm:p-8">
                        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                            <div>
                                <div className="ub-kicker">
                                    Launch Your School Online
                                </div>
                                <h2 className="ub-card-title mt-2 !text-xl sm:!text-2xl">
                                    Ready to set up your school website?
                                </h2>
                                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-[#52525b]">
                                    Get a custom-domain school website, isolated
                                    database, and complete campus admin portal
                                    in 3–5 days.
                                </p>
                            </div>
                            <Link
                                href="/school-website-request"
                                className="ub-btn ub-btn-brand shrink-0 !rounded-full"
                            >
                                <span>Request Website</span>
                                <ArrowRight className="size-4" />
                            </Link>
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
