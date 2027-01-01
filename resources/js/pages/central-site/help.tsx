import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    Building2,
    ChevronDown,
    ChevronRight,
    CreditCard,
    FileCheck2,
    Globe,
    GraduationCap,
    Headphones,
    LayoutDashboard,
    Palette,
    Search,
    ShieldCheck,
    X,
} from 'lucide-react';
import * as React from 'react';
import { Reveal } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import { cn } from '@/lib/utils';

type HelpArticle = {
    id: string;
    question: string;
    summary: string;
    steps: string[];
    actionLabel?: string;
    actionHref?: string;
};

type HelpCategory = {
    id: string;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    articles: HelpArticle[];
};

const HELP_CATEGORIES: HelpCategory[] = [
    {
        id: 'admins-portals',
        title: 'School Admins & Portals',
        description:
            'First-time sign-in, staff accounts, role permissions, and daily campus dashboard.',
        icon: LayoutDashboard,
        articles: [
            {
                id: 'first-time-login',
                question: 'How do I sign in to my school admin portal?',
                summary:
                    'Use your live school domain with /login appended (for example, https://yourschool.edu.in/login) and the credentials from your welcome email.',
                steps: [
                    'Open your live school domain and navigate to /login.',
                    'Enter the administrator email and temporary password sent upon approval.',
                    'Update your password immediately from your profile security settings.',
                ],
                actionLabel: 'Read Chapter 01 in Admin Manual',
                actionHref: '/admin-manual',
            },
            {
                id: 'staff-roles',
                question:
                    'How do I add teachers, accountants, and office staff?',
                summary:
                    'Create staff accounts from the Staff module and assign role-based permissions so each team member only sees their workspace.',
                steps: [
                    'Sign in to your school dashboard and open Staff → Create.',
                    'Add staff details, designation, and login email.',
                    'Assign roles such as Principal, Class Teacher, or Accountant.',
                ],
                actionLabel: 'Explore Role-Based Modules',
                actionHref: '/modules',
            },
        ],
    },
    {
        id: 'domains-ssl',
        title: 'Website, Domains & SSL',
        description:
            'Connect your .in or .edu.in domain, configure DNS records, and verify HTTPS SSL.',
        icon: Globe,
        articles: [
            {
                id: 'connect-domain',
                question:
                    'How do I connect an existing school domain to SchoolMS?',
                summary:
                    'Check domain availability during your website request, and our onboarding desk guides you through pointing your A/CNAME records.',
                steps: [
                    'Submit your school website request with your preferred domain name.',
                    'Update your domain registrar DNS records using the values provided by our onboarding desk.',
                    'Automatic SSL certificates are provisioned once DNS propagates.',
                ],
                actionLabel: 'Start Website Request',
                actionHref: '/school-website-request',
            },
            {
                id: 'launch-timeline',
                question: 'How long does it take to launch a school website?',
                summary:
                    'Most single-campus school websites go live within 3–5 business days after plan confirmation and domain verification.',
                steps: [
                    'Complete the website request form and plan checkout.',
                    'Our team provisions your isolated tenant database and theme.',
                    'Verify DNS and publish your initial notices and gallery.',
                ],
                actionLabel: 'Contact Onboarding Desk',
                actionHref: '/contact',
            },
        ],
    },
    {
        id: 'themes-content',
        title: 'Themes & Public Site',
        description:
            'Switch academic themes, upload home sliders, and publish notices, blogs, and galleries.',
        icon: Palette,
        articles: [
            {
                id: 'change-theme',
                question: 'Can we change our school website theme later?',
                summary:
                    'Yes. You can preview curated academic themes and switch palettes anytime from Website Theme settings without losing content.',
                steps: [
                    'Preview all curated themes on the central Themes showcase.',
                    'In your school admin portal, open Website Theme.',
                    'Select a palette matching your school crest and save.',
                ],
                actionLabel: 'Browse School Themes',
                actionHref: '/themes',
            },
            {
                id: 'notices-gallery',
                question:
                    'How do we post admission notices, circulars, and event photos?',
                summary:
                    'Use the Blog/Notices and Gallery modules to publish PDF circulars, exam schedules, and event albums in seconds.',
                steps: [
                    'Open Blogs or Gallery in your school dashboard.',
                    'Upload compressed landscape photos or PDF circulars.',
                    'Publish immediately to make them visible on your public site.',
                ],
                actionLabel: 'View Facilities & Showcase',
                actionHref: '/facilities',
            },
        ],
    },
    {
        id: 'admissions-students',
        title: 'Admissions & Students',
        description:
            'Capture online parent enquiries, manage student records, UDISE fields, and ID cards.',
        icon: GraduationCap,
        articles: [
            {
                id: 'online-enquiries',
                question:
                    'Where do online admission enquiries from parents appear?',
                summary:
                    'Every enquiry submitted on your public Admissions page is saved directly in your school portal for follow-up and enrollment.',
                steps: [
                    'Parents submit the admission enquiry form on your public website.',
                    'Office staff review and filter new enquiries inside the admin dashboard.',
                    'Convert approved enquiries into enrolled student profiles.',
                ],
                actionLabel: 'Open Admin User Manual',
                actionHref: '/admin-manual',
            },
            {
                id: 'student-id-cards',
                question: 'How do we generate printable student ID cards?',
                summary:
                    'Once student profiles and photos are uploaded, you can export print-ready ID cards per class and section.',
                steps: [
                    'Ensure student photos and class/section details are updated.',
                    'Open Students → ID Cards and select the target class.',
                    'Download or print the formatted ID card sheets.',
                ],
                actionLabel: 'View Student Modules',
                actionHref: '/modules',
            },
        ],
    },
    {
        id: 'academics-exams',
        title: 'Attendance, Exams & Results',
        description:
            'Daily attendance tracking, class timetables, marks entry, and printable report cards.',
        icon: FileCheck2,
        articles: [
            {
                id: 'marks-report-cards',
                question: 'How do teachers enter exam marks and publish results?',
                summary:
                    'Teachers enter subject-wise marks directly in the Exams module, and admins generate formatted report cards.',
                steps: [
                    'Create an exam term and assign subjects per class.',
                    'Teachers enter marks for their assigned classes.',
                    'Review grade summaries and print or publish student report cards.',
                ],
                actionLabel: 'Explore Academic Modules',
                actionHref: '/modules',
            },
            {
                id: 'timetables',
                question: 'How are class timetables managed and updated?',
                summary:
                    'Build and update class-wise and teacher-wise timetables with effective dates from the Timetable module.',
                steps: [
                    'Open Timetables in the school admin portal.',
                    'Assign subjects, periods, and teachers for each class.',
                    'Save and print bilingual or standard timetable sheets.',
                ],
                actionLabel: 'Open Admin User Manual',
                actionHref: '/admin-manual',
            },
        ],
    },
    {
        id: 'fees-billing',
        title: 'Fees, Plans & Billing',
        description:
            'Fee collection, receipts, platform subscription plans, and Razorpay checkout.',
        icon: CreditCard,
        articles: [
            {
                id: 'compare-plans',
                question: 'Which platform plan is right for our school?',
                summary:
                    'Compare Starter, Growth, and Multi-Campus plans based on student capacity, modules, and custom domain requirements.',
                steps: [
                    'Review included modules and support tiers on the Pricing page.',
                    'Select a plan that fits your current enrollment and campus count.',
                    'Upgrade seamlessly as your school grows.',
                ],
                actionLabel: 'Compare Plans & Pricing',
                actionHref: '/pricing',
            },
            {
                id: 'fee-receipts',
                question: 'How does student fee collection and receipt printing work?',
                summary:
                    'Configure class-wise fee heads, record payments, and generate instant printable fee receipts for parents.',
                steps: [
                    'Set up fee categories and academic session schedules.',
                    'Record cash, UPI, or bank fee payments against a student.',
                    'Print or share the numbered fee receipt immediately.',
                ],
                actionLabel: 'View Fee Module Details',
                actionHref: '/modules',
            },
        ],
    },
    {
        id: 'multi-campus',
        title: 'Multi-Campus & Trusts',
        description:
            'Manage multiple school branches, domain mappings, and central approvals.',
        icon: Building2,
        articles: [
            {
                id: 'multiple-branches',
                question:
                    'Can one education trust manage multiple school branches?',
                summary:
                    'Yes. Each branch receives its own domain, theme, and isolated database while trust leadership oversees rollouts centrally.',
                steps: [
                    'Request a multi-campus setup or contact our onboarding desk.',
                    'Map each school branch to its dedicated domain name.',
                    'Monitor branch statuses and subscriptions from the central console.',
                ],
                actionLabel: 'Talk to Onboarding Desk',
                actionHref: '/contact',
            },
        ],
    },
    {
        id: 'security-isolation',
        title: 'Security & Data Isolation',
        description:
            'Isolated tenant databases, password recovery, and access controls.',
        icon: ShieldCheck,
        articles: [
            {
                id: 'data-isolation',
                question: 'How is our school data kept separate from other schools?',
                summary:
                    'Every school operates on an isolated tenant database boundary so student, staff, attendance, and fee records never mix.',
                steps: [
                    'A dedicated database is provisioned automatically for each school.',
                    'Requests are routed strictly by verified school domain.',
                    'Role-based permissions restrict access inside your campus portal.',
                ],
                actionLabel: 'Learn About Platform Security',
                actionHref: '/about',
            },
            {
                id: 'admin-portal-access',
                question: 'Where do central platform administrators sign in?',
                summary:
                    'Central superadmins can access the platform management console via the Admin Login page.',
                steps: [
                    'Navigate to the Central Admin Login page.',
                    'Sign in with your superadmin credentials.',
                ],
                actionLabel: 'Go to Central Admin Login',
                actionHref: '/admin/login',
            },
        ],
    },
];

export default function HelpPage(props: SharedCentralPageProps) {
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedCategoryId, setSelectedCategoryId] = React.useState<
        string | null
    >(null);
    const [openArticleId, setOpenArticleId] = React.useState<string | null>(
        'first-time-login',
    );

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredCategories = React.useMemo(() => {
        return HELP_CATEGORIES.map((category) => {
            if (!normalizedQuery) {
                return category;
            }

            const categoryMatches =
                category.title.toLowerCase().includes(normalizedQuery) ||
                category.description.toLowerCase().includes(normalizedQuery);

            const matchingArticles = category.articles.filter(
                (article) =>
                    article.question.toLowerCase().includes(normalizedQuery) ||
                    article.summary.toLowerCase().includes(normalizedQuery) ||
                    article.steps.some((step) =>
                        step.toLowerCase().includes(normalizedQuery),
                    ),
            );

            if (categoryMatches && matchingArticles.length === 0) {
                return category;
            }

            if (matchingArticles.length > 0) {
                return {
                    ...category,
                    articles: matchingArticles,
                };
            }

            return null;
        }).filter((item): item is HelpCategory => item !== null);
    }, [normalizedQuery]);

    const visibleCategories = React.useMemo(() => {
        if (!selectedCategoryId) {
            return filteredCategories;
        }

        return filteredCategories.filter(
            (category) => category.id === selectedCategoryId,
        );
    }, [filteredCategories, selectedCategoryId]);

    const handleSelectCategory = (categoryId: string) => {
        setSelectedCategoryId((prev) =>
            prev === categoryId ? null : categoryId,
        );
        const category = HELP_CATEGORIES.find((c) => c.id === categoryId);

        if (category && category.articles.length > 0) {
            setOpenArticleId(category.articles[0].id);
        }

        const target = document.getElementById('help-articles-section');

        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <PremiumShell
            currentPath={props.currentPath}
            title="Help & Support Center — SchoolMS Platform"
            description="Welcome to SchoolMS Support. Explore help resources for school admins, custom domains, admissions, fees, and campus portals."
        >
            {/* Uber Help-style Clean Hero + Search */}
            <section className="border-b border-[#e4e4e7] bg-[#f6f6f6] pt-12 pb-14 md:pt-16 md:pb-20">
                <div className="ub-container">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="ub-fade-enter inline-flex items-center gap-2 rounded-full bg-black px-3.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
                            Help Center
                        </div>
                        <h1 className="ub-fade-enter ub-fade-delay-1 mt-5 font-[Plus_Jakarta_Sans] text-[2.25rem] leading-[1.08] font-bold tracking-[-0.03em] text-[#09090b] sm:text-[3rem] md:text-[3.5rem]">
                            Welcome to SchoolMS Support
                        </h1>
                        <p className="ub-fade-enter ub-fade-delay-2 mx-auto mt-4 max-w-2xl text-[15.5px] leading-relaxed text-[#52525b] sm:text-[17px]">
                            We&apos;re here to help. Explore support resources
                            for your school website, custom domain, admissions,
                            and campus management portal below.
                        </p>

                        {/* Search Input */}
                        <div className="ub-fade-enter ub-fade-delay-3 mx-auto mt-8 max-w-xl">
                            <label htmlFor="help-search-input" className="sr-only">
                                Search help topics
                            </label>
                            <div className="relative flex items-center">
                                <Search
                                    className="pointer-events-none absolute left-4 size-5 text-[#52525b]"
                                    aria-hidden="true"
                                />
                                <input
                                    id="help-search-input"
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);

                                        if (e.target.value.trim() !== '') {
                                            setSelectedCategoryId(null);
                                        }
                                    }}
                                    placeholder="Search help topics (e.g., domain, login, fees, ID cards)..."
                                    className="h-14 w-full rounded-full border border-[#d4d4d8] bg-white pr-12 pl-12 text-[15px] text-[#09090b] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.12)] transition outline-none placeholder:text-[#71717a] focus:border-black focus:ring-2 focus:ring-black/10"
                                />
                                {searchQuery ? (
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery('')}
                                        aria-label="Clear search"
                                        className="absolute right-3.5 inline-flex size-8 items-center justify-center rounded-full text-[#52525b] transition hover:bg-[#f4f4f5] hover:text-black"
                                    >
                                        <X className="size-4" />
                                    </button>
                                ) : null}
                            </div>
                        </div>

                        {/* Quick Filter Pills */}
                        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => setSelectedCategoryId(null)}
                                className={cn(
                                    'rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition',
                                    selectedCategoryId === null
                                        ? 'bg-black text-white'
                                        : 'border border-[#d4d4d8] bg-white text-[#27272a] hover:border-black',
                                )}
                            >
                                All Topics
                            </button>
                            {HELP_CATEGORIES.slice(0, 5).map((cat) => (
                                <button
                                    key={cat.id}
                                    type="button"
                                    onClick={() =>
                                        handleSelectCategory(cat.id)
                                    }
                                    className={cn(
                                        'rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition',
                                        selectedCategoryId === cat.id
                                            ? 'bg-black text-white'
                                            : 'border border-[#d4d4d8] bg-white text-[#27272a] hover:border-black',
                                    )}
                                >
                                    {cat.title}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Uber Help-style Category Grid */}
            <section className="bg-white py-14 md:py-20">
                <div className="ub-container">
                    <Reveal>
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <div className="ub-kicker">
                                    Browse by Topic
                                </div>
                                <h2 className="ub-section-title mt-2.5">
                                    Choose a support category
                                </h2>
                            </div>
                            {selectedCategoryId ? (
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategoryId(null)}
                                    className="inline-flex items-center gap-1.5 self-start text-[13.5px] font-semibold text-black underline underline-offset-4 hover:text-[#6e00b3] sm:self-auto"
                                >
                                    Show all categories
                                </button>
                            ) : null}
                        </div>
                    </Reveal>

                    <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {HELP_CATEGORIES.map((category, index) => {
                            const Icon = category.icon;
                            const isSelected =
                                selectedCategoryId === category.id;

                            return (
                                <Reveal
                                    key={category.id}
                                    delayMs={index * 45}
                                    className="h-full"
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleSelectCategory(category.id)
                                        }
                                        aria-pressed={isSelected}
                                        className={cn(
                                            'group flex h-full w-full flex-col rounded-2xl border p-6 text-left transition duration-200',
                                            isSelected
                                                ? 'border-black bg-black text-white shadow-[0_18px_36px_-18px_rgba(0,0,0,0.45)]'
                                                : 'border-[#e4e4e7] bg-[#f8f8f9] text-[#09090b] hover:-translate-y-0.5 hover:border-black hover:bg-white hover:shadow-[0_14px_30px_-18px_rgba(0,0,0,0.2)]',
                                        )}
                                    >
                                        <div className="flex items-center justify-between gap-3">
                                            <span
                                                className={cn(
                                                    'inline-flex size-11 items-center justify-center rounded-xl transition',
                                                    isSelected
                                                        ? 'bg-white/15 text-white'
                                                        : 'bg-white text-black shadow-xs ring-1 ring-black/5 group-hover:bg-black group-hover:text-white',
                                                )}
                                            >
                                                <Icon className="size-5" />
                                            </span>
                                            <ChevronRight
                                                className={cn(
                                                    'size-4 transition-transform duration-200 group-hover:translate-x-0.5',
                                                    isSelected
                                                        ? 'text-white/80'
                                                        : 'text-[#71717a]',
                                                )}
                                                aria-hidden="true"
                                            />
                                        </div>

                                        <h3
                                            className={cn(
                                                'mt-5 font-[Plus_Jakarta_Sans] text-[17px] font-bold tracking-[-0.015em]',
                                                isSelected
                                                    ? 'text-white'
                                                    : 'text-[#09090b]',
                                            )}
                                        >
                                            {category.title}
                                        </h3>
                                        <p
                                            className={cn(
                                                'mt-2 text-[13.5px] leading-relaxed',
                                                isSelected
                                                    ? 'text-white/75'
                                                    : 'text-[#52525b]',
                                            )}
                                        >
                                            {category.description}
                                        </p>

                                        <div
                                            className={cn(
                                                'mt-auto pt-4 text-[12px] font-semibold',
                                                isSelected
                                                    ? 'text-[#d7a6ff]'
                                                    : 'text-[#52525b]',
                                            )}
                                        >
                                            {category.articles.length}{' '}
                                            {category.articles.length === 1
                                                ? 'guide'
                                                : 'guides'}
                                        </div>
                                    </button>
                                </Reveal>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Interactive Help Articles & Step-by-Step Answers */}
            <section
                id="help-articles-section"
                className="border-t border-[#e4e4e7] bg-[#f6f6f6] py-14 md:py-20"
            >
                <div className="ub-container">
                    <div className="max-w-2xl">
                        <div className="ub-kicker">Guides &amp; Answers</div>
                        <h2 className="ub-section-title mt-2.5">
                            {selectedCategoryId
                                ? HELP_CATEGORIES.find(
                                      (c) => c.id === selectedCategoryId,
                                  )?.title
                                : normalizedQuery
                                  ? `Search results for "${searchQuery.trim()}"`
                                  : 'Frequently asked questions'}
                        </h2>
                    </div>

                    {visibleCategories.length === 0 ? (
                        <div className="mt-8 rounded-2xl border border-[#e4e4e7] bg-white p-8 text-center">
                            <p className="text-[15.5px] font-semibold text-[#09090b]">
                                No matching help articles found.
                            </p>
                            <p className="mt-1.5 text-[14px] text-[#52525b]">
                                Try a different keyword or reach out to our
                                onboarding desk directly.
                            </p>
                            <div className="mt-5 flex flex-wrap justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setSelectedCategoryId(null);
                                    }}
                                    className="ub-btn ub-btn-black !rounded-full"
                                >
                                    Reset filters
                                </button>
                                <Link
                                    href="/contact"
                                    className="ub-btn ub-btn-outline !rounded-full"
                                >
                                    Contact Support
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-8 space-y-8">
                            {visibleCategories.map((category) => {
                                const Icon = category.icon;

                                return (
                                    <div
                                        key={category.id}
                                        className="rounded-2xl border border-[#e4e4e7] bg-white p-5 sm:p-7"
                                    >
                                        <div className="flex items-center gap-3 border-b border-[#f0f0f2] pb-4">
                                            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-black text-white">
                                                <Icon className="size-4" />
                                            </span>
                                            <div>
                                                <h3 className="font-[Plus_Jakarta_Sans] text-[18px] font-bold text-[#09090b]">
                                                    {category.title}
                                                </h3>
                                                <p className="text-[13px] text-[#52525b]">
                                                    {category.description}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="divide-y divide-[#f0f0f2]">
                                            {category.articles.map(
                                                (article) => {
                                                    const isOpen =
                                                        openArticleId ===
                                                            article.id ||
                                                        normalizedQuery !== '';

                                                    return (
                                                        <div
                                                            key={article.id}
                                                            className="py-4 first:pt-5 last:pb-1"
                                                        >
                                                            <button
                                                                type="button"
                                                                aria-expanded={
                                                                    isOpen
                                                                }
                                                                onClick={() =>
                                                                    setOpenArticleId(
                                                                        isOpen
                                                                            ? null
                                                                            : article.id,
                                                                    )
                                                                }
                                                                className="flex w-full items-center justify-between gap-4 text-left"
                                                            >
                                                                <span className="font-[Plus_Jakarta_Sans] text-[15.5px] font-semibold text-[#09090b] sm:text-[16px]">
                                                                    {
                                                                        article.question
                                                                    }
                                                                </span>
                                                                <ChevronDown
                                                                    className={cn(
                                                                        'size-4 shrink-0 text-[#52525b] transition-transform duration-200',
                                                                        isOpen &&
                                                                            'rotate-180 text-black',
                                                                    )}
                                                                    aria-hidden="true"
                                                                />
                                                            </button>

                                                            {isOpen ? (
                                                                <div className="mt-3 space-y-3 pr-4">
                                                                    <p className="text-[14.5px] leading-relaxed text-[#3f3f46]">
                                                                        {
                                                                            article.summary
                                                                        }
                                                                    </p>
                                                                    <ol className="list-decimal space-y-1.5 pl-5 text-[13.5px] leading-relaxed text-[#52525b]">
                                                                        {article.steps.map(
                                                                            (
                                                                                step,
                                                                            ) => (
                                                                                <li
                                                                                    key={
                                                                                        step
                                                                                    }
                                                                                >
                                                                                    {
                                                                                        step
                                                                                    }
                                                                                </li>
                                                                            ),
                                                                        )}
                                                                    </ol>
                                                                    {article.actionHref &&
                                                                    article.actionLabel ? (
                                                                        <div className="pt-1">
                                                                            <Link
                                                                                href={
                                                                                    article.actionHref
                                                                                }
                                                                                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-black underline underline-offset-4 hover:text-[#6e00b3]"
                                                                            >
                                                                                <span>
                                                                                    {
                                                                                        article.actionLabel
                                                                                    }
                                                                                </span>
                                                                                <ArrowRight className="size-3.5" />
                                                                            </Link>
                                                                        </div>
                                                                    ) : null}
                                                                </div>
                                                            ) : null}
                                                        </div>
                                                    );
                                                },
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Still Need Help? Action Strip */}
            <section className="border-t border-[#e4e4e7] bg-white py-14 md:py-18">
                <div className="ub-container">
                    <div className="grid gap-5 md:grid-cols-3">
                        <div className="flex flex-col rounded-2xl border border-[#e4e4e7] bg-[#f8f8f9] p-6">
                            <BookOpen className="size-6 text-black" />
                            <h3 className="mt-4 font-[Plus_Jakarta_Sans] text-[18px] font-bold text-[#09090b]">
                                Admin User Manual
                            </h3>
                            <p className="mt-2 text-[14px] leading-relaxed text-[#52525b]">
                                Step-by-step documentation covering website
                                setup, students, UDISE, staff, exams, and fee
                                receipts.
                            </p>
                            <div className="mt-auto pt-5">
                                <Link
                                    href="/admin-manual"
                                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-black hover:text-[#6e00b3]"
                                >
                                    Open User Manual
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="flex flex-col rounded-2xl border border-[#e4e4e7] bg-[#f8f8f9] p-6">
                            <Headphones className="size-6 text-black" />
                            <h3 className="mt-4 font-[Plus_Jakarta_Sans] text-[18px] font-bold text-[#09090b]">
                                Onboarding &amp; DNS Desk
                            </h3>
                            <p className="mt-2 text-[14px] leading-relaxed text-[#52525b]">
                                Need help pointing your school domain, setting up
                                SSL, or migrating a multi-campus trust?
                            </p>
                            <div className="mt-auto pt-5">
                                <Link
                                    href="/contact"
                                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-black hover:text-[#6e00b3]"
                                >
                                    Contact Support
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </div>

                        <div className="flex flex-col rounded-2xl bg-black p-6 text-white">
                            <Globe className="size-6 text-white" />
                            <h3 className="mt-4 font-[Plus_Jakarta_Sans] text-[18px] font-bold text-white">
                                Launch Your School Site
                            </h3>
                            <p className="mt-2 text-[14px] leading-relaxed text-white/75">
                                Ready to get started? Check your domain
                                availability and request your school portal in
                                minutes.
                            </p>
                            <div className="mt-auto pt-5">
                                <Link
                                    href="/school-website-request"
                                    className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-white hover:text-[#d7a6ff]"
                                >
                                    Request Website
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}
