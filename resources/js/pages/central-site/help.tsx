import { Link, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpen,
    CheckCircle2,
    ChevronDown,
    CreditCard,
    Globe,
    Loader2,
    Send,
    ShieldCheck,
} from 'lucide-react';
import * as React from 'react';
import PremiumShell from '@/components/central-site/premium-shell';
import type { SharedCentralPageProps } from '@/components/central-site/site-types';
import { cn } from '@/lib/utils';

type HelpPageProps = SharedCentralPageProps & {
    contactSubmitted?: boolean;
};

type EssentialFaq = {
    id: string;
    question: string;
    answer: string;
};

const TOPICS = [
    'Website & Domain Setup',
    'Admin Portal & Login',
    'Billing & Plans',
    'Multi-Campus / Trust',
    'Other',
];

const QUICK_LINKS = [
    {
        title: 'Admin User Manual',
        description: 'Step-by-step guide for school setup, students, and fees.',
        href: '/admin-manual',
        icon: BookOpen,
    },
    {
        title: 'Request School Website',
        description: 'Check domain availability and launch in 3–5 business days.',
        href: '/school-website-request',
        icon: Globe,
    },
    {
        title: 'Plans & Pricing',
        description: 'Compare Starter, Growth, and Multi-Campus school plans.',
        href: '/pricing',
        icon: CreditCard,
    },
    {
        title: 'Admin Portal Login',
        description: 'Sign in to the central platform management console.',
        href: '/admin/login',
        icon: ShieldCheck,
    },
];

const ESSENTIAL_FAQS: EssentialFaq[] = [
    {
        id: 'portal-login',
        question: 'How do I sign in to my school admin portal?',
        answer: 'Open your live school domain with /login appended (for example, https://yourschool.edu.in/login) and use the administrator credentials sent in your welcome email.',
    },
    {
        id: 'custom-domain',
        question: 'How do I connect a custom .in or .edu.in domain?',
        answer: 'Submit your domain during the website request. Our onboarding team shares the DNS records to update at your registrar and provisions free SSL automatically.',
    },
    {
        id: 'launch-time',
        question: 'How long does website launch take?',
        answer: 'Most school websites go live within 3–5 business days after plan confirmation and domain verification.',
    },
    {
        id: 'data-isolation',
        question: 'Is our school data kept separate from other schools?',
        answer: 'Yes. Every school runs on its own isolated database so student, staff, attendance, and fee records never mix.',
    },
];

export default function HelpPage({
    currentPath,
    contactSubmitted = false,
}: HelpPageProps) {
    const [openFaqId, setOpenFaqId] = React.useState<string | null>(
        'portal-login',
    );
    const [submittedLocally, setSubmittedLocally] =
        React.useState(contactSubmitted);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        school_name: '',
        email: '',
        phone: '',
        topic: TOPICS[0],
        message: '',
    });

    React.useEffect(() => {
        if (contactSubmitted) {
            setSubmittedLocally(true);
        }
    }, [contactSubmitted]);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        post('/help/contact', {
            preserveScroll: true,
            onSuccess: () => {
                setSubmittedLocally(true);
                reset('name', 'school_name', 'email', 'phone', 'message');
            },
        });
    };

    return (
        <PremiumShell
            currentPath={currentPath}
            title="Help & Contact Support — Vidhyale (vidhyale.in)"
            description="Contact Vidhyale support or jump straight to the Admin User Manual, website launch, pricing, and essential FAQs."
        >
            {/* Clean Compact Header */}
            <section className="border-b border-[#e4e4e7] bg-[#f6f6f6] pt-10 pb-10 md:pt-14 md:pb-12">
                <div className="ub-container">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center rounded-full bg-black px-3 py-1 text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
                            Vidhyale Support
                        </div>
                        <h1 className="mt-4 font-[Plus_Jakarta_Sans] text-[2rem] leading-[1.1] font-bold tracking-[-0.03em] text-[#09090b] sm:text-[2.75rem]">
                            How can we help?
                        </h1>
                        <p className="mt-3 text-[15px] leading-relaxed text-[#52525b] sm:text-[16px]">
                            Send us a message below or jump directly to the
                            essential resources for your school.
                        </p>
                    </div>
                </div>
            </section>

            {/* Focused Two-Column Body: Contact Form + Important Things Only */}
            <section className="bg-white py-12 md:py-16">
                <div className="ub-container">
                    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
                        {/* Left: Contact Support Form */}
                        <div className="rounded-2xl border border-[#e4e4e7] bg-[#fafafa] p-6 sm:p-8">
                            <h2 className="font-[Plus_Jakarta_Sans] text-[22px] font-bold tracking-[-0.02em] text-[#09090b]">
                                Contact Support
                            </h2>
                            <p className="mt-1.5 text-[14px] text-[#52525b]">
                                Tell us what you need help with and our
                                onboarding team will reply within 1 business
                                day.
                            </p>

                            {submittedLocally ? (
                                <div
                                    role="status"
                                    className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950"
                                >
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                                    <div className="text-[13.5px] leading-relaxed">
                                        <p className="font-semibold">
                                            Message received
                                        </p>
                                        <p className="mt-0.5 text-emerald-800">
                                            Thank you for reaching out. Our
                                            support desk has logged your request
                                            and will follow up shortly.
                                        </p>
                                    </div>
                                </div>
                            ) : null}

                            <form
                                onSubmit={handleSubmit}
                                className="mt-6 space-y-4"
                            >
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="help-name"
                                            className="block text-[13px] font-semibold text-[#18181b]"
                                        >
                                            Your Name *
                                        </label>
                                        <input
                                            id="help-name"
                                            type="text"
                                            required
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="e.g. Rajesh Sharma"
                                            className="mt-1.5 h-11 w-full rounded-xl border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#09090b] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
                                        />
                                        {errors.name ? (
                                            <p className="mt-1 text-[12px] text-red-600">
                                                {errors.name}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="help-school"
                                            className="block text-[13px] font-semibold text-[#18181b]"
                                        >
                                            School / Trust Name
                                        </label>
                                        <input
                                            id="help-school"
                                            type="text"
                                            value={data.school_name}
                                            onChange={(e) =>
                                                setData(
                                                    'school_name',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="e.g. Sunrise Public School"
                                            className="mt-1.5 h-11 w-full rounded-xl border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#09090b] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
                                        />
                                        {errors.school_name ? (
                                            <p className="mt-1 text-[12px] text-red-600">
                                                {errors.school_name}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="help-email"
                                            className="block text-[13px] font-semibold text-[#18181b]"
                                        >
                                            Email Address *
                                        </label>
                                        <input
                                            id="help-email"
                                            type="email"
                                            required
                                            value={data.email}
                                            onChange={(e) =>
                                                setData('email', e.target.value)
                                            }
                                            placeholder="principal@school.edu.in"
                                            className="mt-1.5 h-11 w-full rounded-xl border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#09090b] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
                                        />
                                        {errors.email ? (
                                            <p className="mt-1 text-[12px] text-red-600">
                                                {errors.email}
                                            </p>
                                        ) : null}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="help-phone"
                                            className="block text-[13px] font-semibold text-[#18181b]"
                                        >
                                            Phone / WhatsApp
                                        </label>
                                        <input
                                            id="help-phone"
                                            type="tel"
                                            value={data.phone}
                                            onChange={(e) =>
                                                setData('phone', e.target.value)
                                            }
                                            placeholder="+91 98XXX XXXXX"
                                            className="mt-1.5 h-11 w-full rounded-xl border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#09090b] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
                                        />
                                        {errors.phone ? (
                                            <p className="mt-1 text-[12px] text-red-600">
                                                {errors.phone}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="help-topic"
                                        className="block text-[13px] font-semibold text-[#18181b]"
                                    >
                                        Topic *
                                    </label>
                                    <select
                                        id="help-topic"
                                        value={data.topic}
                                        onChange={(e) =>
                                            setData('topic', e.target.value)
                                        }
                                        className="mt-1.5 h-11 w-full rounded-xl border border-[#d4d4d8] bg-white px-3.5 text-[14px] text-[#09090b] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
                                    >
                                        {TOPICS.map((topic) => (
                                            <option key={topic} value={topic}>
                                                {topic}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.topic ? (
                                        <p className="mt-1 text-[12px] text-red-600">
                                            {errors.topic}
                                        </p>
                                    ) : null}
                                </div>

                                <div>
                                    <label
                                        htmlFor="help-message"
                                        className="block text-[13px] font-semibold text-[#18181b]"
                                    >
                                        Message *
                                    </label>
                                    <textarea
                                        id="help-message"
                                        required
                                        rows={4}
                                        value={data.message}
                                        onChange={(e) =>
                                            setData('message', e.target.value)
                                        }
                                        placeholder="Describe your question, domain name, or issue..."
                                        className="mt-1.5 w-full rounded-xl border border-[#d4d4d8] bg-white p-3.5 text-[14px] text-[#09090b] outline-none transition focus:border-black focus:ring-2 focus:ring-black/10"
                                    />
                                    {errors.message ? (
                                        <p className="mt-1 text-[12px] text-red-600">
                                            {errors.message}
                                        </p>
                                    ) : null}
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="ub-btn ub-btn-black w-full !rounded-full sm:w-auto"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="size-4 animate-spin" />
                                            Sending...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="size-4" />
                                            Send Message
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        {/* Right: Important Quick Links + Essential FAQs */}
                        <div className="space-y-8">
                            <div>
                                <h2 className="font-[Plus_Jakarta_Sans] text-[19px] font-bold tracking-[-0.015em] text-[#09090b]">
                                    Important Links
                                </h2>
                                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                    {QUICK_LINKS.map((item) => {
                                        const Icon = item.icon;

                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                className="group flex items-center justify-between gap-4 rounded-xl border border-[#e4e4e7] bg-white p-4 transition hover:border-black hover:shadow-[0_10px_24px_-18px_rgba(0,0,0,0.25)]"
                                            >
                                                <div className="flex items-start gap-3.5">
                                                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#f4f4f5] text-[#09090b] transition group-hover:bg-[#f3e8ff] group-hover:text-[#6e00b3]">
                                                        <Icon className="size-4" />
                                                    </span>
                                                    <div>
                                                        <div className="font-[Plus_Jakarta_Sans] text-[15px] font-bold text-[#09090b]">
                                                            {item.title}
                                                        </div>
                                                        <p className="mt-0.5 text-[13px] leading-snug text-[#52525b]">
                                                            {item.description}
                                                        </p>
                                                    </div>
                                                </div>
                                                <ArrowRight className="size-4 shrink-0 text-[#71717a] transition-transform group-hover:translate-x-0.5 group-hover:text-black" />
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <h2 className="font-[Plus_Jakarta_Sans] text-[19px] font-bold tracking-[-0.015em] text-[#09090b]">
                                    Key Questions
                                </h2>
                                <div className="mt-4 divide-y divide-[#e4e4e7] rounded-xl border border-[#e4e4e7] bg-white px-5">
                                    {ESSENTIAL_FAQS.map((faq) => {
                                        const isOpen = openFaqId === faq.id;

                                        return (
                                            <div key={faq.id} className="py-3.5">
                                                <button
                                                    type="button"
                                                    aria-expanded={isOpen}
                                                    onClick={() =>
                                                        setOpenFaqId(
                                                            isOpen
                                                                ? null
                                                                : faq.id,
                                                        )
                                                    }
                                                    className="flex w-full items-center justify-between gap-3 text-left"
                                                >
                                                    <span className="text-[14.5px] font-semibold text-[#09090b]">
                                                        {faq.question}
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
                                                    <p className="mt-2.5 pr-4 text-[13.5px] leading-relaxed text-[#52525b]">
                                                        {faq.answer}
                                                    </p>
                                                ) : null}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}
