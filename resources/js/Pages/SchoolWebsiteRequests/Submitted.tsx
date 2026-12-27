import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Calendar,
    Check,
    CheckCircle2,
    Clock,
    Globe2,
    Home,
    Layers,
    Mail,
    Rocket,
    ShieldCheck,
    User,
} from 'lucide-react';
import React from 'react';
import { Reveal } from '@/components/central-site/motion-primitives';
import PremiumShell from '@/components/central-site/premium-shell';

type Props = {
    request: {
        id: number;
        school_name: string;
        desired_domain: string | null;
        requester_name: string;
        requester_email: string;
        plan_name: string | null;
        status: string;
        payment_status: string;
        created_at: string | null;
    };
    routes: {
        create: string;
        home: string;
    };
};

function formatSubmittedDate(value: string | null): string {
    if (!value) {
        return 'Just now';
    }

    const parsed = new Date(value.replace(' ', 'T'));

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

export default function SchoolWebsiteRequestSubmitted({
    request,
    routes,
}: Props) {
    const isFree = request.payment_status === 'free';
    const formattedStatus = request.status.replace(/-/g, ' ');

    return (
        <PremiumShell
            currentPath="/school-website-request"
            title={`Request Saved — ${request.school_name} — SchoolMS`}
            description="Your school website request has been saved and our team will set up your site shortly."
        >
            <section className="min-h-[calc(100vh-4.5rem)] bg-white pt-8 pb-14 sm:pt-10 sm:pb-16">
                <div className="ub-container space-y-6">
                    {/* Top Action & Trust Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ece9f4] pb-5">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href={routes.create}
                                className="inline-flex items-center gap-1.5 !rounded-full border border-[#e2dced] bg-white px-4 py-2 text-xs font-semibold !text-[#12101a] !no-underline transition hover:border-[#c8bedd] hover:bg-[#faf9fc]"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>New request</span>
                            </Link>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold tracking-wide text-emerald-700">
                                <CheckCircle2 className="size-3.5" />
                                Request #{request.id} Confirmed
                            </span>
                        </div>

                        <div className="hidden flex-wrap items-center gap-2 md:flex">
                            {[
                                'Confirmation email sent',
                                'Isolated tenant DB',
                                'SSL & Domain ready',
                            ].map((chip) => (
                                <span
                                    key={chip}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#ece9f4] bg-[#faf9fc] px-3 py-1 text-[11px] font-medium text-[#4b455b]"
                                >
                                    <ShieldCheck className="size-3.5 text-[#6e00b3]" />
                                    {chip}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Main 2-Column Layout */}
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                        {/* Left Column: Hero Confirmation + Request Summary */}
                        <div className="lg:col-span-7">
                            <Reveal>
                                <div className="rounded-[28px] border border-[#e6e2ee] bg-white p-6 shadow-[0_20px_54px_-32px_rgba(18,16,26,0.10)] sm:p-8">
                                    {/* Header */}
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex items-start gap-4">
                                            <div className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600">
                                                <CheckCircle2 className="size-7" />
                                                <span className="absolute -top-1 -right-1 flex size-3.5">
                                                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                                                    <span className="relative inline-flex size-3.5 rounded-full border-2 border-white bg-emerald-500" />
                                                </span>
                                            </div>
                                            <div>
                                                <div className="ub-kicker">
                                                    Request #{request.id} Saved
                                                </div>
                                                <h1 className="ub-display mt-1.5 !text-[1.75rem] !leading-[1.12] sm:!text-[2.25rem]">
                                                    We&apos;re setting up{' '}
                                                    <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                                        {request.school_name}
                                                    </span>
                                                </h1>
                                            </div>
                                        </div>

                                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 capitalize">
                                            <Clock className="size-3.5" />
                                            {formattedStatus}
                                        </span>
                                    </div>

                                    {/* Email & Setup Notice */}
                                    <div className="mt-6 rounded-2xl border border-emerald-200/90 bg-emerald-50/60 p-4 sm:p-5">
                                        <div className="flex items-start gap-3.5">
                                            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                                                <Mail className="size-4" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-semibold text-[#12101a]">
                                                    Thank you,{' '}
                                                    {request.requester_name}!
                                                    Your request is in our setup
                                                    queue.
                                                </p>
                                                <p className="mt-1 text-[13.5px] leading-relaxed text-[#4b455b]">
                                                    We&apos;ve sent a
                                                    confirmation email to{' '}
                                                    <span className="font-semibold text-[#12101a] underline decoration-emerald-500/60 underline-offset-2">
                                                        {
                                                            request.requester_email
                                                        }
                                                    </span>
                                                    . Please wait some time
                                                    while our onboarding team
                                                    configures your school
                                                    website and portal.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Request Details Grid */}
                                    <div className="mt-7">
                                        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-[#ece9f4] pb-2.5">
                                            <span className="ub-card-title !text-sm !tracking-normal">
                                                Submitted Details
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6d677e]">
                                                <Calendar className="size-3.5 text-[#8a839c]" />
                                                {formatSubmittedDate(
                                                    request.created_at,
                                                )}
                                            </span>
                                        </div>

                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <SummaryTile
                                                icon={Building2}
                                                label="School name"
                                                value={request.school_name}
                                            />
                                            <SummaryTile
                                                icon={Globe2}
                                                label="Website domain"
                                                value={
                                                    request.desired_domain ||
                                                    'To be configured'
                                                }
                                            />
                                            <SummaryTile
                                                icon={Layers}
                                                label="Selected plan"
                                                value={`${request.plan_name || 'Starter Plan'}${isFree ? ' (Free)' : ''}`}
                                            />
                                            <SummaryTile
                                                icon={Clock}
                                                label="Current status"
                                                value={formattedStatus}
                                                capitalize
                                            />
                                            <SummaryTile
                                                icon={User}
                                                label="Requested by"
                                                value={request.requester_name}
                                            />
                                            <SummaryTile
                                                icon={Mail}
                                                label="Notification email"
                                                value={request.requester_email}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </Reveal>
                        </div>

                        {/* Right Column: Onboarding Timeline + Next Actions */}
                        <div className="space-y-5 lg:col-span-5">
                            <Reveal delayMs={80}>
                                <div className="rounded-[28px] border border-[#e6e2ee] bg-white p-6 shadow-[0_20px_54px_-32px_rgba(18,16,26,0.10)] sm:p-7">
                                    <div className="ub-kicker">
                                        <Rocket className="mr-1.5 inline-block size-3.5" />
                                        Onboarding Progress
                                    </div>

                                    <div className="ub-card-title mt-2 !text-xl">
                                        What happens next
                                    </div>
                                    <p className="mt-1 text-[13.5px] leading-relaxed text-[#52525b]">
                                        Your campus portal is provisioned in
                                        three quick stages.
                                    </p>

                                    <div className="relative mt-6 space-y-5">
                                        <div
                                            className="absolute top-3 bottom-3 left-3.5 w-px bg-[#ece9f4]"
                                            aria-hidden="true"
                                        />
                                        <TimelineStep
                                            state="done"
                                            stepNumber="1"
                                            title="Request & Email Confirmed"
                                            description={`Saved as Request #${request.id} and confirmation sent to ${request.requester_email}.`}
                                        />
                                        <TimelineStep
                                            state="active"
                                            stepNumber="2"
                                            title="Domain, SSL & Database Setup"
                                            description="Our team verifies your domain and provisions an isolated tenant database with your selected theme."
                                        />
                                        <TimelineStep
                                            state="upcoming"
                                            stepNumber="3"
                                            title="Portal Live & Admin Credentials"
                                            description="You'll receive an email with your live website link and school admin login details."
                                        />
                                    </div>

                                    <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-[#ece9f4] bg-[#faf9fc] px-4 py-3 text-xs text-[#4b455b]">
                                        <Calendar className="size-4 shrink-0 text-[#6e00b3]" />
                                        <span>
                                            Typical setup window:{' '}
                                            <strong className="font-semibold text-[#12101a]">
                                                within a few hours to 3–5 days
                                            </strong>
                                        </span>
                                    </div>
                                </div>
                            </Reveal>

                            <Reveal delayMs={140}>
                                <div className="rounded-[28px] border border-[#e6e2ee] bg-white p-5 shadow-[0_20px_54px_-32px_rgba(18,16,26,0.10)] sm:p-6">
                                    <div className="flex flex-col gap-3">
                                        <Link
                                            href={routes.home}
                                            className="ub-btn ub-btn-black ub-btn-pill w-full justify-center !py-3 !text-xs !font-bold !text-white !no-underline"
                                        >
                                            <Home className="size-3.5" />
                                            <span>Back to Home</span>
                                            <ArrowRight className="size-3.5" />
                                        </Link>

                                        <Link
                                            href={routes.create}
                                            className="ub-btn ub-btn-white ub-btn-pill w-full justify-center border border-[#e2dced] !py-2.5 !text-xs !font-semibold !text-[#12101a] !no-underline hover:!bg-[#faf9fc]"
                                        >
                                            <ArrowLeft className="size-3.5" />
                                            <span>Submit Another Request</span>
                                        </Link>
                                    </div>

                                    <div className="mt-4 border-t border-[#ece9f4] pt-3.5 text-center text-xs text-[#6d677e]">
                                        Need urgent help with domain or setup?{' '}
                                        <Link
                                            href="/contact"
                                            className="font-semibold !text-[#6e00b3] !no-underline hover:!underline"
                                        >
                                            Contact onboarding desk
                                        </Link>
                                    </div>
                                </div>
                            </Reveal>
                        </div>
                    </div>
                </div>
            </section>
        </PremiumShell>
    );
}

function SummaryTile({
    icon: Icon,
    label,
    value,
    capitalize = false,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
    capitalize?: boolean;
}) {
    return (
        <div className="rounded-2xl border border-[#ece9f4] bg-[#faf9fc] px-4 py-3.5 transition hover:border-[#d6cce9] hover:bg-white">
            <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.14em] text-[#6d677e] uppercase">
                <span className="flex size-5 items-center justify-center rounded-md bg-[#f1eafa] text-[#6e00b3]">
                    <Icon className="size-3" />
                </span>
                <span>{label}</span>
            </div>
            <div
                className={`mt-2 truncate text-[13.5px] font-semibold text-[#12101a] ${
                    capitalize ? 'capitalize' : ''
                }`}
                title={value}
            >
                {value}
            </div>
        </div>
    );
}

function TimelineStep({
    state,
    stepNumber,
    title,
    description,
}: {
    state: 'done' | 'active' | 'upcoming';
    stepNumber: string;
    title: string;
    description: string;
}) {
    return (
        <div className="relative flex items-start gap-3.5">
            <div
                className={
                    state === 'done'
                        ? 'relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-[0_0_0_4px_#ffffff]'
                        : state === 'active'
                          ? 'relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-[#6e00b3] text-xs font-bold text-white shadow-[0_0_0_4px_#ffffff]'
                          : 'relative z-10 mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[#e2dced] bg-[#faf9fc] text-xs font-bold text-[#6d677e] shadow-[0_0_0_4px_#ffffff]'
                }
            >
                {state === 'done' ? <Check className="size-3.5" /> : stepNumber}
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="ub-card-title !text-sm !tracking-normal">
                        {title}
                    </span>
                    {state === 'active' ? (
                        <span className="shrink-0 rounded-full border border-[#e3dcf2] bg-[#f4effc] px-2.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-[#6e00b3]">
                            In progress
                        </span>
                    ) : null}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-[#52525b]">
                    {description}
                </p>
            </div>
        </div>
    );
}
