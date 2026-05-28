import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CalendarDays,
    Cpu,
    Leaf,
    Megaphone,
    MonitorSmartphone,
    NotebookPen,
    ShieldCheck,
    Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    blogCategory,
    blogExcerpt,
    blogTitle,
    facilityCategory,
    facilityShortDescription,
    facilityTitle,
    programDescription,
    programTitle,
    schoolAnnouncements,
    schoolHighlights,
} from '@/components/school/website-localized';
import { useWebsiteLanguage } from '@/components/school/website-language';
import type {
    SchoolBlogPost,
    SchoolFacility,
    SchoolProgram,
} from '@/types/school';
import type { TenantThemeHomeSectionsProps } from '../types';

const themeClassName = 'theme-prism';
const sectionClassName = `${themeClassName}__section`;
const headingClassName = `${themeClassName}__heading`;
const paragraphClassName = `${themeClassName}__paragraph`;
const cardClassName = `${themeClassName}__card`;

export default function PrismThemeHomeSections({
    sections,
    page,
    links,
}: TenantThemeHomeSectionsProps) {
    const { language } = useWebsiteLanguage();
    const aboutHref =
        page.nav.find((item) => item.key === 'About Us')?.href ??
        page.nav[0]?.href ??
        '/';
    const admissionsHref =
        page.nav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const galleryHref =
        page.nav.find((item) => item.key === 'Gallery')?.href ?? aboutHref;
    const blogsHref =
        page.nav.find((item) => item.key === 'Blogs')?.href ?? aboutHref;

    const featureCards = buildFeatureCards(
        sections.programs,
        sections.facilities,
        language,
    );
    const overviewCards = buildOverviewCards(sections);
    const communicationCards = buildCommunicationCards(
        schoolAnnouncements(sections, language),
        schoolHighlights(sections, language),
        sections.blog_posts,
        language,
    );
    const blogCards = buildBlogCards(sections.blog_posts, blogsHref, language);
    const actionPills = buildActionPills(
        sections.programs,
        sections.facilities,
        schoolAnnouncements(sections, language),
        language,
    );

    return (
        <div className="relative -mt-6 space-y-8 pb-10 lg:-mt-8 lg:space-y-10">
            <style>{`
                @keyframes prismSectionFade {
                    0% { opacity: 0; transform: translate3d(0, 26px, 0); }
                    100% { opacity: 1; transform: translate3d(0, 0, 0); }
                }
                @keyframes prismDrift {
                    0%, 100% { transform: translate3d(0, 0, 0); }
                    50% { transform: translate3d(0, -12px, 0); }
                }
            `}</style>

            <section
                className={`${sectionClassName} relative overflow-hidden rounded-[2.8rem] border border-white/55 bg-[linear-gradient(135deg,rgba(255,255,255,0.97),rgba(247,244,255,0.94)_48%,rgba(240,249,255,0.88)_100%)] px-6 py-10 shadow-[0_40px_120px_-62px_rgba(62,16,132,0.34)] ring-1 ring-white/35 sm:px-10 sm:py-14`}
                style={{ animation: 'prismSectionFade 0.8s ease-out both' }}
            >
                <div className="absolute top-0 -right-12 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.22),transparent_70%)]" />
                <div
                    className="absolute bottom-0 left-0 h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.16),transparent_72%)]"
                    style={{ animation: 'prismDrift 10s ease-in-out infinite' }}
                />
                <div className="absolute inset-x-10 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.9),transparent)]" />
                <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
                    <div>
                        <div
                            className={`${paragraphClassName} theme-prism-brand text-[11px] tracking-[0.32em] text-violet-500`}
                        >
                            {language === 'hi'
                                ? 'करीब से देखें'
                                : 'Take a closer look'}
                        </div>
                        <h2
                            className={`${headingClassName} theme-prism-title mt-5 max-w-4xl text-4xl leading-[0.92] font-semibold tracking-[-0.06em] text-slate-950 sm:text-5xl lg:text-7xl`}
                        >
                            {language === 'hi'
                                ? 'प्रीमियम दृश्य लय वाला एक स्कूल वेबसाइट।'
                                : 'A school website with premium visual rhythm.'}
                        </h2>
                        <p
                            className={`${paragraphClassName} mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-xl`}
                        >
                            {language === 'hi'
                                ? 'अब हर सेक्शन कहानी का अलग हिस्सा बताता है, बजाय इसके कि वही रंग-खंड बार-बार दोहराया जाए।'
                                : 'Each section now tells a different part of the story, instead of repeating the same color block from top to bottom.'}
                        </p>

                        <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                            {featureCards.map((card, index) => (
                                <div
                                    key={`${card.title}-${index}`}
                                    className={`${cardClassName} group relative overflow-hidden rounded-[1.7rem] border px-4 py-4 transition duration-300 hover:-translate-y-1 ${
                                        index % 2 === 0
                                            ? 'border-white/70 bg-[linear-gradient(145deg,#ffffff_0%,#faf5ff_54%,#f7fbff_100%)] text-slate-950 shadow-[0_26px_70px_-48px_rgba(91,33,182,0.24)]'
                                            : 'border-white/12 bg-[linear-gradient(145deg,#2a0a63_0%,#462096_62%,#6d28d9_100%)] text-white shadow-[0_26px_70px_-46px_rgba(62,16,132,0.48)]'
                                    }`}
                                    style={{
                                        animation: `prismSectionFade ${0.95 + index * 0.08}s ease-out both`,
                                    }}
                                >
                                    <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.7),transparent)] opacity-70" />
                                    <div
                                        className={`inline-flex size-11 items-center justify-center rounded-[1rem] ${
                                            index % 2 === 0
                                                ? 'bg-[linear-gradient(135deg,#f3e8ff_0%,#dbeafe_42%,#fcd34d_100%)] text-slate-950'
                                                : 'bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
                                        }`}
                                    >
                                        <card.icon className="size-5" />
                                    </div>
                                    <div
                                        className={`${paragraphClassName} theme-prism-brand mt-4 text-[10px] tracking-[0.22em] ${
                                            index % 2 === 0
                                                ? 'text-slate-400'
                                                : 'text-white/52'
                                        }`}
                                    >
                                        {language === 'hi'
                                            ? `विशेषता ${String(index + 1).padStart(2, '0')}`
                                            : `Feature ${String(index + 1).padStart(2, '0')}`}
                                    </div>
                                    <h3
                                        className={`${headingClassName} theme-prism-title mt-2 text-lg leading-tight font-semibold sm:text-xl`}
                                    >
                                        {card.title}
                                    </h3>
                                    <p
                                        className={`${paragraphClassName} mt-2 text-xs leading-6 sm:text-sm ${
                                            index % 2 === 0
                                                ? 'text-slate-600'
                                                : 'text-white/72'
                                        }`}
                                    >
                                        {card.body}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                        {overviewCards.map((item) => (
                            <div
                                key={item.label}
                                className={`${cardClassName} flex min-h-[8rem] flex-col justify-center rounded-[1.8rem] border px-5 py-4 shadow-[0_20px_50px_-38px_rgba(15,23,42,0.24)] transition duration-300 hover:-translate-y-1 lg:min-h-[7.5rem] ${item.style}`}
                            >
                                <div
                                    className={`${paragraphClassName} theme-prism-brand text-[10px] tracking-[0.24em] opacity-60`}
                                >
                                    {item.label}
                                </div>
                                <div
                                    className={`${headingClassName} theme-prism-title mt-2 text-2xl font-semibold`}
                                >
                                    {item.value}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section
                className={`${sectionClassName} grid gap-6 lg:grid-cols-[1.05fr_0.95fr]`}
                style={{ animation: 'prismSectionFade 1.08s ease-out both' }}
            >
                <div
                    className={`${cardClassName} rounded-[2.6rem] border border-white/70 bg-[linear-gradient(180deg,#ffffff_0%,#faf5ff_62%,#f3f8ff_100%)] px-6 py-10 shadow-[0_34px_100px_-62px_rgba(91,33,182,0.26)] ring-1 ring-white/35 sm:px-10 sm:py-14 lg:min-h-[37rem]`}
                >
                    <div
                        className={`${paragraphClassName} theme-prism-brand text-[11px] tracking-[0.28em] text-violet-500`}
                    >
                        {language === 'hi' ? 'संचार' : 'Communication'}
                    </div>
                    <h3
                        className={`${headingClassName} theme-prism-title mt-5 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] text-slate-950 sm:text-5xl`}
                    >
                        {language === 'hi'
                            ? 'ऐसे अपडेट जो पहली नज़र में ही महत्वपूर्ण लगें।'
                            : 'Updates that feel important at first glance.'}
                    </h3>
                    <div className="mt-8 space-y-4">
                        {communicationCards.map((item, index) => (
                            <div
                                key={item.title}
                                className={`${cardClassName} rounded-[1.8rem] border px-5 py-5 shadow-[0_18px_50px_-38px_rgba(15,23,42,0.14)] transition duration-300 hover:-translate-y-1 lg:min-h-[11.75rem] ${
                                    index === 0
                                        ? 'border-amber-200 bg-[linear-gradient(135deg,#fff7ed_0%,#ffffff_100%)]'
                                        : 'border-violet-100 bg-[linear-gradient(135deg,#f7f2ff_0%,#eef5ff_100%)]'
                                }`}
                            >
                                <div
                                    className={`inline-flex size-11 items-center justify-center rounded-[1.2rem] text-white ${
                                        index === 0
                                            ? 'bg-[linear-gradient(135deg,#f59e0b,#fb7185)]'
                                            : 'bg-[linear-gradient(135deg,#3d0f86,#8b5cf6)]'
                                    }`}
                                >
                                    <item.icon className="size-5" />
                                </div>
                                <div
                                    className={`${headingClassName} theme-prism-title mt-4 text-2xl font-semibold text-slate-950`}
                                >
                                    {item.title}
                                </div>
                                <p
                                    className={`${paragraphClassName} mt-3 text-sm leading-7 text-slate-600`}
                                >
                                    {item.body}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    className={`${cardClassName} relative overflow-hidden rounded-[2.6rem] border border-white/12 bg-[linear-gradient(180deg,#1c0a39_0%,#32106a_58%,#4c1d95_100%)] px-6 py-10 text-white shadow-[0_38px_110px_-58px_rgba(39,8,90,0.9)] sm:px-10 sm:py-14 lg:min-h-[37rem]`}
                >
                    <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.18),transparent_72%)]" />
                    <div
                        className="absolute bottom-[-1rem] left-[-2rem] h-36 w-36 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.16),transparent_72%)]"
                        style={{
                            animation: 'prismDrift 11s ease-in-out infinite',
                        }}
                    />
                    <div className="absolute inset-x-12 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.6),transparent)]" />
                    <div
                        className={`${paragraphClassName} theme-prism-brand relative text-[11px] tracking-[0.28em] text-white/42`}
                    >
                        {language === 'hi' ? 'कार्रवाई' : 'Action'}
                    </div>
                    <h3
                        className={`${headingClassName} theme-prism-title relative mt-5 text-4xl leading-[0.96] font-semibold tracking-[-0.06em] sm:text-5xl`}
                    >
                        {language === 'hi'
                            ? 'प्रवेश के लिए तैयार,'
                            : 'Ready for admissions,'}
                        <br className="hidden sm:block" /> gallery, and school
                        {language === 'hi' ? 'अपडेट के लिए भी।' : 'updates.'}
                    </h3>
                    <p
                        className={`${paragraphClassName} relative mt-5 max-w-xl text-base leading-8 text-white/66`}
                    >
                        {language === 'hi'
                            ? 'होमपेज परिवारों को स्वाभाविक रूप से आगे बढ़ाए। यह लेआउट हर अगले कदम को अधिक स्पष्ट बनाता है।'
                            : 'A homepage should guide families naturally. This layout gives each next action more presence.'}
                    </p>

                    <div className="relative mt-8 flex flex-col gap-3">
                        <Button
                            asChild
                            className="h-12 justify-between rounded-full border-0 px-6 text-sm font-semibold text-[#2b1344] shadow-[0_20px_54px_-28px_rgba(245,158,11,0.52)] transition duration-300 hover:scale-[1.02]"
                            style={{
                                background:
                                    'linear-gradient(135deg, #ffffff 0%, #ede9fe 40%, #d8b4fe 76%, #f59e0b 138%)',
                            }}
                        >
                            <Link href={admissionsHref}>
                                {language === 'hi'
                                    ? 'प्रवेश शुरू करें'
                                    : 'Start admissions'}
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="h-12 justify-between rounded-full border-white/16 bg-white/8 px-6 text-sm font-semibold text-white transition duration-300 hover:scale-[1.02] hover:bg-white/12"
                        >
                            <Link href={galleryHref}>
                                {language === 'hi' ? 'गैलरी देखें' : 'View gallery'}
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="outline"
                            className="h-12 justify-between rounded-full border-white/16 bg-white/8 px-6 text-sm font-semibold text-white transition duration-300 hover:scale-[1.02] hover:bg-white/12"
                        >
                            <Link href={blogsHref}>
                                {language === 'hi' ? 'अपडेट पढ़ें' : 'Read updates'}
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    </div>

                    <div className="relative mt-10 flex flex-wrap items-center gap-2 text-sm text-white/56">
                        <Sparkles className="size-4 text-amber-300" />
                        {language === 'hi'
                            ? 'स्कूल वेबसाइटों के लिए अनुकूलित प्रोडक्ट-स्टाइल पेसिंग।'
                            : 'Product-style pacing, adapted for school websites.'}
                    </div>

                    <div className="relative mt-5 flex flex-wrap gap-2.5">
                        {actionPills.map((item) => (
                            <span
                                key={item}
                                className="rounded-full border border-white/12 bg-white/8 px-3 py-1.5 text-[11px] text-white/72 backdrop-blur"
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </div>
            </section>

            <section
                className="relative overflow-hidden rounded-[2.8rem] border border-white/55 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.98),rgba(245,242,255,0.96)_42%,rgba(241,247,255,0.92)_100%)] px-6 py-10 shadow-[0_40px_120px_-62px_rgba(62,16,132,0.3)] ring-1 ring-white/35 sm:px-10 sm:py-12"
                style={{ animation: 'prismSectionFade 1.18s ease-out both' }}
            >
                <div className="absolute top-6 left-[-3rem] h-32 w-32 rounded-full bg-[radial-gradient(circle,rgba(125,211,252,0.2),transparent_72%)]" />
                <div className="absolute top-12 right-10 h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(139,92,246,0.18),transparent_70%)]" />
                <div
                    className="absolute right-0 bottom-0 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.16),transparent_72%)]"
                    style={{ animation: 'prismDrift 12s ease-in-out infinite' }}
                />
                <div className="absolute top-18 right-20 hidden h-14 w-14 grid-cols-3 gap-1.5 lg:grid">
                    {Array.from({ length: 9 }).map((_, dot) => (
                        <span
                            key={dot}
                            className="h-2.5 w-2.5 rounded-full bg-violet-400/75"
                        />
                    ))}
                </div>
                <div className="absolute bottom-8 left-6 hidden h-14 w-24 grid-cols-6 gap-1.5 lg:grid">
                    {Array.from({ length: 18 }).map((_, dot) => (
                        <span
                            key={dot}
                            className="h-1.5 w-1.5 rounded-full bg-sky-200/95"
                        />
                    ))}
                </div>
                <div className="relative text-center">
                    <div className="theme-prism-brand text-[11px] tracking-[0.32em] text-violet-500">
                        {language === 'hi' ? '• प्रमुख ब्लॉग •' : '• Featured blogs •'}
                    </div>
                    <h3 className="theme-prism-title mt-4 text-4xl leading-[0.92] font-semibold tracking-[-0.07em] text-slate-950 sm:text-5xl lg:text-[3.8rem]">
                        {language === 'hi' ? 'ताज़ा ब्लॉग' : 'Latest Blogs'}
                        <span className="bg-[linear-gradient(135deg,#4f46e5_0%,#8b5cf6_46%,#60a5fa_100%)] bg-clip-text text-transparent">
                            {' '}
                            {language === 'hi' ? 'और अंतर्दृष्टि' : '& Insights'}
                        </span>
                    </h3>
                    <div className="mx-auto mt-4 h-2 w-32 rounded-full bg-[radial-gradient(circle_at_center,#8b5cf6_0%,#8b5cf6_36%,transparent_38%)] opacity-70" />
                    <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-600 sm:text-[1.15rem]">
                        {language === 'hi'
                            ? 'सीखने, बढ़ने और आगे रहने में मदद करने वाले नए विचार, विशेषज्ञ राय और विस्तृत मार्गदर्शिकाएँ।'
                            : 'Fresh ideas, expert opinions, and in-depth guides to help you learn, grow and stay ahead.'}
                    </p>
                </div>

                <div className="relative mt-10 grid gap-5 xl:grid-cols-3">
                    {blogCards.map((post, index) => (
                        <article
                            key={`${post.title}-${index}`}
                            className={`group relative overflow-hidden rounded-[2rem] border shadow-[0_24px_70px_-48px_rgba(15,23,42,0.22)] transition duration-300 hover:-translate-y-1 ${
                                index === 0
                                    ? 'border-[#f7e2c5] bg-[linear-gradient(180deg,#fff7ea_0%,#ffffff_100%)]'
                                    : index === 1
                                      ? 'border-[#d6f2ea] bg-[linear-gradient(180deg,#f4fffb_0%,#ffffff_100%)]'
                                      : 'border-[#dfe4ff] bg-[linear-gradient(180deg,#f5f7ff_0%,#ffffff_100%)]'
                            }`}
                            style={{
                                animation: `prismSectionFade ${1.24 + index * 0.08}s ease-out both`,
                            }}
                        >
                            <div className="relative h-48 overflow-hidden sm:h-52">
                                {post.image ? (
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
                                    />
                                ) : (
                                    <div
                                        className={`flex h-full items-center justify-center ${
                                            index === 0
                                                ? 'bg-[radial-gradient(circle_at_30%_30%,#fed7aa_0%,#fdba74_26%,#fb923c_54%,#fff7ed_100%)]'
                                                : index === 1
                                                  ? 'bg-[radial-gradient(circle_at_30%_30%,#bbf7d0_0%,#6ee7b7_24%,#14b8a6_56%,#effff9_100%)]'
                                                : 'bg-[radial-gradient(circle_at_30%_30%,#c7d2fe_0%,#818cf8_26%,#4f46e5_54%,#eef2ff_100%)]'
                                        }`}
                                    >
                                        <div className="absolute inset-x-6 bottom-0 h-10 rounded-t-[100%] bg-white/96" />
                                        <post.icon className="size-16 text-white/92 drop-shadow-[0_18px_28px_rgba(15,23,42,0.18)]" />
                                    </div>
                                )}
                                <div className="absolute inset-x-5 top-5 flex items-center justify-between gap-3">
                                    <span
                                        className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.02em] text-white uppercase shadow-lg ${
                                            index === 0
                                                ? 'bg-[linear-gradient(135deg,#f59e0b,#f97316)]'
                                                : index === 1
                                                  ? 'bg-[linear-gradient(135deg,#059669,#14b8a6)]'
                                                  : 'bg-[linear-gradient(135deg,#4f46e5,#6366f1)]'
                                        }`}
                                    >
                                        <post.icon className="size-3.5" />
                                        {post.category}
                                    </span>
                                </div>
                                <div className="absolute inset-x-0 bottom-[-1px] h-7 overflow-hidden">
                                    <div className="absolute inset-x-[-5%] top-1 h-10 rounded-t-[100%] bg-white" />
                                </div>
                            </div>

                            <div className="relative px-6 pt-4 pb-5 sm:px-7">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <CalendarDays className="size-4" />
                                    {post.date}
                                </div>
                                <h4 className="theme-prism-title mt-3 text-[1.55rem] leading-[1.08] font-semibold text-slate-950 sm:text-[1.7rem]">
                                    {post.title}
                                </h4>
                                <p className="mt-3 text-[15px] leading-6 text-slate-600">
                                    {post.excerpt}
                                </p>
                                <Link
                                    href={post.href}
                                    className={`mt-4 inline-flex items-center gap-3 text-[15px] font-semibold ${
                                        index === 0
                                            ? 'text-orange-500'
                                            : index === 1
                                              ? 'text-emerald-600'
                                              : 'text-indigo-600'
                                    }`}
                                >
                                    {language === 'hi' ? 'और पढ़ें' : 'Read more'}
                                    <span
                                        className={`inline-flex size-9 items-center justify-center rounded-full text-white ${
                                            index === 0
                                                ? 'bg-[linear-gradient(135deg,#f59e0b,#f97316)]'
                                                : index === 1
                                                  ? 'bg-[linear-gradient(135deg,#059669,#14b8a6)]'
                                                  : 'bg-[linear-gradient(135deg,#4f46e5,#6366f1)]'
                                        }`}
                                    >
                                        <ArrowRight className="size-4" />
                                    </span>
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>

                <div className="relative mt-9 flex justify-center">
                    <Button
                        asChild
                        className="h-12 rounded-full border-0 px-7 text-sm font-semibold text-white shadow-[0_24px_70px_-32px_rgba(49,46,129,0.68)] transition duration-300 hover:scale-[1.02]"
                        style={{
                            background:
                                'linear-gradient(135deg, #4f46e5 0%, #7c3aed 42%, #0f172a 100%)',
                        }}
                    >
                        <Link href={blogsHref} className="inline-flex items-center gap-3">
                            {language === 'hi' ? 'सभी ब्लॉग देखें' : 'View all blogs'}
                            <ArrowRight className="size-4" />
                        </Link>
                    </Button>
                </div>
            </section>
        </div>
    );
}

function buildFeatureCards(
    programs: SchoolProgram[],
    facilities: SchoolFacility[],
    language: 'en' | 'hi',
) {
    const dynamicCards = [
        ...programs.slice(0, 2).map((program) => ({
            title: programTitle(program, language),
            body: shorten(
                programDescription(program, language),
                90,
                'Academic pathways presented with stronger clarity.',
            ),
            icon: BookOpen,
        })),
        ...facilities.slice(0, 2).map((facility) => ({
            title: facilityTitle(facility, language),
            body: shorten(
                facilityShortDescription(facility, language) ||
                    facility.description_en ||
                    facility.highlights_en[0],
                90,
                'Campus facilities framed as part of the school story.',
            ),
            icon: MonitorSmartphone,
        })),
    ];

    return dynamicCards.slice(0, 3);
}

function buildOverviewCards(
    sections: TenantThemeHomeSectionsProps['sections'],
) {
    const programCount = sections.programs.length;
    const facilityCount = sections.facilities.length;
    const updateCount =
        sections.announcements.length +
        sections.blog_posts.length +
        sections.recent_gallery_events.length;

    return [
        {
            label: 'Programs',
            value: `${programCount || 0} active`,
            style: 'border-violet-200 bg-violet-100/80 text-violet-950',
        },
        {
            label: 'Facilities',
            value: `${facilityCount || 0} showcased`,
            style: 'border-amber-200 bg-amber-50 text-amber-950',
        },
        {
            label: 'Updates',
            value: `${updateCount || 0} live`,
            style: 'border-slate-200 bg-white text-slate-950',
        },
    ];
}

function buildCommunicationCards(
    announcements: string[],
    highlights: string[],
    posts: SchoolBlogPost[],
    language: 'en' | 'hi',
) {
    const cards = [
        ...announcements.slice(0, 1).map((announcement) => ({
            title: language === 'hi' ? 'हाल की सूचना' : 'Recent announcement',
            body: shorten(
                announcement,
                150,
                language === 'hi'
                    ? 'स्कूल संवाद अभिभावकों और छात्रों तक स्पष्ट रूप से पहुंचता रहता है।'
                    : 'School communication stays visible for parents and students.',
            ),
            icon: Megaphone,
        })),
        ...highlights.slice(0, 1).map((highlight, index) => ({
            title: highlight,
            body: shorten(
                highlights[index + 1] ||
                    (posts[0] ? blogExcerpt(posts[0], language) : ''),
                150,
                language === 'hi'
                    ? 'स्कूल की प्रमुख खूबियां पहली नज़र में पहचानना आसान हो जाता है।'
                    : 'Key school strengths are easier to notice at a glance.',
            ),
            icon: ShieldCheck,
        })),
        ...posts.slice(0, 1).map((post) => ({
            title: blogTitle(post, language),
            body: shorten(
                blogExcerpt(post, language),
                150,
                language === 'hi'
                    ? 'प्रकाशित लेख होमपेज को ताज़ा और जानकारीपूर्ण बनाए रखते हैं।'
                    : 'Published articles keep the homepage fresh and informative.',
            ),
            icon: Sparkles,
        })),
    ];

    return cards.slice(0, 2);
}

function buildActionPills(
    programs: SchoolProgram[],
    facilities: SchoolFacility[],
    announcements: string[],
    language: 'en' | 'hi',
) {
    return [
        programs[0]?.title_en,
        facilities[0]?.title_en,
        announcements[0]
            ? language === 'hi'
                ? 'ताज़ा सूचनाएं'
                : 'Live announcements'
            : null,
    ]
        .filter((item): item is string => Boolean(item))
        .map((item) => shorten(item, 28, item))
        .slice(0, 3);
}

function buildBlogCards(
    posts: SchoolBlogPost[],
    blogsHref: string,
    language: 'en' | 'hi',
) {
    const accentIcons = [NotebookPen, Leaf, Cpu];
    const demoImages = [
        '/demo/prism/blog-marketing-demo.svg',
        '/demo/prism/blog-lifestyle-demo.svg',
        '/demo/prism/blog-technology-demo.svg',
    ];

    const mappedPosts = posts.slice(0, 3).map((post, index) => ({
        title: shorten(
            blogTitle(post, language),
            58,
            language === 'hi' ? 'स्कूल कहानी' : 'School story',
        ),
        category:
            blogCategory(post, language) ||
            (language === 'hi' ? 'स्कूल अपडेट' : 'School Update'),
        excerpt: shorten(
            blogExcerpt(post, language),
            120,
            language === 'hi'
                ? 'विद्यालय समुदाय से ताज़ा अपडेट, मार्गदर्शन और अंतर्दृष्टि।'
                : 'Fresh updates, guidance, and insights from the school community.',
        ),
        date: post.date || (language === 'hi' ? 'ताज़ा अपडेट' : 'Latest update'),
        image: demoImages[index % demoImages.length],
        href: blogsHref,
        icon: accentIcons[index % accentIcons.length],
    }));

    if (mappedPosts.length === 3) {
        return mappedPosts;
    }

    const fallbackPosts = [
        {
            title:
                language === 'hi'
                    ? 'नए परिवारों के लिए प्रवेश सुझाव'
                    : 'Admissions tips for new families',
            category: language === 'hi' ? 'प्रवेश' : 'Admissions',
            excerpt:
                language === 'hi'
                    ? 'माता-पिता के सामान्य सवालों के जवाब देने के लिए ब्लॉग का उपयोग करें, इससे पहले कि उन्हें स्कूल कार्यालय को कॉल भी करना पड़े।'
                    : 'Use the blog to answer common parent questions before they even need to call the school office.',
            date: language === 'hi' ? 'मुख्य कहानी' : 'Featured story',
            image: demoImages[0],
            href: blogsHref,
            icon: NotebookPen,
        },
        {
            title:
                language === 'hi'
                    ? 'छात्र कल्याण और सीखने की आदतें'
                    : 'Student wellbeing and learning habits',
            category: language === 'hi' ? 'जीवनशैली' : 'Lifestyle',
            excerpt:
                language === 'hi'
                    ? 'दिनचर्या, अध्ययन सहायता और अभिभावक-उपयोगी मार्गदर्शन साझा करें, जिससे वेबसाइट सचमुच उपयोगी लगे।'
                    : 'Share routines, study support, and parent-friendly guidance that makes the website feel genuinely useful.',
            date: language === 'hi' ? 'नई अंतर्दृष्टि' : 'Fresh insight',
            image: demoImages[1],
            href: blogsHref,
            icon: Leaf,
        },
        {
            title:
                language === 'hi'
                    ? 'कैंपस से तकनीकी अपडेट'
                    : 'Technology updates from campus',
            category: language === 'hi' ? 'तकनीक' : 'Technology',
            excerpt:
                language === 'hi'
                    ? 'डिजिटल कक्षाओं, आयोजनों और आधुनिक सीखने के उपकरणों को अधिक आकर्षक दृश्य प्रस्तुति के साथ दिखाएं।'
                    : 'Highlight digital classrooms, events, and modern learning tools with a richer visual presentation.',
            date: language === 'hi' ? 'कैंपस अपडेट' : 'Campus update',
            image: demoImages[2],
            href: blogsHref,
            icon: Cpu,
        },
    ];

    return [...mappedPosts, ...fallbackPosts].slice(0, 3);
}

function shorten(value?: string | null, limit = 120, fallback = '') {
    const text = value?.trim();

    if (!text) {
        return fallback;
    }

    if (text.length <= limit) {
        return text;
    }

    return `${text.slice(0, limit).trimEnd()}...`;
}
