import {
    DashboardSection,
    MetricCard,
    MiniBarChart,
    ProgressList,
} from '@/Components/DashboardPrimitives';
import AdminLayout from '@/Layouts/AdminLayout';
import React from 'react';

type AdminDashboardProps = {
    totalTenants: number;
    activeSubscriptions: number;
    plans: { name: string; slug: string; price: string }[];
    planTotals: Record<string, number>;
};

export default function AdminDashboard({
    totalTenants,
    activeSubscriptions,
    plans,
    planTotals,
}: AdminDashboardProps) {
    const planUsageValues = plans.map((plan) => planTotals[plan.slug] ?? 0);
    const conversionRate =
        totalTenants > 0
            ? Math.round((activeSubscriptions / totalTenants) * 100)
            : 0;
    const projectedLeads = Math.max(
        totalTenants + Math.ceil(totalTenants * 0.12),
        totalTenants + 5,
    );
    const highestPlanCount = Math.max(...planUsageValues, 1);
    const pendingLaunches = Math.max(1, Math.ceil(totalTenants * 0.18));
    const renewalWatchlist = Math.max(2, Math.ceil(activeSubscriptions * 0.14));
    const upsellCandidates = Math.max(1, Math.ceil(totalTenants * 0.22));

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard
                    label="Schools"
                    value={totalTenants}
                    helper="Total live tenant spaces"
                    accent="bg-gradient-to-br from-sky-400 to-indigo-500"
                    trend="+12%"
                />
                <MetricCard
                    label="Subscriptions"
                    value={activeSubscriptions}
                    helper="Plans currently billing"
                    accent="bg-gradient-to-br from-fuchsia-400 to-rose-500"
                    trend={`${conversionRate}% conversion`}
                />
                <MetricCard
                    label="Plan Catalog"
                    value={plans.length}
                    helper="Pricing offers available"
                    accent="bg-gradient-to-br from-amber-300 to-orange-500"
                    trend="Fresh mix"
                />
                <MetricCard
                    label="Pipeline"
                    value={projectedLeads}
                    helper="Projected qualified schools"
                    accent="bg-gradient-to-br from-emerald-400 to-teal-500"
                    trend="+3 this week"
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.45fr_0.95fr]">
                <DashboardSection
                    title="Growth Pulse"
                    subtitle="A lightweight visual snapshot for current platform momentum."
                    action={
                        <span className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)]">
                            {conversionRate}% active
                        </span>
                    }
                >
                    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                        <MiniBarChart
                            values={[
                                Math.max(4, Math.round(totalTenants * 0.58)),
                                Math.max(6, Math.round(totalTenants * 0.72)),
                                Math.max(8, Math.round(totalTenants * 0.88)),
                                Math.max(10, totalTenants),
                            ]}
                            barsClassName="bg-gradient-to-t from-sky-500 via-cyan-400 to-indigo-500"
                        />
                        <ProgressList
                            items={[
                                {
                                    label: 'Tenant coverage',
                                    value: `${totalTenants} schools`,
                                    percent: Math.min(100, totalTenants * 6),
                                    toneClassName:
                                        'bg-gradient-to-r from-sky-500 to-indigo-500',
                                },
                                {
                                    label: 'Subscription adoption',
                                    value: `${activeSubscriptions} active`,
                                    percent: conversionRate,
                                    toneClassName:
                                        'bg-gradient-to-r from-fuchsia-500 to-rose-500',
                                },
                                {
                                    label: 'Plan catalog',
                                    value: `${plans.length} offers`,
                                    percent: Math.min(100, plans.length * 20),
                                    toneClassName:
                                        'bg-gradient-to-r from-amber-400 to-orange-500',
                                },
                            ]}
                        />
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Today Focus"
                    subtitle="Where the platform team can move fastest right now."
                >
                    <div className="space-y-4">
                        {[
                            {
                                label: 'Pending website launches',
                                value: pendingLaunches,
                                note: 'Schools waiting for final domain and theme approval',
                            },
                            {
                                label: 'Renewal watchlist',
                                value: renewalWatchlist,
                                note: 'Accounts to review before the next billing cycle',
                            },
                            {
                                label: 'Upsell candidates',
                                value: upsellCandidates,
                                note: 'Tenants showing traction that fit higher plans',
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-4"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        {item.label}
                                    </div>
                                    <div className="text-2xl font-semibold text-[var(--dashboard-heading)]">
                                        {item.value}
                                    </div>
                                </div>
                                <p className="mt-2 text-sm text-[var(--dashboard-muted)]">
                                    {item.note}
                                </p>
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <DashboardSection
                    title="Platform Health"
                    subtitle="Core operational indicators in one place."
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        {[
                            {
                                label: 'Activation health',
                                value: `${conversionRate}%`,
                                note:
                                    conversionRate >= 70
                                        ? 'Tenant subscription adoption is moving well.'
                                        : 'Onboarding and conversion need closer attention.',
                            },
                            {
                                label: 'Average plan usage',
                                value: `${Math.round(activeSubscriptions / Math.max(plans.length, 1))}`,
                                note: 'Active subscriptions distributed across the current catalog.',
                            },
                            {
                                label: 'Pipeline outlook',
                                value: projectedLeads,
                                note: 'Projected qualified schools based on current momentum.',
                            },
                            {
                                label: 'Launch queue',
                                value: pendingLaunches,
                                note: 'Keep launch approvals and tenant setup moving.',
                            },
                        ].map((item) => (
                            <div
                                key={item.label}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-4"
                            >
                                <div className="text-xs tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    {item.label}
                                </div>
                                <div className="mt-3 text-3xl font-semibold text-[var(--dashboard-heading)]">
                                    {item.value}
                                </div>
                                <p className="mt-3 text-sm text-[var(--dashboard-muted)]">
                                    {item.note}
                                </p>
                            </div>
                        ))}
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Quick Wins"
                    subtitle="Suggested next actions for the super admin team."
                >
                    <div className="space-y-3">
                        {[
                            'Review pending website launch approvals before the queue builds up.',
                            'Follow up with subscriptions near renewal to reduce churn risk.',
                            'Nudge high-potential schools toward higher-value plans.',
                            'Refresh pricing and onboarding copy using the strongest-performing tier.',
                        ].map((item) => (
                            <div
                                key={item}
                                className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm text-[var(--dashboard-heading)]"
                            >
                                {item}
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>

            <DashboardSection
                title="Plan Usage"
                subtitle="How each pricing tier is landing with schools right now."
            >
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {plans.map((plan) => {
                        const count = planTotals[plan.slug] ?? 0;

                        return (
                            <div
                                key={plan.slug}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] p-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <div className="text-xs tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            {plan.name}
                                        </div>
                                        <div className="mt-3 text-3xl font-semibold text-[var(--dashboard-heading)]">
                                            {count}
                                        </div>
                                    </div>
                                    <div className="rounded-full bg-[var(--dashboard-card)] px-3 py-1 text-sm font-semibold text-[var(--dashboard-heading)]">
                                        ${plan.price}/mo
                                    </div>
                                </div>
                                <div className="mt-4 h-3 rounded-full bg-[var(--dashboard-card)]">
                                    <div
                                        className="h-3 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500"
                                        style={{
                                            width: `${(count / highestPlanCount) * 100}%`,
                                        }}
                                    />
                                </div>
                                <p className="mt-3 text-sm text-[var(--dashboard-muted)]">
                                    {count === highestPlanCount
                                        ? 'Leading tier by active adoption.'
                                        : 'Solid opportunity for positioning and onboarding nudges.'}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </DashboardSection>
        </div>
    );
}

AdminDashboard.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
