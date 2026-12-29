import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ChevronDown,
    Compass,
    Globe,
    GraduationCap,
    Sparkles,
} from 'lucide-react';
import * as React from 'react';
import {
    translatePortalLabel,
    translateWebsiteNavLabel,
    translateWebsiteText,
} from '@/components/school/tenant-website-copy';
import { cn } from '@/lib/utils';
import type { TenantThemeNavigationProps } from '../types';
import manifest from './theme.json';

const palette = manifest.palette;

const COLOURTREND_NAV_ORDER = [
    'Home',
    'About Us',
    'Academics',
    'Admissions',
    'Facilities',
    'Gallery',
    'Board Results',
    'Previous Papers',
    'Blogs',
    'Contact',
];

export default function ColourtrendThemeNavigation({
    page,
    authenticated,
    links,
    language,
    setLanguage,
    mobile = false,
}: TenantThemeNavigationProps) {
    const [wingsOpen, setWingsOpen] = React.useState(false);
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setWingsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () =>
            document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const orderedNav = [...page.nav].sort((a, b) => {
        const idxA = COLOURTREND_NAV_ORDER.indexOf(a.key);
        const idxB = COLOURTREND_NAV_ORDER.indexOf(b.key);
        const orderA = idxA === -1 ? COLOURTREND_NAV_ORDER.length : idxA;
        const orderB = idxB === -1 ? COLOURTREND_NAV_ORDER.length : idxB;
        return orderA - orderB;
    });

    const admissionsHref =
        orderedNav.find((item) => item.key === 'Admissions')?.href ?? links.login;
    const academicsHref =
        orderedNav.find((item) => item.key === 'Academics')?.href ??
        admissionsHref;
    const facilitiesHref =
        orderedNav.find((item) => item.key === 'Facilities')?.href ??
        academicsHref;
    const galleryHref =
        orderedNav.find((item) => item.key === 'Gallery')?.href ??
        facilitiesHref;

    const wingCards = [
        {
            name: translateWebsiteText(language, 'Australis Wing', 'प्राथमिक विंग'),
            sub: translateWebsiteText(
                language,
                'Foundational & Primary Years',
                'बुनियादी एवं प्राथमिक शिक्षा',
            ),
            color: '#007872',
            href: academicsHref,
        },
        {
            name: translateWebsiteText(language, 'Finesse Wing', 'माध्यमिक विंग'),
            sub: translateWebsiteText(
                language,
                'Middle & Secondary STEM',
                'माध्यमिक एवं विज्ञान वर्ग',
            ),
            color: '#202F6E',
            href: facilitiesHref,
        },
        {
            name: translateWebsiteText(language, 'Aspire Wing', 'वरिष्ठ विंग'),
            sub: translateWebsiteText(
                language,
                'Senior & Co-Curricular Arts',
                'उच्च माध्यमिक एवं सह-पाठ्यक्रम',
            ),
            color: '#0757A3',
            href: galleryHref,
        },
    ];

    if (mobile) {
        return (
            <div className="mt-3 grid gap-1.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl xl:hidden">
                <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Globe className="size-3.5" />
                        Language
                    </span>
                    <div className="inline-flex overflow-hidden rounded-full border border-slate-200 bg-slate-50 p-0.5">
                        {(['en', 'hi'] as const).map((option) => (
                            <button
                                key={option}
                                type="button"
                                className={cn(
                                    'rounded-full px-3 py-1 text-xs font-semibold transition',
                                    language === option
                                        ? 'text-white'
                                        : 'text-slate-600',
                                )}
                                style={
                                    language === option
                                        ? { backgroundColor: palette.primary }
                                        : undefined
                                }
                                onClick={() => setLanguage(option)}
                            >
                                {option === 'en' ? 'Eng' : 'हिंदी'}
                            </button>
                        ))}
                    </div>
                </div>

                {orderedNav.map((item) => {
                    const active = item.key === page.name;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'rounded-xl px-3.5 py-2.5 text-sm font-semibold transition',
                                active
                                    ? 'text-white'
                                    : 'text-slate-700 hover:bg-slate-100',
                            )}
                            style={
                                active
                                    ? { backgroundColor: palette.primary }
                                    : undefined
                            }
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                        </Link>
                    );
                })}

                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                    <Link
                        href={admissionsHref}
                        className="inline-flex items-center justify-center rounded-full border px-3 py-2 text-xs font-bold uppercase"
                        style={{
                            borderColor: palette.secondary,
                            color: palette.primary,
                            backgroundColor: '#FAF6EE',
                        }}
                    >
                        {translateWebsiteText(language, 'Admissions', 'प्रवेश')}
                    </Link>
                    <Link
                        href={authenticated ? links.dashboard : links.login}
                        className="inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-bold text-white uppercase"
                        style={{ backgroundColor: palette.primary }}
                    >
                        {translatePortalLabel(language, authenticated)}
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="hidden h-[52px] items-center justify-between gap-4 xl:flex">
            <nav
                aria-label="Primary"
                className="flex h-full items-center gap-1 lg:gap-2"
            >
                {orderedNav.slice(0, 4).map((item) => {
                    const active = item.key === page.name;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'ct-nav-link relative inline-flex h-full shrink-0 items-center px-2.5 whitespace-nowrap',
                                active && 'is-active',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                            {active && (
                                <span
                                    className="absolute right-2.5 bottom-0 left-2.5 h-[3px] rounded-t-full"
                                    style={{ backgroundColor: palette.secondary }}
                                />
                            )}
                        </Link>
                    );
                })}

                {/* Signature Colourtrend "OUR WINGS / STREAMS" Dropdown */}
                <div ref={dropdownRef} className="relative h-full">
                    <button
                        type="button"
                        onClick={() => setWingsOpen((o) => !o)}
                        className={cn(
                            'ct-nav-link relative inline-flex h-full shrink-0 items-center gap-1 px-2.5 whitespace-nowrap',
                            wingsOpen && 'is-active',
                        )}
                    >
                        {translateWebsiteText(language, 'Campus Wings', 'शैक्षणिक विंग')}
                        <ChevronDown
                            className={cn(
                                'size-3.5 transition-transform duration-200',
                                wingsOpen && 'rotate-180',
                            )}
                        />
                    </button>

                    {wingsOpen && (
                        <div
                            className="absolute top-[52px] left-0 z-50 w-[560px] rounded-b-2xl border-x border-b border-white/10 p-5 shadow-2xl"
                            style={{ backgroundColor: palette.primary }}
                        >
                            <div className="mb-3 flex items-center justify-between">
                                <span className="ct-font-ui text-[11px] font-bold tracking-[0.14em] text-[#C5A46D] uppercase">
                                    {translateWebsiteText(
                                        language,
                                        'Explore Our Learning Wings',
                                        'हमारे शैक्षणिक प्रभाग',
                                    )}
                                </span>
                                <Sparkles className="size-3.5 text-[#C5A46D]" />
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                {wingCards.map((card) => (
                                    <Link
                                        key={card.name}
                                        href={card.href}
                                        onClick={() => setWingsOpen(false)}
                                        className="group flex flex-col justify-between rounded-xl bg-white p-3.5 transition hover:-translate-y-0.5 hover:shadow-lg"
                                    >
                                        <div>
                                            <span
                                                className="inline-flex size-8 items-center justify-center rounded-lg text-white"
                                                style={{ backgroundColor: card.color }}
                                            >
                                                <GraduationCap className="size-4" />
                                            </span>
                                            <div className="mt-2.5 text-sm font-extrabold text-[#00205B]">
                                                {card.name}
                                            </div>
                                            <div className="mt-0.5 text-[11px] leading-4 text-slate-500">
                                                {card.sub}
                                            </div>
                                        </div>
                                        <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#C5A46D]">
                                            {translateWebsiteText(
                                                language,
                                                'View range',
                                                'देखें',
                                            )}
                                            <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {orderedNav.slice(4).map((item) => {
                    const active = item.key === page.name;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'ct-nav-link relative inline-flex h-full shrink-0 items-center px-2.5 whitespace-nowrap',
                                active && 'is-active',
                            )}
                        >
                            {translateWebsiteNavLabel(language, item.key)}
                            {active && (
                                <span
                                    className="absolute right-2.5 bottom-0 left-2.5 h-[3px] rounded-t-full"
                                    style={{ backgroundColor: palette.secondary }}
                                />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <Link
                href={admissionsHref}
                className="ct-font-ui inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-1.5 text-[11.5px] font-bold tracking-[0.08em] uppercase transition hover:bg-[#C5A46D] hover:text-[#071D36]"
                style={{
                    borderColor: palette.secondary,
                    color: palette.secondary,
                }}
            >
                <Compass className="size-3.5" />
                {translateWebsiteText(language, 'Book a Visit', 'कैंपस विज़िट')}
            </Link>
        </div>
    );
}
