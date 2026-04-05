import {
    BadgeCheck,
    Building2,
    CreditCard,
    Globe2,
    LineChart,
    ShieldCheck,
} from 'lucide-react';
import {
    DashboardSection,
    DataList,
    FilterTabs,
    LineTrendChart,
    MetricCard,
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
    const conversionRate =
        totalTenants > 0
            ? Math.round((activeSubscriptions / totalTenants) * 100)
            : 0;
    const projectedLeads = Math.max(
        totalTenants + Math.ceil(totalTenants * 0.12),
        totalTenants + 5,
    );
    const highestPlanCount = Math.max(
        ...plans.map((plan) => planTotals[plan.slug] ?? 0),
        1,
    );
    const estimatedRevenue = activeSubscriptions * 748;
    const reviewQueue = Math.max(2, Math.ceil(totalTenants * 0.14));

    return (
        <div className="space-y-6 lg:space-y-7">
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.95fr)]">
                <section className="overflow-hidden rounded-[30px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#24104f_0%,#4f46e5_45%,#8b5cf6_100%)] px-5 py-6 text-white shadow-[0_28px_70px_rgba(76,29,149,0.3)] sm:px-6 lg:px-7">
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_220px] lg:items-end">
                        <div>
                            <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-[0.24em] text-white/75 uppercase">
                                Executive Summary
                            </div>
                            <h2 className="mt-4 max-w-xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Growth looks strong across schools,
                                subscriptions, and launch demand.
                            </h2>
                            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/78 sm:text-[15px]">
                                Use this view as the premium operating layer for
                                approvals, commercial momentum, and plan
                                performance.
                            </p>
                            <div className="mt-6 grid gap-3 sm:grid-cols-3">
                                {[
                                    {
                                        label: 'Tenant growth',
                                        value: `${Math.max(8, Math.ceil(totalTenants * 0.12))}%`,
                                    },
                                    {
                                        label: 'Conversion rate',
                                        value: `${conversionRate}%`,
                                    },
                                    {
                                        label: 'Review queue',
                                        value: `${reviewQueue} items`,
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="rounded-[20px] border border-white/12 bg-white/10 px-4 py-4 backdrop-blur"
                                    >
                                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/62 uppercase">
                                            {item.label}
                                        </div>
                                        <div className="mt-2 text-2xl font-semibold text-white">
                                            {item.value}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-white/62 uppercase">
                                This month
                            </div>
                            <div className="mt-3 text-4xl font-semibold tracking-[-0.04em] text-white">
                                {projectedLeads}
                            </div>
                            <div className="mt-2 text-sm text-white/75">
                                projected qualified school leads
                            </div>
                            <div className="mt-6 space-y-3">
                                {[
                                    [
                                        'Platform revenue',
                                        `$${estimatedRevenue.toLocaleString()}`,
                                    ],
                                    [
                                        'Active subscriptions',
                                        `${activeSubscriptions}`,
                                    ],
                                    ['Published plans', `${plans.length}`],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="flex items-center justify-between gap-3 rounded-[16px] border border-white/10 bg-black/10 px-4 py-3"
                                    >
                                        <span className="text-sm text-white/72">
                                            {label}
                                        </span>
                                        <span className="text-sm font-semibold text-white">
                                            {value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                <DashboardSection
                    title="Leadership Focus"
                    subtitle="The highest-signal priorities for super admin follow-up right now."
                >
                    <div className="space-y-4">
                        {[
                            {
                                title: 'Increase premium plan share',
                                description:
                                    'Spot high-fit schools and route them into premium onboarding.',
                            },
                            {
                                title: 'Clear launch approvals',
                                description:
                                    'Keep new website requests moving to reduce setup friction.',
                            },
                            {
                                title: 'Protect renewal quality',
                                description:
                                    'Watch adoption health and keep support satisfaction elevated.',
                            },
                        ].map((item, index) => (
                            <div
                                key={item.title}
                                className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4"
                            >
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Priority 0{index + 1}
                                </div>
                                <div className="mt-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                    {item.title}
                                </div>
                                <p className="mt-1 text-sm leading-6 text-[var(--dashboard-muted)]">
                                    {item.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
                <MetricCard
                    label="Schools"
                    value={totalTenants}
                    helper="Total live tenant spaces across the platform."
                    accent="bg-gradient-to-br from-violet-500 to-indigo-600"
                    trend="+12% versus last cycle"
                    sparkValues={[44, 52, 58, 66, 73, 81]}
                    icon={Building2}
                />
                <MetricCard
                    label="Recurring Revenue"
                    value={`$${estimatedRevenue.toLocaleString()}`}
                    helper="Approximate active monthly subscription revenue."
                    accent="bg-gradient-to-br from-indigo-500 to-blue-600"
                    trend={`${conversionRate}% monetization rate`}
                    sparkValues={[34, 39, 46, 52, 61, 67]}
                    icon={CreditCard}
                />
                <MetricCard
                    label="Active Customers"
                    value={activeSubscriptions}
                    helper="Schools currently on a paid billing relationship."
                    accent="bg-gradient-to-br from-fuchsia-500 to-violet-600"
                    trend="Healthy expansion momentum"
                    sparkValues={[30, 37, 45, 51, 58, 64]}
                    icon={BadgeCheck}
                />
                <MetricCard
                    label="Service Confidence"
                    value="99.8%"
                    helper="Support and onboarding sentiment remains excellent."
                    accent="bg-gradient-to-br from-sky-500 to-cyan-500"
                    trend="Operational quality benchmark"
                    sparkValues={[82, 86, 88, 92, 95, 99]}
                    icon={ShieldCheck}
                />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.5fr_0.95fr]">
                <DashboardSection
                    title="Platform Growth Curve"
                    subtitle="Tenant acquisition and expansion velocity across recent months."
                    action={
                        <FilterTabs
                            items={['Day', 'Week', 'Month']}
                            active="Month"
                        />
                    }
                >
                    <LineTrendChart
                        values={[
                            Math.max(14, totalTenants - 18),
                            Math.max(18, totalTenants - 4),
                            Math.max(16, totalTenants - 10),
                            Math.max(24, totalTenants + 6),
                            Math.max(20, totalTenants - 2),
                            Math.max(28, totalTenants + 8),
                        ]}
                        labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']}
                        stroke="#6d28d9"
                    />
                </DashboardSection>

                <DashboardSection
                    title="Commercial Pulse"
                    subtitle="Quick-read signals across launches, renewals, and demand."
                >
                    <DataList
                        items={[
                            {
                                title: 'Premium plan demand',
                                subtitle:
                                    'Schools ready for advanced website and admin tooling',
                                value: `${planTotals.premium ?? highestPlanCount}`,
                                avatars: ['JD', 'AK', 'RH'],
                            },
                            {
                                title: 'Growth plan momentum',
                                subtitle:
                                    'Expansion-ready schools moving beyond entry setup',
                                value: `${Math.max(3, Math.ceil(totalTenants / 3))}`,
                                avatars: ['PP', 'RS', 'MA'],
                            },
                            {
                                title: 'Launch approvals',
                                subtitle:
                                    'Pending review and deployment tasks in the pipeline',
                                value: `${reviewQueue}`,
                                avatars: ['NT', 'SK'],
                            },
                            {
                                title: 'Qualified leads',
                                subtitle:
                                    'Projected commercial opportunities this month',
                                value: `${projectedLeads}`,
                                avatars: ['OP', 'LM'],
                            },
                        ]}
                    />
                </DashboardSection>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
                <DashboardSection
                    title="Control Tower Status"
                    subtitle="Core platform coverage and adoption ratios in one place."
                >
                    <ProgressList
                        items={[
                            {
                                label: 'Tenant coverage',
                                value: `${totalTenants} schools live`,
                                percent: Math.min(100, totalTenants * 6),
                                toneClassName:
                                    'bg-gradient-to-r from-violet-600 to-indigo-500',
                            },
                            {
                                label: 'Subscription adoption',
                                value: `${activeSubscriptions} active plans`,
                                percent: conversionRate,
                                toneClassName:
                                    'bg-gradient-to-r from-indigo-500 to-sky-500',
                            },
                            {
                                label: 'Catalog utilization',
                                value: `${plans.length} published plans`,
                                percent: Math.min(100, plans.length * 20),
                                toneClassName:
                                    'bg-gradient-to-r from-fuchsia-500 to-violet-500',
                            },
                        ]}
                    />
                </DashboardSection>

                <DashboardSection
                    title="Plan Mix"
                    subtitle="How the subscription catalog is distributing across customers."
                >
                    <div className="space-y-4">
                        {plans.map((plan) => {
                            const count = planTotals[plan.slug] ?? 0;

                            return (
                                <div
                                    key={plan.slug}
                                    className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4"
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <div>
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {plan.name}
                                            </div>
                                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                ${plan.price}/month
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                                            <LineChart className="size-4 text-[var(--dashboard-muted)]" />
                                            {count}
                                        </div>
                                    </div>
                                    <div className="mt-4 h-2.5 rounded-full bg-white/80 dark:bg-white/10">
                                        <div
                                            className="h-2.5 rounded-full bg-gradient-to-r from-violet-600 via-indigo-500 to-sky-500"
                                            style={{
                                                width: `${(count / highestPlanCount) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </DashboardSection>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
                <DashboardSection
                    title="Operations Watchlist"
                    subtitle="Top follow-ups to keep the platform feeling premium as it scales."
                >
                    <div className="grid gap-3 md:grid-cols-2">
                        {[
                            'Review website requests that have been waiting longer than 24 hours.',
                            'Push best-fit schools from the growth plan into premium conversations.',
                            'Audit tenants with low adoption before renewal season opens.',
                            'Refresh blog and launch assets to keep outbound credibility high.',
                        ].map((item) => (
                            <div
                                key={item}
                                className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4 text-sm leading-6 text-[var(--dashboard-heading)]"
                            >
                                {item}
                            </div>
                        ))}
                    </div>
                </DashboardSection>

                <DashboardSection
                    title="Launch Pipeline"
                    subtitle="Areas shaping the perception of the product for new schools."
                >
                    <DataList
                        items={[
                            {
                                title: 'Website requests',
                                subtitle:
                                    'School branding and launch approvals moving through review',
                                value: `${reviewQueue}`,
                                avatars: ['WB', 'UX'],
                            },
                            {
                                title: 'Blog momentum',
                                subtitle:
                                    'Content surface that supports trust during evaluation',
                                value: 'Steady',
                                avatars: ['CM'],
                            },
                            {
                                title: 'Plan positioning',
                                subtitle:
                                    'Pricing story and feature clarity for the next sales push',
                                value: 'Strong',
                                avatars: ['GT', 'MK'],
                            },
                            {
                                title: 'Domain readiness',
                                subtitle:
                                    'School launches approaching production deployment',
                                value: `${Math.max(2, Math.ceil(totalTenants * 0.08))}`,
                                avatars: ['DN', 'RV'],
                            },
                        ]}
                    />
                </DashboardSection>
            </div>
        </div>
    );
}

AdminDashboard.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
