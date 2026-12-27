import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    CheckCircle2,
    Clock,
    Globe2,
    Home,
    Layers,
    Mail,
    Sparkles,
    User,
} from 'lucide-react';
import React from 'react';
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

export default function SchoolWebsiteRequestSubmitted({
    request,
    routes,
}: Props) {
    return (
        <PremiumShell
            currentPath="/school-website-request"
            title={`Request Saved — ${request.school_name} — SchoolMS`}
            description="Your free school website request has been saved."
        >
            <section className="flex min-h-[calc(100vh-4.5rem)] items-center bg-[#f8f7fb] py-10">
                <div className="ub-container">
                    <div className="mx-auto max-w-3xl rounded-3xl border border-[#e6e2ee] bg-white p-6 shadow-[0_24px_60px_-30px_rgba(18,16,26,0.14)] sm:p-8">
                        <div className="flex flex-col items-center text-center">
                            <div className="flex size-16 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 shadow-sm">
                                <CheckCircle2 className="size-8" />
                            </div>

                            <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
                                <Sparkles className="size-3" />
                                Request #{request.id} Saved
                            </span>

                            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#12101a] sm:text-3xl">
                                Free School Website Request{' '}
                                <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                    Submitted
                                </span>
                            </h1>

                            <p className="mt-3 max-w-xl rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-sm font-medium text-emerald-900">
                                Your free school website request has been saved!
                                Our team will review and activate your portal
                                shortly.
                            </p>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2">
                            <SummaryTile
                                icon={Building2}
                                label="School name"
                                value={request.school_name}
                            />
                            <SummaryTile
                                icon={Globe2}
                                label="Website domain"
                                value={request.desired_domain || 'N/A'}
                            />
                            <SummaryTile
                                icon={Layers}
                                label="Selected plan"
                                value={`${request.plan_name || 'Free Plan'} (Free)`}
                            />
                            <SummaryTile
                                icon={Clock}
                                label="Status"
                                value={request.status.replace(/-/g, ' ')}
                            />
                            <SummaryTile
                                icon={User}
                                label="Requested by"
                                value={request.requester_name}
                            />
                            <SummaryTile
                                icon={Mail}
                                label="Email"
                                value={request.requester_email}
                            />
                        </div>

                        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 border-t border-[#ece9f4] pt-5">
                            <Link
                                href={routes.create}
                                className="inline-flex items-center gap-2 !rounded-full border border-[#e2dced] bg-white px-5 py-2.5 text-xs font-semibold text-[#12101a] no-underline transition hover:bg-[#faf9fc]"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>Submit another request</span>
                            </Link>
                            <Link
                                href={routes.home}
                                className="inline-flex items-center gap-2 !rounded-full bg-black px-6 py-2.5 text-xs font-bold text-white no-underline shadow-lg transition hover:bg-[#272727]"
                            >
                                <Home className="size-3.5" />
                                <span>Back to home</span>
                            </Link>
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
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-2xl border border-[#ece9f4] bg-[#faf9fc] px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#6d677e] uppercase">
                <Icon className="size-3 text-[#6e00b3]" />
                <span>{label}</span>
            </div>
            <div className="mt-1 truncate text-xs font-semibold text-[#12101a] capitalize">
                {value}
            </div>
        </div>
    );
}
