import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import TenantWebsiteLayout from '@/components/school/tenant-website-layout';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    useWebsiteLanguage,
    WebsiteLanguageProvider,
} from '@/components/school/website-language';
import { Card } from '@/components/ui/card';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolWebsiteProps } from '@/types/school';

export default function TenantWebsiteBlogs(props: SchoolWebsiteProps) {
    const theme = resolveTenantTheme(props.school.theme.key);
    const CustomPage = theme.pages?.Blogs;

    return (
        <WebsiteLanguageProvider>
            {CustomPage ? (
                <CustomPage {...props} />
            ) : (
                <TenantWebsiteBlogsContent {...props} />
            )}
        </WebsiteLanguageProvider>
    );
}

function TenantWebsiteBlogsContent(props: SchoolWebsiteProps) {
    const { school, sections } = props;
    const { language } = useWebsiteLanguage();

    return (
        <TenantWebsiteLayout
            {...props}
            eyebrow={translateWebsiteText(language, 'Blogs', 'ब्लॉग')}
            title={translateWebsiteText(
                language,
                'School Blog & Updates',
                'स्कूल ब्लॉग और अपडेट',
            )}
            intro={translateWebsiteText(
                language,
                'Use the public school website to publish notices, academic updates, and campus stories under the active tenant domain.',
                'सक्रिय टेनेंट डोमेन पर सूचनाएं, शैक्षणिक अपडेट और कैंपस कहानियां प्रकाशित करने लिए सार्वजनिक स्कूल वेबसाइट का उपयोग करें।',
            )}
        >
            <div className="grid gap-6 md:grid-cols-3">
                {sections.blog_posts.map((post) => (
                    <Card
                        key={post.slug || post.title}
                        className="flex flex-col overflow-hidden rounded-[30px] border-black/5 p-0 shadow-sm transition hover:shadow-md"
                    >
                        {post.image ? (
                            <Link
                                href={`/blogs/${post.slug}`}
                                className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100"
                            >
                                <img
                                    src={post.image}
                                    alt={post.title}
                                    className="size-full object-cover transition duration-300 hover:scale-105"
                                />
                                <span
                                    className="absolute top-3.5 left-3.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-sm"
                                    style={{ backgroundColor: school.theme.primary }}
                                >
                                    {post.category}
                                </span>
                            </Link>
                        ) : (
                            <Link
                                href={`/blogs/${post.slug}`}
                                className="block px-6 py-5 text-white no-underline"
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
                            </Link>
                        )}

                        <div className="flex flex-1 flex-col px-6 py-6">
                            {post.image ? (
                                <h3 className="mb-2 text-lg font-semibold text-slate-900">
                                    <Link
                                        href={`/blogs/${post.slug}`}
                                        className="text-slate-900 no-underline hover:underline"
                                    >
                                        {post.title}
                                    </Link>
                                </h3>
                            ) : null}
                            <div className="text-sm text-slate-500">
                                {post.date}
                            </div>
                            <div className="mt-1 text-xs tracking-[0.18em] text-slate-400 uppercase">
                                {post.author}
                            </div>
                            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                                {post.excerpt}
                            </p>
                            {post.tags.length > 0 ? (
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
                            ) : null}
                            <div className="mt-auto pt-5">
                                <Link
                                    href={`/blogs/${post.slug}`}
                                    className="inline-flex items-center gap-1.5 text-xs font-bold no-underline transition hover:gap-2"
                                    style={{ color: school.theme.primary }}
                                >
                                    <span>
                                        {translateWebsiteText(
                                            language,
                                            'Read article',
                                            'लेख पढ़ें',
                                        )}
                                    </span>
                                    <ArrowRight className="size-3.5" />
                                </Link>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>
        </TenantWebsiteLayout>
    );
}
