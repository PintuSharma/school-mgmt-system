import { Card } from '@/components/ui/card';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteBlogs(props: SchoolWebsiteProps) {
    const { school, sections } = props;

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow="Blogs"
            title="School Blog & Updates"
            intro="Use the public school website to publish notices, academic updates, and campus stories under the active tenant domain."
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <Card
                        key={post.title}
                        className="overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm"
                    >
                        <div
                            className="px-6 py-5 text-white"
                            style={{
                                background: `linear-gradient(135deg, ${school.theme.primary}, ${school.theme.secondary})`,
                            }}
                        >
                            <div className="text-xs font-semibold tracking-[0.24em] text-white/75 uppercase">
                                {post.category}
                            </div>
                            <div className="mt-3 text-lg font-semibold">
                                {post.title}
                            </div>
                        </div>
                        <div className="px-6 py-6">
                            <div className="text-sm text-slate-500">
                                {post.date}
                            </div>
                            <div className="mt-1 text-xs tracking-[0.18em] text-slate-400 uppercase">
                                {post.author}
                            </div>
                            <p className="mt-3 text-sm leading-6 text-slate-600">
                                {post.excerpt}
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {post.tags.map((tag) => (
                                    <span
                                        key={`${post.slug}-${tag}`}
                                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </TenantWebsiteLayout>
    );
}
