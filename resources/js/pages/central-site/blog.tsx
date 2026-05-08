import CentralCard from '@/components/central-site/card';
import SiteLayout from '@/components/central-site/site-layout';
import type {
    BlogPreview,
    SharedCentralPageProps,
} from '@/components/central-site/site-types';

export default function BlogPage(props: SharedCentralPageProps) {
    const [featured, ...posts] = props.recentBlogs;

    return (
        <SiteLayout
            currentPath={props.currentPath}
            eyebrow="Platform Blog"
            title="Recent stories, product notes, and rollout updates from the School MS team."
            description="The blog page gives the superadmin frontend a content surface of its own, so launch announcements and platform thinking are visible outside the dashboard."
        >
            {featured && (
                <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                    <CentralCard className="overflow-hidden rounded-[36px] border border-white/70 bg-white/85 p-0 shadow-[0_28px_80px_rgba(15,23,42,0.12)] backdrop-blur">
                        <div className="grid gap-0 lg:grid-cols-[1.05fr_0.95fr]">
                            <div
                                className="min-h-[320px]"
                                style={{
                                    background: featured.image
                                        ? `linear-gradient(180deg, rgba(15,23,42,0.1), rgba(15,23,42,0.45)), url(${featured.image}) center/cover`
                                        : 'linear-gradient(135deg, #1d4ed8 0%, #0f766e 48%, #f97316 100%)',
                                }}
                            />
                            <div className="px-8 py-8 md:px-10 md:py-10">
                                <div className="text-sm font-semibold tracking-[0.22em] text-orange-600 uppercase">
                                    Featured story
                                </div>
                                <div className="mt-4 inline-flex rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold tracking-[0.16em] text-slate-600 uppercase">
                                    {featured.category}
                                </div>
                                <h2 className="mt-5 font-[Sora] text-3xl font-semibold text-slate-950">
                                    {featured.title}
                                </h2>
                                <p className="mt-4 text-base leading-8 text-slate-600">
                                    {featured.excerpt}
                                </p>
                                <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-500">
                                    <span>{featured.date}</span>
                                    <span>{featured.author}</span>
                                </div>
                            </div>
                        </div>
                    </CentralCard>
                </section>
            )}

            <section className="mx-auto max-w-7xl px-5 py-6 md:px-6 md:py-10">
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {posts.map((post, index) => (
                        <BlogCard key={`${post.slug}-${index}`} post={post} />
                    ))}
                </div>
            </section>
        </SiteLayout>
    );
}

function BlogCard({ post }: { post: BlogPreview }) {
    return (
        <CentralCard className="central-soft-card overflow-hidden p-0">
            <div
                className="h-52"
                style={{
                    background: post.image
                        ? `linear-gradient(180deg, rgba(15,23,42,0.16), rgba(15,23,42,0.52)), url(${post.image}) center/cover`
                        : 'linear-gradient(135deg, #eff6ff 0%, #fff7ed 50%, #ecfeff 100%)',
                }}
            />
            <div className="px-6 py-6">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase">
                    <span className="central-chip">{post.category}</span>
                    <span>{post.date}</span>
                </div>
                <h3 className="mt-4 font-[Sora] text-2xl font-semibold text-slate-950">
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
