import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Clock,
    Eye,
    Tag,
    User,
} from 'lucide-react';
import * as React from 'react';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import type { SchoolBlogPost, SchoolWebsiteProps } from '@/types/school';

type SingleSchoolBlogPost = {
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
};

type Props = SchoolWebsiteProps & {
    post: SingleSchoolBlogPost;
    relatedPosts: SchoolBlogPost[];
};

export default function TenantWebsiteBlogShow(props: Props) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.BlogShow;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteBlogShowContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteBlogShowContent(props: Props) {
    const { school, post, relatedPosts } = props;
    const { language } = useWebsiteLanguage();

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
        <TenantWebsiteLayout
            {...props}
            eyebrow={post.category}
            title={post.title}
            intro={post.excerpt}
        >
            <div className="space-y-10">
                <div>
                    <Link
                        href="/blogs"
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 no-underline shadow-xs transition hover:bg-slate-50"
                    >
                        <ArrowLeft className="size-3.5" />
                        <span>
                            {translateWebsiteText(
                                language,
                                'Back to Blogs',
                                'ब्लॉग पर वापस जाएं',
                            )}
                        </span>
                    </Link>
                </div>

                {/* Editorial Float Layout: Right-side image slider + Left-to-full-width content */}
                <div className="flow-root rounded-[30px] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 lg:p-10">
                    {slides.length > 0 ? (
                        <div
                            className="relative mb-6 aspect-[16/11] overflow-hidden rounded-[24px] border border-slate-200/80 bg-slate-50 shadow-sm lg:float-right lg:mb-6 lg:ml-10 lg:w-[46%]"
                            onMouseEnter={() => setPaused(true)}
                            onMouseLeave={() => setPaused(false)}
                        >
                            {slides.map((src, idx) => (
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
                            ))}

                            {slides.length > 1 ? (
                                <>
                                    <button
                                        type="button"
                                        onClick={prevSlide}
                                        aria-label="Previous image"
                                        className="absolute top-1/2 left-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                                    >
                                        <ChevronLeft className="size-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={nextSlide}
                                        aria-label="Next image"
                                        className="absolute top-1/2 right-3 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:bg-black/80"
                                    >
                                        <ChevronRight className="size-4" />
                                    </button>
                                    <div className="absolute top-3 right-3 z-10 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                                        {activeSlide + 1} / {slides.length}
                                    </div>
                                    <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1.5 backdrop-blur-md">
                                        {slides.map((_, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() =>
                                                    setActiveSlide(idx)
                                                }
                                                aria-label={`Show image ${idx + 1}`}
                                                className={`h-1.5 rounded-full transition-all ${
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
                    ) : null}

                    <div className="flex flex-wrap items-center gap-3">
                        <span
                            className="inline-flex rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.14em] text-white uppercase"
                            style={{ backgroundColor: school.theme.primary }}
                        >
                            {post.category}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                            <Clock className="size-3.5" />
                            {post.reading_time_minutes} min read
                        </span>
                        {post.views_count > 0 ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                                <Eye className="size-3.5" />
                                {post.views_count} views
                            </span>
                        ) : null}
                    </div>

                    <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        {post.title}
                    </h2>

                    <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-200 pb-4 text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                            <User className="size-4" />
                            {post.author}
                        </span>
                        {post.date ? (
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="size-4" />
                                {post.date}
                            </span>
                        ) : null}
                    </div>

                    {post.excerpt ? (
                        <p className="mt-5 text-base leading-7 font-medium text-slate-600">
                            {post.excerpt}
                        </p>
                    ) : null}

                    <div
                        className="mt-5 text-[15.5px] leading-8 text-slate-700 [&_a]:underline [&_blockquote]:my-5 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:mt-7 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-900 [&_img]:my-5 [&_img]:rounded-2xl [&_ol]:my-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_p]:mt-4 [&_ul]:my-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6"
                        dangerouslySetInnerHTML={{ __html: post.content }}
                    />

                    {/* Tags */}
                    {post.tags.length > 0 ? (
                        <div className="clear-both mt-8 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                                <Tag className="size-3.5" />
                                Tags:
                            </span>
                            {post.tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    ) : null}
                </div>

                {/* Related School Posts */}
                {relatedPosts.length > 0 ? (
                    <div>
                        <div className="mb-5 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-slate-900">
                                {translateWebsiteText(
                                    language,
                                    'More School Stories',
                                    'अन्य स्कूल लेख',
                                )}
                            </h3>
                            <Link
                                href="/blogs"
                                className="inline-flex items-center gap-1 text-xs font-bold no-underline hover:underline"
                                style={{ color: school.theme.primary }}
                            >
                                <span>View all</span>
                                <ArrowRight className="size-3.5" />
                            </Link>
                        </div>

                        <div className="grid gap-6 md:grid-cols-3">
                            {relatedPosts.map((item) => (
                                <Link
                                    key={item.slug}
                                    href={`/blogs/${item.slug}`}
                                    className="group flex flex-col overflow-hidden rounded-[24px] border border-slate-200/80 bg-white no-underline shadow-xs transition hover:shadow-md"
                                >
                                    {item.image ? (
                                        <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                                            <img
                                                src={item.image}
                                                alt={item.title}
                                                className="size-full object-cover transition duration-300 group-hover:scale-105"
                                            />
                                        </div>
                                    ) : null}
                                    <div className="p-5">
                                        <div className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                            {item.category} · {item.date}
                                        </div>
                                        <div className="mt-2 line-clamp-2 text-base font-bold text-slate-900">
                                            {item.title}
                                        </div>
                                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
                                            {item.excerpt}
                                        </p>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                ) : null}
            </div>
        </TenantWebsiteLayout>
    );
}
