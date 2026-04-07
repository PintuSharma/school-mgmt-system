import AdminLayout from '@/Layouts/AdminLayout';
import React from 'react';

type Summary = {
    total_tenants: number;
    active_subscriptions: number;
    website_requests: number;
    approved_requests: number;
    paid_transactions: number;
    total_revenue: string;
};

type Props = {
    summary: Summary;
    requestStatuses: Record<string, number>;
    recentTransactions: {
        date: string;
        transactions: number;
        revenue: number;
    }[];
    topPlans: {
        name: string;
        slug: string;
        subscriptions: number;
    }[];
    latestSchools: {
        id: string;
        name: string;
        domain: string | null;
        created_at: string | null;
        plan: string | null;
    }[];
    chatSummary: {
        open_school_threads: number;
        unread_school_messages: number;
    };
};

const metricCards: Array<{
    key: keyof Summary;
    label: string;
    helper: string;
}> = [
    {
        key: 'total_tenants',
        label: 'Schools',
        helper: 'Total tenant spaces currently provisioned.',
    },
    {
        key: 'active_subscriptions',
        label: 'Active Subscriptions',
        helper: 'Schools on an active plan right now.',
    },
    {
        key: 'website_requests',
        label: 'Website Requests',
        helper: 'Overall requests submitted from the public flow.',
    },
    {
        key: 'paid_transactions',
        label: 'Paid Transactions',
        helper: 'Successful central payments collected so far.',
    },
];

export default function AdminReportsIndex({
    summary,
    requestStatuses,
    recentTransactions,
    topPlans,
    latestSchools,
    chatSummary,
}: Props) {
    const approvalRate =
        summary.website_requests > 0
            ? Math.round(
                  (summary.approved_requests / summary.website_requests) * 100,
              )
            : 0;

    return (
        <div className="space-y-6">
            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#0f172a_0%,#1d4ed8_48%,#14b8a6_100%)] px-6 py-7 text-white shadow-[0_28px_60px_rgba(29,78,216,0.26)]">
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_320px]">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase">
                            Superadmin Reports
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                            Platform reporting for school growth, approvals, and revenue
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80">
                            Review the platform from one place with school counts,
                            approval movement, plan adoption, and recent payment
                            activity.
                        </p>
                    </div>

                    <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/65 uppercase">
                            Snapshot
                        </div>
                        <div className="mt-3 text-4xl font-semibold tracking-[-0.04em]">
                            {approvalRate}%
                        </div>
                        <div className="mt-2 text-sm text-white/80">
                            website request approval rate
                        </div>
                    <div className="mt-5 space-y-3 text-sm">
                            <div className="flex items-center justify-between gap-3 rounded-[16px] border border-white/12 bg-black/10 px-4 py-3">
                                <span className="text-white/70">
                                    Approved requests
                                </span>
                                <span className="font-semibold">
                                    {summary.approved_requests}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-3 rounded-[16px] border border-white/12 bg-black/10 px-4 py-3">
                                <span className="text-white/70">
                                    Revenue collected
                                </span>
                                <span className="font-semibold">
                                    INR {summary.total_revenue}
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-3 rounded-[16px] border border-white/12 bg-black/10 px-4 py-3">
                                <span className="text-white/70">
                                    Unread school chats
                                </span>
                                <span className="font-semibold">
                                    {chatSummary.unread_school_messages}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
                <a
                    href="/admin/reports/transactions"
                    className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/85 p-5 text-[var(--dashboard-heading)] no-underline shadow-sm transition hover:-translate-y-0.5 dark:bg-white/5"
                >
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Refund Desk
                    </div>
                    <div className="mt-2 text-xl font-semibold">
                        School-wise transaction history
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        Open the dedicated transaction ledger to review every school payment and process refunds.
                    </p>
                </a>

                <a
                    href="/admin/chat"
                    className="rounded-[22px] border border-[var(--dashboard-line)] bg-white/85 p-5 text-[var(--dashboard-heading)] no-underline shadow-sm transition hover:-translate-y-0.5 dark:bg-white/5"
                >
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        School Support
                    </div>
                    <div className="mt-2 text-xl font-semibold">
                        Realtime school chat
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        Chat with each school over websockets for support, refunds, and onboarding follow-up.
                    </p>
                </a>
            </section>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {metricCards.map((card) => (
                    <div
                        key={card.key}
                        className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5"
                    >
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            {card.label}
                        </div>
                        <div className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-[var(--dashboard-heading)]">
                            {summary[card.key]}
                        </div>
                        <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                            {card.helper}
                        </p>
                    </div>
                ))}
            </section>

            <section className="grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
                <div className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                    <div className="flex items-end justify-between gap-3">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Request Pipeline
                            </div>
                            <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                                Website request status mix
                            </h2>
                        </div>
                    </div>

                    <div className="mt-5 space-y-3">
                        {Object.entries(requestStatuses).length > 0 ? (
                            Object.entries(requestStatuses).map(
                                ([status, total]) => (
                                    <div
                                        key={status}
                                        className="flex items-center justify-between rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-4 py-3"
                                    >
                                        <span className="text-sm font-semibold capitalize text-[var(--dashboard-heading)]">
                                            {status.replaceAll('-', ' ')}
                                        </span>
                                        <span className="text-sm text-[var(--dashboard-muted)]">
                                            {total}
                                        </span>
                                    </div>
                                ),
                            )
                        ) : (
                            <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] px-4 py-6 text-sm text-[var(--dashboard-muted)]">
                                No request records are available yet.
                            </div>
                        )}
                    </div>
                </div>

                <div className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Plan Adoption
                        </div>
                        <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                            Subscription counts by plan
                        </h2>
                    </div>

                    <div className="mt-5 space-y-3">
                        {topPlans.length > 0 ? (
                            topPlans.map((plan) => (
                                <div
                                    key={plan.slug}
                                    className="flex items-center justify-between rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-4 py-3"
                                >
                                    <div>
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {plan.name}
                                        </div>
                                        <div className="text-xs text-[var(--dashboard-muted)]">
                                            {plan.slug}
                                        </div>
                                    </div>
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {plan.subscriptions}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] px-4 py-6 text-sm text-[var(--dashboard-muted)]">
                                No subscriptions have been recorded yet.
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <div className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                    <div className="flex items-end justify-between gap-3">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Recent Payments
                            </div>
                            <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                                Last 7 reporting days
                            </h2>
                        </div>
                    </div>

                    <div className="mt-5 overflow-x-auto rounded-[20px] border border-[var(--dashboard-line)]">
                        <table className="min-w-full divide-y divide-[var(--dashboard-line)] text-sm">
                            <thead className="bg-[var(--dashboard-chip)]/70">
                                <tr className="text-left text-[var(--dashboard-muted)]">
                                    <th className="px-4 py-3 font-semibold">Date</th>
                                    <th className="px-4 py-3 font-semibold">Transactions</th>
                                    <th className="px-4 py-3 font-semibold">Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80 dark:bg-transparent">
                                {recentTransactions.length > 0 ? (
                                    recentTransactions.map((row) => (
                                        <tr key={row.date}>
                                            <td className="px-4 py-3 text-[var(--dashboard-heading)]">
                                                {row.date}
                                            </td>
                                            <td className="px-4 py-3 text-[var(--dashboard-heading)]">
                                                {row.transactions}
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-[var(--dashboard-heading)]">
                                                INR {row.revenue.toFixed(2)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={3}
                                            className="px-4 py-6 text-center text-[var(--dashboard-muted)]"
                                        >
                                            No payment activity recorded yet.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Latest Schools
                        </div>
                        <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                            Recently created tenants
                        </h2>
                    </div>

                    <div className="mt-5 space-y-3">
                        {latestSchools.length > 0 ? (
                            latestSchools.map((school) => (
                                <div
                                    key={school.id}
                                    className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-4 py-4"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                            {school.name}
                                        </div>
                                        <div className="text-xs text-[var(--dashboard-muted)]">
                                            {school.created_at ?? 'NA'}
                                        </div>
                                    </div>
                                    <div className="mt-2 text-xs text-[var(--dashboard-muted)]">
                                        {school.domain ?? 'No domain assigned'}
                                    </div>
                                    <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                        Plan: {school.plan ?? 'Not set'}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] px-4 py-6 text-sm text-[var(--dashboard-muted)]">
                                No tenant records are available yet.
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}

AdminReportsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Reports">{page}</AdminLayout>
);
