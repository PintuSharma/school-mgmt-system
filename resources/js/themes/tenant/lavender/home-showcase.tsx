import { Card } from '@/components/ui/card';
import {
    blogExcerpt,
    blogTitle,
    facilityShortDescription,
    facilityTitle,
    programDescription,
    programTitle,
    schoolAnnouncements,
    schoolContactHours,
    schoolHighlights,
} from '@/components/school/website-localized';
import { useWebsiteLanguage } from '@/components/school/website-language';
import type {
    SchoolPageNavItem,
    SchoolProfile,
    SchoolSections,
} from '@/types/school';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarClock,
    GraduationCap,
    ImageIcon,
    Newspaper,
} from 'lucide-react';
import manifest from './theme.json';

const palette = manifest.palette;

type Props = {
    school: SchoolProfile;
    sections: SchoolSections;
    nav: SchoolPageNavItem[];
};

export default function LavenderHomeShowcase({ school, sections, nav }: Props) {
    const { language } = useWebsiteLanguage();
    const aboutHref =
        nav.find((item) => item.key === 'About Us')?.href ??
        nav[0]?.href ??
        '/';
    const galleryHref =
        nav.find((item) => item.key === 'Gallery')?.href ?? nav[0]?.href ?? '/';
    const blogsHref =
        nav.find((item) => item.key === 'Blogs')?.href ?? nav[0]?.href ?? '/';
    const programs = sections.programs.slice(0, 3);
    const blogPosts = sections.blog_posts.slice(0, 2);
    const galleryEvents = sections.recent_gallery_events.slice(0, 2);
    const contactHours = schoolContactHours(sections, language);
    const timings = Object.entries(contactHours).slice(0, 3);
    const highlights = schoolHighlights(sections, language);
    const announcements = schoolAnnouncements(sections, language);

    return (
        <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
            <div className="grid gap-6 xl:grid-cols-[1.06fr_0.94fr]">
                <Card className="rounded-[2.5rem] border border-white/38 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(246,248,255,0.88))] p-6 shadow-[0_28px_64px_-40px_rgba(24,19,79,0.62)] backdrop-blur-xl sm:p-8">
                    <div className="text-xs font-semibold tracking-[0.24em] text-[#7b76a6] uppercase">
                        {language === 'hi' ? 'सीखने के रास्ते' : 'Learning Paths'}
                    </div>
                    <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#2d2a46]">
                        {language === 'hi'
                            ? 'प्रमुख पाठ्यक्रम और विद्यालय यात्रा को डैशबोर्ड की बजाय एक लैंडिंग पेज की तरह प्रस्तुत किया गया है।'
                            : 'Featured courses and school journeys styled like a landing page, not a dashboard.'}
                    </h2>
                    <p className="mt-4 max-w-2xl text-sm leading-7 text-[#686487]">
                        {language === 'hi'
                            ? 'इन कार्डों से लोकप्रिय कार्यक्रमों, प्रवेश-केंद्रित संदेशों और कैंपस के उस स्वर को सामने लाएं जिसे आप पहली मुलाकात में परिवारों तक पहुंचाना चाहते हैं।'
                            : 'Use these cards to spotlight popular programs, admissions-first messaging, and the campus tone you want families to feel on first visit.'}
                    </p>

                    <div className="mt-7 grid gap-4 md:grid-cols-3">
                        {(programs.length > 0
                            ? programs.map((program) => ({
                                  title: programTitle(program, language),
                                  description: programDescription(
                                      program,
                                      language,
                                  ),
                              }))
                            : highlights.slice(0, 3).map((item) => ({
                                  title: item,
                                  description:
                                      language === 'hi'
                                          ? 'स्कूल संदेश, पाठ्यक्रम परिचय और होमपेज कहानी के लिए तैयार एक परिष्कृत लैंडिंग ब्लॉक।'
                                          : 'A polished landing block ready for school messaging, course overviews, and homepage storytelling.',
                              }))
                        ).map((item, index) => (
                            <div
                                key={`${item.title}-${index}`}
                                className="rounded-[2rem] border border-[#e6e3ff] bg-white/92 p-5 shadow-[0_20px_40px_-30px_rgba(24,19,79,0.42)]"
                            >
                                <div
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold text-white"
                                    style={{
                                        background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                                    }}
                                >
                                    0{index + 1}
                                </div>
                                <h3 className="mt-4 text-xl font-semibold text-[#2d2a46]">
                                    {item.title}
                                </h3>
                                <p className="mt-3 text-sm leading-6 text-[#696584]">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                    <Link
                        href={aboutHref}
                        className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white shadow-[0_20px_38px_-24px_rgba(73,63,174,0.78)]"
                        style={{
                            background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
                        }}
                    >
                        <GraduationCap className="size-4" />
                            {language === 'hi' ? 'विद्यालय देखें' : 'Explore school'}
                    </Link>
                        <Link
                            href={galleryHref}
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-[#8d87ff] bg-white px-6 py-3 text-sm font-semibold text-[#6f67f6]"
                        >
                            <ArrowRight className="size-4" />
                            {language === 'hi' ? 'गैलरी खोलें' : 'Open gallery'}
                    </Link>
                </div>
            </Card>

                <div className="grid gap-6">
                    <Card className="rounded-[2.5rem] border border-white/38 bg-white/88 p-6 shadow-[0_28px_64px_-40px_rgba(24,19,79,0.62)] backdrop-blur-xl sm:p-8">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#f1efff] text-[#6f67f6]">
                                <CalendarClock className="size-5" />
                            </span>
                            <div>
                                    <div className="text-xs font-semibold tracking-[0.24em] text-[#7b76a6] uppercase">
                                    {language === 'hi' ? 'समय' : 'Timing'}
                                </div>
                                <h3 className="mt-1 text-2xl font-semibold text-[#2d2a46]">
                                    {language === 'hi' ? 'विद्यालय की दिनचर्या' : 'School rhythm'}
                                </h3>
                            </div>
                        </div>

                        <div className="mt-6 space-y-3">
                            {(timings.length > 0
                                ? timings
                                : [
                                      [
                                          'School Office',
                                          language === 'hi'
                                              ? 'समय जानने के लिए स्कूल से संपर्क करें'
                                              : 'Contact school for timings',
                                      ],
                                  ]
                            ).map(([label, value], index) => (
                                <div
                                    key={`${label}-${index}`}
                                    className="flex items-center justify-between gap-4 rounded-[1.4rem] border border-[#ebe8ff] bg-white px-4 py-3 text-sm shadow-sm"
                                >
                                    <span className="text-[#7b76a6]">
                                        {label}
                                    </span>
                                    <span className="font-medium text-[#2d2a46]">
                                        {value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </Card>

                    <div className="grid gap-6 md:grid-cols-2">
                        <Card className="rounded-[2.2rem] border border-white/38 bg-white/88 p-6 shadow-[0_24px_56px_-40px_rgba(24,19,79,0.58)] backdrop-blur-xl">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f1efff] text-[#6f67f6]">
                                    <Newspaper className="size-5" />
                                </span>
                                    <div className="text-xs font-semibold tracking-[0.24em] text-[#7b76a6] uppercase">
                                    {language === 'hi' ? 'कहानियां' : 'Stories'}
                                </div>
                            </div>
                            <div className="mt-5 space-y-4">
                                {(blogPosts.length > 0
                                    ? blogPosts.map((post) => ({
                                          title: blogTitle(
                                              post,
                                              language,
                                          ),
                                          excerpt: blogExcerpt(
                                              post,
                                              language,
                                          ),
                                      }))
                                    : [
                                          {
                                              title:
                                                  language === 'hi'
                                                      ? 'स्कूल सूचनाएं'
                                                      : 'School announcements',
                                              excerpt:
                                                  language === 'hi'
                                                      ? 'सूचनाओं, शैक्षणिक उपलब्धियों और अभिभावक-उन्मुख अपडेट के लिए होमपेज स्टोरीज़ का उपयोग करें।'
                                                      : 'Use homepage stories for notices, academic wins, and parent-facing updates.',
                                          },
                                      ]
                                ).map((post, index) => (
                                    <div key={`story-${index}-${post.title}`}>
                                        <div className="text-base font-semibold text-[#2d2a46]">
                                            {post.title}
                                        </div>
                                        <p className="mt-2 text-sm leading-6 text-[#696584]">
                                            {post.excerpt}
                                        </p>
                                    </div>
                                ))}
                            </div>
                            <Link
                                href={blogsHref}
                                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6f67f6]"
                            >
                                {language === 'hi' ? 'अपडेट पढ़ें' : 'Read updates'}
                                <ArrowRight className="size-4" />
                            </Link>
                        </Card>

                        <Card className="rounded-[2.2rem] border border-white/38 bg-white/88 p-6 shadow-[0_24px_56px_-40px_rgba(24,19,79,0.58)] backdrop-blur-xl">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f1efff] text-[#6f67f6]">
                                    <ImageIcon className="size-5" />
                                </span>
                                    <div className="text-xs font-semibold tracking-[0.24em] text-[#7b76a6] uppercase">
                                    {language === 'hi' ? 'कैंपस पल' : 'Campus Moments'}
                                </div>
                            </div>

                            <div className="mt-5 space-y-3">
                                {(galleryEvents.length > 0
                                    ? galleryEvents
                                    : [
                                          {
                                              title:
                                                  language === 'hi'
                                                      ? `${school.short_name} गैलरी`
                                                      : `${school.short_name} gallery`,
                                              images_count: 0,
                                          },
                                      ]
                                ).map((event, index) => (
                                    <div
                                        key={`gallery-${index}-${event.title}`}
                                        className="rounded-[1.35rem] border border-[#ebe8ff] bg-white px-4 py-3"
                                    >
                                    <div className="text-base font-semibold text-[#2d2a46]">
                                            {event.title}
                                        </div>
                                        <div className="mt-2 text-sm text-[#696584]">
                                            {'images_count' in event
                                                ? language === 'hi'
                                                    ? `${event.images_count} गैलरी चित्र शोकेस के लिए तैयार हैं`
                                                    : `${event.images_count} gallery images ready for showcase`
                                                : language === 'hi'
                                                  ? 'गैलरी के पल आपके होमपेज के लिए तैयार हैं'
                                                  : 'Gallery moments ready for your homepage'}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <Link
                                href={galleryHref}
                                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6f67f6]"
                            >
                                {language === 'hi' ? 'कैंपस गैलरी खोलें' : 'Open campus gallery'}
                                <ArrowRight className="size-4" />
                            </Link>
                        </Card>
                    </div>
                </div>
            </div>
        </section>
    );
}
