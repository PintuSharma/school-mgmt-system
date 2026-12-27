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
    Sparkles,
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
            <section className="relative min-h-[calc(100vh-4.5rem)] overflow-hidden bg-[#f8f7fb] py-6 sm:py-10">
                <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#efe9fb]/70 via-[#f8f7fb]/40 to-transparent"
                    aria-hidden="true"
                />

                <div className="ub-container relative z-10 space-y-6">
                    {/* Top Action & Trust Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href={routes.create}
                                className="inline-flex items-center gap-1.5 !rounded-full border border-[#e2dced] bg-white px-4 py-2 text-xs font-semibold text-[#12101a] no-underline shadow-sm transition hover:border-[#c8bedd] hover:bg-[#faf9fc]"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>New request</span>
                            </Link>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold tracking-wide text-emerald-700">
                                <CheckCircle2 className="size-3.5" />
                                Request #{request.id} Confirmed
                            </span>
                        </div>

                        <div className="hidden flex-wrap items-center gap-2 sm:flex">
                            {[
                                'Confirmation email sent',
                                'Isolated tenant DB',
                                'SSL & Domain ready',
                            ].map((chip) => (
                                <span
                                    key={chip}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e2ee] bg-white px-3 py-1 text-[11px] font-medium text-[#4b455b]"
                                >
                                    <ShieldCheck className="size-3 text-[#6e00b3]" />
                                    {chip}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Main 2-Column Layout */}
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
                        {/* Left Column: Hero Confirmation + Request Summary */}
                        <div className="space-y-6 lg:col-span-7">
                            <Reveal>
                                <div className="rounded-3xl border border-[#e6e2ee] bg-white p-6 shadow-[0_24px_60px_-30px_rgba(18,16,26,0.14)] sm:p-8">
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div className="flex items-center gap-3.5">
                                            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100/70 text-emerald-600 shadow-sm">
                                                <CheckCircle2 className="size-7" />
                                            </div>
                                            <div>
                                                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                                    <Sparkles className="size-3" />
                                                    Request #{request.id} Saved
                                                </span>
                                                <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#12101a] sm:text-3xl">
                                                    We&apos;re setting up{' '}
                                                    <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                                        {request.school_name}
                                                    </span>
                                                </h1>
                                            </div>
                                        </div>

                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 capitalize">
                                            <Clock className="size-3.5" />
                                            {formattedStatus}
                                        </span>
                                    </div>

                                    {/* Email & Setup Notice */}
                                    <div className="mt-6 rounded-2xl border border-emerald-200/80 bg-gradient-to-r from-emerald-50/90 via-emerald-50/60 to-white p-4 sm:p-5">
                                        <div className="flex items-start gap-3">
                                            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
                                                <Mail className="size-4" />
                                            </div>
                                            <div className="text-sm leading-relaxed text-emerald-950">
                                                <p className="font-semibold">
                                                    Thank you,{' '}
                                                    {request.requester_name}!
                                                    Your request is in our setup
                                                    queue.
                                                </p>
                                                <p className="mt-1 text-xs leading-relaxed text-emerald-900/85 sm:text-[13px]">
                                                    We&apos;ve sent a
                                                    confirmation email to{' '}
                                                    <span className="font-semibold underline decoration-emerald-400/70 underline-offset-2">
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
                                    <div className="mt-6">
                                        <div className="mb-3 flex items-center justify-between">
                                            <h2 className="text-xs font-bold tracking-[0.14em] text-[#6d677e] uppercase">
                                                Submitted Details
                                            </h2>
                                            <span className="text-[11px] font-medium text-[#6d677e]">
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
                                <div className="relative overflow-hidden rounded-3xl border border-[#241e38] bg-[#12101a] p-6 text-white shadow-[0_24px_60px_-28px_rgba(18,16,26,0.55)] sm:p-7">
                                    <div
                                        className="pointer-events-none absolute -top-20 -right-20 size-52 rounded-full bg-[#6e00b3]/30 blur-3xl"
                                        aria-hidden="true"
                                    />
                                    <div
                                        className="pointer-events-none absolute -bottom-20 -left-16 size-48 rounded-full bg-[#ff4d00]/20 blur-3xl"
                                        aria-hidden="true"
                                    />

                                    <div className="relative z-10">
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#d7a6ff] uppercase">
                                            <Rocket className="size-3" />
                                            Onboarding Progress
                                        </span>

                                        <h2 className="mt-3 text-xl font-bold tracking-tight text-white">
                                            What happens next
                                        </h2>
                                        <p className="mt-1 text-xs leading-relaxed text-[#b4b0c2]">
                                            Your campus portal is provisioned in
                                            three quick stages.
                                        </p>

                                        <div className="mt-6 space-y-5">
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

                                        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs text-[#d6d1e3]">
                                            <Calendar className="size-4 shrink-0 text-[#d7a6ff]" />
                                            <span>
                                                Typical setup window:{' '}
                                                <strong className="text-white">
                                                    within a few hours to 3–5
                                                    days
                                                </strong>
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Reveal>

                            <Reveal delayMs={140}>
                                <div className="rounded-3xl border border-[#e6e2ee] bg-white p-5 shadow-[0_20px_54px_-30px_rgba(18,16,26,0.12)] sm:p-6">
                                    <div className="flex flex-col gap-2.5">
                                        <Link
                                            href={routes.home}
                                            className="inline-flex w-full items-center justify-center gap-2 !rounded-full bg-[#12101a] px-6 py-3 text-xs font-bold text-white no-underline shadow-lg transition hover:bg-[#272727]"
                                        >
                                            <Home className="size-3.5" />
                                            <span>Back to Home</span>
                                            <ArrowRight className="size-3.5" />
                                        </Link>

                                        <Link
                                            href={routes.create}
                                            className="inline-flex w-full items-center justify-center gap-2 !rounded-full border border-[#e2dced] bg-white px-5 py-2.5 text-xs font-semibold text-[#12101a] no-underline transition hover:bg-[#faf9fc]"
                                        >
                                            <ArrowLeft className="size-3.5" />
                                            <span>Submit Another Request</span>
                                        </Link>
                                    </div>

                                    <div className="mt-4 border-t border-[#ece9f4] pt-3.5 text-center text-xs text-[#6d677e]">
                                        Need urgent help with domain or setup?{' '}
                                        <Link
                                            href="/contact"
                                            className="font-semibold text-[#6e00b3] no-underline hover:underline"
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
        <div className="rounded-2xl border border-[#ece9f4] bg-[#faf9fc] px-4 py-3 transition hover:border-[#d9d1eb] hover:bg-white">
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#6d677e] uppercase">
                <Icon className="size-3.5 text-[#6e00b3]" />
                <span>{label}</span>
            </div>
            <div
                className={`mt-1.5 truncate text-sm font-semibold text-[#12101a] ${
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
        <div className="flex items-start gap-3.5">
            <div
                className={
                    state === 'done'
                        ? 'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm'
                        : state === 'active'
                          ? 'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-[#d7a6ff]/60 bg-[#6e00b3] text-xs font-bold text-white shadow-sm'
                          : 'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-xs font-bold text-[#9b96aa]'
                }
            >
                {state === 'done' ? <Check className="size-3.5" /> : stepNumber}
            </div>
            <div>
                <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-white">
                        {title}
                    </h3>
                    {state === 'active' ? (
                        <span className="rounded-full bg-[#6e00b3]/35 px-2 py-0.5 text-[10px] font-semibold text-[#e6c7ff]">
                            In progress
                        </span>
                    ) : null}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#b4b0c2]">
                    {description}
                </p>
            </div>
        </div>
    );
}
