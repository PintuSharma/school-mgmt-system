import { Head, Link } from '@inertiajs/react';
import {
    Bell,
    GraduationCap,
    Menu,
    Minus,
    Plus,
    Search,
    Sparkles,
    X,
} from 'lucide-react';
import * as React from 'react';
import {
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import {
    useWebsiteLanguage,
} from '@/components/school/website-language';
import {
    schoolBoard,
    schoolContactHours,
    schoolLocation,
    schoolShortName,
} from '@/components/school/website-localized';
import { cn } from '@/lib/utils';
import type {
    TenantThemeLayoutProps,
    TenantThemeNavigationProps,
} from '../types';
import Navigation from './navigation';

function ShalaDarpanThemeBrandMark({
    schoolName,
}: {
    schoolName: string;
}) {
    return (
        <div className="shala-darpan-brand-mark inline-flex items-center justify-center rounded-2xl bg-white/18 px-4 py-3 text-white shadow-lg ring-1 ring-white/20">
            <div className="flex flex-col leading-none">
                <span className="text-[11px] font-bold tracking-[0.3em] uppercase text-[#fbd46d]">
                    Integrated
                </span>
                <span className="text-[1rem] font-black tracking-[0.12em] uppercase">
                    ShalaDarpan
                </span>
                <span className="text-[10px] tracking-[0.22em] text-white/75 uppercase">
                    {schoolName}
                </span>
            </div>
        </div>
    );
}

export default function ShalaDarpanThemeShell(
    props: TenantThemeLayoutProps & {
        Navigation?: React.ComponentType<TenantThemeNavigationProps>;
    },
) {
    const { language, setLanguage } = useWebsiteLanguage();
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [fontScale, setFontScale] = React.useState(0);
    const pageNav = Array.isArray(props.page?.nav) ? props.page.nav : [];
    const tickerItems = React.useMemo(() => {
        const blogPosts = Array.isArray(props.sections?.blog_posts)
            ? props.sections.blog_posts
            : [];
        const announcements = Array.isArray(props.sections?.announcements)
            ? props.sections.announcements
            : [];

        const items = [
            ...announcements.slice(0, 3).map((item) => item.title_en),
            ...blogPosts.slice(0, 4).map((item) => item.title_en),
            'General Instructions for Marks Feeding in 2025-26 ==> Click here',
            'Letter regarding MGGS/SVMS Staff Posting Type Entry',
        ].filter(Boolean);

        return items.length > 0 ? items : [props.school.plan_label || 'Integrated Shala Darpan'];
    }, [props.sections, props.school.plan_label]);

    const officeHours =
        Object.entries(schoolContactHours(props.sections, language)).find(
            ([, value]) => value,
        )?.[1] ||
        translateWebsiteText(
            language,
            'Mon - Sat, 8 AM to 3 PM',
            'सोम - शनि, सुबह 8 से दोपहर 3 बजे',
        );

    const footerPills = [
        schoolBoard(props.school, language),
        props.school.established
            ? translateWebsiteText(
                  language,
                  `Since ${props.school.established}`,
                  `${props.school.established} से`,
              )
            : '',
        props.school.plan_label || '',
    ].filter(Boolean);

    const footerReachItems = [
        {
            label: translateWebsiteText(language, 'Phone', 'फोन'),
            value: props.school.phone || 'N/A',
        },
        {
            label: translateWebsiteText(language, 'Email', 'ईमेल'),
            value: props.school.email || 'N/A',
        },
        {
            label: translateWebsiteText(language, 'Location', 'स्थान'),
            value: schoolLocation(props.school, language),
        },
        {
            label: translateWebsiteText(language, 'Office Hours', 'कार्यालय समय'),
            value: officeHours,
        },
    ];

    const shellFontSize = `${100 + fontScale * 6}%`;

    return (
        <div
            className={cn(
                'shala-darpan-shell min-h-screen overflow-x-hidden text-[#10233c]',
                'bg-[linear-gradient(180deg,#f8fbff_0%,#eef4fb_44%,#f7fbfd_100%)]',
            )}
            style={{ fontSize: shellFontSize }}
        >
            <Head title={`${props.page.name} | ${schoolShortName(props.school, language)}`} />

            <header className="sticky top-0 z-50">
                <div className="shala-darpan-topbar border-b border-white/12 bg-[#2f2e76] text-white shadow-[0_10px_24px_-22px_rgba(7,12,33,0.75)]">
                    <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-3 py-2 sm:px-5">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                className="shala-darpan-toggle inline-flex h-8 w-16 items-center rounded-full bg-[#ff8f5f] p-1 shadow-inner"
                                aria-label="Theme switch"
                            >
                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#2f2e76]">
                                    <Sparkles className="size-3.5" />
                                </span>
                            </button>
                            <div className="shala-darpan-font-controls inline-flex items-center overflow-hidden rounded-full bg-[#f8c51c] p-0.5 text-[#2f2e76] shadow-sm">
                                <button
                                    type="button"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-black"
                                    onClick={() => setFontScale((value) => Math.max(-1, value - 1))}
                                    aria-label="Decrease font size"
                                >
                                    <Minus className="size-4" />
                                </button>
                                <button
                                    type="button"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-black"
                                    onClick={() => setFontScale(0)}
                                    aria-label="Reset font size"
                                >
                                    A
                                </button>
                                <button
                                    type="button"
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-black"
                                    onClick={() => setFontScale((value) => Math.min(1, value + 1))}
                                    aria-label="Increase font size"
                                >
                                    <Plus className="size-4" />
                                </button>
                            </div>
                            <a
                                href="#home-sections"
                                className="hidden text-[12px] font-semibold tracking-[0.08em] text-[#94f0ff] underline-offset-4 hover:underline sm:inline-flex"
                            >
                                Click Here To See
                            </a>
                            <strong className="hidden text-[12px] font-semibold tracking-[0.08em] text-[#fef08a] sm:inline-flex">
                                Online Users:
                            </strong>
                        </div>

                        <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                            <div className="shala-darpan-bell hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#3f4e9e] text-[#f7c93b] shadow-[0_12px_28px_-18px_rgba(0,0,0,0.65)] lg:inline-flex">
                                <Bell className="size-6" />
                            </div>
                            <div
                                className="shala-darpan-ticker flex min-w-0 items-center gap-8 overflow-hidden whitespace-nowrap text-[12px] font-semibold tracking-[0.04em] text-white/96"
                                data-shala-darpan-ticker
                            >
                                {tickerItems.map((item, index) => (
                                    <span key={`${item}-${index}`} className="inline-flex items-center gap-8">
                                        <span className="max-w-[42ch] truncate">
                                            {item}
                                        </span>
                                        <span className="text-white/30">|</span>
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-b border-black/5 bg-white/95 backdrop-blur">
                    <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-3 py-2.5 sm:px-5">
                        <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f7c51e] to-[#ef9956] text-white shadow-md">
                                <GraduationCap className="size-6" />
                            </div>
                            <div className="min-w-0">
                                <div className="text-[11px] font-bold tracking-[0.16em] text-[#024d84] uppercase">
                                    Government of Rajasthan
                                </div>
                                <div className="text-[13px] font-semibold leading-5 text-[#24395b] sm:text-[15px]">
                                    School Education Department
                                </div>
                                <div className="text-[13px] font-semibold leading-5 text-[#24395b] sm:text-[15px]">
                                    Rajasthan Council of School Education
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <ShalaDarpanThemeBrandMark schoolName={schoolShortName(props.school, language)} />
                        </div>
                    </div>
                </div>

                <div className="border-b border-white/10 bg-[linear-gradient(90deg,#3a0261_0%,#2a1f7a_34%,#2b68a1_100%)] text-white shadow-[0_14px_28px_-26px_rgba(6,10,34,0.8)]">
                    <div className="mx-auto flex max-w-[1600px] items-center gap-4 px-3 py-2.5 sm:px-5">
                        <div className="shala-darpan-nav-title hidden min-w-[18rem] items-center gap-3 font-serif text-[1.2rem] font-bold tracking-[0.08em] uppercase text-[#ffd95d] lg:flex">
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#f7c51e] text-[#2f2e76] shadow-sm">
                                <Search className="size-5" />
                            </span>
                            Integrated ShalaDarpan
                        </div>

                        <div className="hidden min-w-0 flex-1 lg:flex lg:justify-center">
                            <Navigation
                                page={props.page}
                                authenticated={props.authenticated}
                                links={props.links}
                                school={props.school}
                                language={language}
                                setLanguage={setLanguage}
                            />
                        </div>

                        <div className="hidden shrink-0 items-center gap-2 lg:flex">
                            <Navigation
                                page={props.page}
                                authenticated={props.authenticated}
                                links={props.links}
                                school={props.school}
                                language={language}
                                setLanguage={setLanguage}
                                mode="actions-only"
                            />
                        </div>

                        <button
                            type="button"
                            className="ml-auto inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-white lg:hidden"
                            onClick={() => setMobileOpen((value) => !value)}
                            aria-label="Toggle navigation"
                        >
                            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                        </button>
                    </div>

                    {mobileOpen && (
                        <div className="border-t border-white/10 bg-[#f8fbff] px-3 py-4 text-[#10233c] lg:hidden">
                            <Navigation
                                page={props.page}
                                authenticated={props.authenticated}
                                links={props.links}
                                school={props.school}
                                language={language}
                                setLanguage={setLanguage}
                                mobile
                            />
                        </div>
                    )}
                </div>
            </header>

            <main className="pb-10">
                {props.heroContent ? (
                    <section className="shala-darpan-hero-wrap">
                        {props.heroContent}
                    </section>
                ) : (
                    <section className="mx-auto max-w-7xl px-3 py-6 sm:px-5 lg:px-8">
                        <div className="rounded-[2rem] border border-[#bfd4e6] bg-white p-8 shadow-sm">
                            <h1 className="text-3xl font-black text-[#10233c]">
                                {props.title}
                            </h1>
                            <p className="mt-3 max-w-3xl text-[#45627d]">
                                {props.intro}
                            </p>
                        </div>
                    </section>
                )}

                <section
                    id="home-sections"
                    className="mx-auto max-w-7xl px-3 pb-10 sm:px-5 lg:px-8"
                >
                    {props.children}
                </section>
            </main>

            <footer className="border-t border-[#d5e4f0] bg-[linear-gradient(135deg,#012a47_0%,#024d84_55%,#0b6ea8_100%)] text-white">
                <div className="mx-auto grid max-w-7xl gap-8 px-3 py-8 sm:px-5 lg:grid-cols-[1.2fr_0.6fr_0.6fr] lg:px-8">
                    <div>
                        <div className="text-lg font-black tracking-[0.08em] uppercase text-[#ffd95d]">
                            Disclaimer
                        </div>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-[#e0edf7]">
                            {translateWebsiteText(
                                language,
                                'The official website "Integrated Shala Darpan, Rajasthan" has been developed to provide information about the School Education Department, Rajasthan. The documents and information displayed in the website are only for reference and monitoring purposes and do not claim to be a legal document.',
                                'यह आधिकारिक वेबसाइट राजस्थान के स्कूल शिक्षा विभाग की जानकारी उपलब्ध कराने के लिए विकसित की गई है। यहां उपलब्ध दस्तावेज़ और सूचनाएं केवल संदर्भ और मॉनिटरिंग के लिए हैं, कानूनी दस्तावेज़ नहीं।',
                            )}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {footerPills.map((pill) => (
                                <span
                                    key={pill}
                                    className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold tracking-[0.12em] uppercase text-[#d8ecff]"
                                >
                                    {pill}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div>
                        <div className="text-lg font-black tracking-[0.08em] uppercase text-[#ffd95d]">
                            Useful Links
                        </div>
                        <ul className="mt-3 space-y-2 text-sm text-[#d7e7f5]">
                            <li>
                                <Link href={pageNav.find((item) => item.key === 'Downloads')?.href ?? '/'} className="hover:text-white">
                                    Download Formats
                                </Link>
                            </li>
                            <li>
                                <Link href={pageNav.find((item) => item.key === 'Contact')?.href ?? props.links.login} className="hover:text-white">
                                    Contact Us
                                </Link>
                            </li>
                            <li>
                                <Link href={pageNav.find((item) => item.key === 'About Us')?.href ?? '/'} className="hover:text-white">
                                    About School
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <div className="text-lg font-black tracking-[0.08em] uppercase text-[#ffd95d]">
                            Contact Us
                        </div>
                        <ul className="mt-3 space-y-3 text-sm text-[#d7e7f5]">
                            {footerReachItems.map((item) => (
                                <li key={item.label} className="rounded-2xl bg-white/10 px-3 py-2">
                                    <div className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#ffd95d]">
                                        {item.label}
                                    </div>
                                    <div className="mt-1 leading-6">{item.value}</div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </footer>
        </div>
    );
}
