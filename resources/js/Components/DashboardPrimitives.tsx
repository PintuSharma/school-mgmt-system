import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import React from 'react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

export function DashboardSection({
    title,
    subtitle,
    action,
    children,
    className,
}: {
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <section
            className={clsx(
                'dashboard-animate-in dashboard-3d-card relative overflow-hidden rounded-2xl p-5 xl:p-6',
                className,
            )}
        >
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[var(--dashboard-accent-start)]/35 to-transparent" />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h2 className="dashboard-display text-[15px] font-semibold tracking-tight text-[var(--dashboard-heading)] sm:text-base">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--dashboard-muted)] sm:text-[13px]">
                            {subtitle}
                        </p>
                    )}
                </div>
                {action && (
                    <div className="w-full shrink-0 sm:w-auto">{action}</div>
                )}
            </div>
            <div className="mt-5">{children}</div>
        </section>
    );
}

export function FilterTabs({
    items,
    active,
    onChange,
}: {
    items: string[];
    active: string;
    onChange?: (item: string) => void;
}) {
    return (
        <div className="inline-flex w-full items-center gap-1 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/80 p-1 sm:w-auto">
            {items.map((item) => {
                const isActive = item === active;

                return (
                    <button
                        key={item}
                        type="button"
                        onClick={() => onChange?.(item)}
                        className={clsx(
                            'flex-1 rounded-lg border-0 px-3 py-1.5 text-center text-xs font-semibold transition-all duration-200 sm:flex-none',
                            isActive
                                ? 'brand-gradient-bg text-white shadow-sm'
                                : 'bg-transparent text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-card)] hover:text-[var(--dashboard-heading)]',
                        )}
                    >
                        {item}
                    </button>
                );
            })}
        </div>
    );
}

export function MetricCard({
    label,
    value,
    helper,
    accent,
    trend,
    sparkValues,
    icon: Icon,
}: {
    label: string;
    value: React.ReactNode;
    helper: string;
    accent?: string;
    trend?: string;
    sparkValues?: number[];
    icon?: LucideIcon;
}) {
    const bars = sparkValues ?? [32, 46, 42, 62, 56, 78];
    const max = Math.max(...bars, 1);

    return (
        <div className="dashboard-animate-in dashboard-3d-card group relative overflow-hidden rounded-2xl p-5 hover:-translate-y-1 hover:border-[var(--dashboard-accent-start)]/40">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[var(--dashboard-accent-start)] via-[var(--dashboard-accent-mid)] to-[var(--dashboard-accent-end)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold tracking-[0.14em] text-[var(--dashboard-muted)] uppercase">
                        {label}
                    </div>
                    <div className="dashboard-display dashboard-tabular mt-2.5 text-3xl leading-none font-semibold tracking-tight text-[var(--dashboard-heading)]">
                        {value}
                    </div>
                    <p className="mt-2.5 text-xs leading-5 text-[var(--dashboard-muted)]">
                        {helper}
                    </p>
                </div>
                <div
                    className={clsx(
                        'dashboard-3d-icon flex size-11 shrink-0 items-center justify-center rounded-xl text-white transition-transform duration-300 group-hover:scale-105',
                        accent ?? 'brand-gradient-bg',
                    )}
                >
                    {Icon ? (
                        <Icon className="size-4.5" />
                    ) : (
                        <div className="size-3.5 rounded-full border-2 border-white/70" />
                    )}
                </div>
            </div>

            <div className="mt-5 flex h-8 items-end gap-1.5">
                {bars.map((bar, index) => (
                    <div
                        key={`${label}-${index}`}
                        className="flex h-full flex-1 items-end rounded-md bg-[var(--dashboard-chip)]/80 p-0.5"
                    >
                        <div
                            className={clsx(
                                'w-full rounded-[4px] opacity-80 transition-all duration-300 group-hover:opacity-100',
                                accent ?? 'brand-gradient-bg',
                            )}
                            style={{
                                height: `${Math.max(22, (bar / max) * 100)}%`,
                            }}
                        />
                    </div>
                ))}
            </div>

            {trend && (
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--dashboard-line)] pt-3 text-xs font-medium text-[var(--dashboard-muted)]">
                    <span className="truncate">{trend}</span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-[var(--dashboard-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--dashboard-heading)]" />
                </div>
            )}
        </div>
    );
}

type ChartTooltipProps = {
    active?: boolean;
    payload?: Array<{ value?: number; name?: string }>;
    label?: string;
    unit?: string;
};

function GlassChartTooltip({
    active,
    payload,
    label,
    unit = '',
}: ChartTooltipProps) {
    if (!active || !payload?.length) {
        return null;
    }

    const val = payload[0]?.value ?? 0;

    return (
        <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
            <div className="font-medium text-[var(--dashboard-muted)]">
                {label}
            </div>
            <div className="dashboard-display dashboard-tabular mt-0.5 text-sm font-semibold text-[var(--dashboard-heading)]">
                {val}
                {unit}
            </div>
        </div>
    );
}

export function LineTrendChart({
    values,
    labels,
    stroke,
    secondaryStroke,
    unit = '',
}: {
    values: number[];
    labels: string[];
    stroke?: string;
    secondaryStroke?: string;
    unit?: string;
}) {
    const gradientId = React.useId().replace(/:/g, '');
    const strokeGradientId = `${gradientId}-stroke`;
    const areaGradientId = `${gradientId}-area`;

    const primaryColor = stroke ?? 'var(--dashboard-accent-start)';
    const secondaryColor = secondaryStroke ?? 'var(--dashboard-accent-mid)';

    const data = labels.map((label, idx) => ({
        name: label,
        value: values[idx] ?? 0,
    }));

    return (
        <div className="h-[240px] w-full rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/25 p-3 sm:h-[270px] sm:p-4">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={data}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                >
                    <defs>
                        <linearGradient
                            id={strokeGradientId}
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="0"
                        >
                            <stop offset="0%" stopColor={primaryColor} />
                            <stop offset="100%" stopColor={secondaryColor} />
                        </linearGradient>
                        <linearGradient
                            id={areaGradientId}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor={primaryColor}
                                stopOpacity={0.28}
                            />
                            <stop
                                offset="100%"
                                stopColor={secondaryColor}
                                stopOpacity={0.01}
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="var(--dashboard-line)"
                    />
                    <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        dy={8}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        tickFormatter={(val) => `${val}${unit}`}
                    />
                    <Tooltip
                        content={<GlassChartTooltip unit={unit} />}
                        cursor={{
                            stroke: primaryColor,
                            strokeWidth: 1,
                            strokeDasharray: '4 4',
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke={`url(#${strokeGradientId})`}
                        strokeWidth={2.75}
                        fillOpacity={1}
                        fill={`url(#${areaGradientId})`}
                        activeDot={{
                            r: 5,
                            fill: primaryColor,
                            stroke: 'var(--dashboard-card)',
                            strokeWidth: 2,
                        }}
                        animationDuration={650}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export function ModernBarChart({
    items,
    unit = '',
}: {
    items: { label: string; value: number; hint?: string }[];
    unit?: string;
}) {
    const gradientId = React.useId().replace(/:/g, '');
    const data = items.map((item) => ({
        name: item.label,
        value: item.value,
    }));

    return (
        <div className="h-[225px] w-full rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/25 p-3 sm:p-4">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                >
                    <defs>
                        <linearGradient
                            id={gradientId}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor="var(--dashboard-accent-start)"
                            />
                            <stop
                                offset="100%"
                                stopColor="var(--dashboard-accent-mid)"
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="var(--dashboard-line)"
                    />
                    <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        dy={8}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        tickFormatter={(val) => `${val}${unit}`}
                    />
                    <Tooltip
                        content={<GlassChartTooltip unit={unit} />}
                        cursor={{ fill: 'var(--dashboard-brand-soft)' }}
                    />
                    <Bar
                        dataKey="value"
                        fill={`url(#${gradientId})`}
                        radius={[8, 8, 2, 2]}
                        maxBarSize={38}
                        animationDuration={650}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function DonutRingChart({
    percent,
    label,
    sublabel,
    size = 148,
}: {
    percent: number;
    label: string;
    sublabel?: string;
    size?: number;
}) {
    const gradientId = React.useId().replace(/:/g, '');
    const clamped = Math.min(100, Math.max(0, percent));
    const data = [
        { name: label, value: clamped },
        { name: 'Remaining', value: Math.max(0, 100 - clamped) },
    ];

    return (
        <div className="flex flex-col items-center justify-center">
            <div
                className="relative flex items-center justify-center"
                style={{ width: size, height: size }}
            >
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <defs>
                            <linearGradient
                                id={gradientId}
                                x1="0"
                                y1="0"
                                x2="1"
                                y2="1"
                            >
                                <stop
                                    offset="0%"
                                    stopColor="var(--dashboard-accent-start)"
                                />
                                <stop
                                    offset="100%"
                                    stopColor="var(--dashboard-accent-mid)"
                                />
                            </linearGradient>
                        </defs>
                        <Pie
                            data={data}
                            dataKey="value"
                            cx="50%"
                            cy="50%"
                            innerRadius="72%"
                            outerRadius="92%"
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                            cornerRadius={8}
                            animationDuration={750}
                        >
                            <Cell fill={`url(#${gradientId})`} />
                            <Cell fill="var(--dashboard-line)" />
                        </Pie>
                    </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="dashboard-display dashboard-tabular text-2xl font-semibold text-[var(--dashboard-heading)]">
                        {clamped}%
                    </span>
                    <span className="text-[10px] font-semibold tracking-wider text-[var(--dashboard-muted)] uppercase">
                        {label}
                    </span>
                </div>
            </div>
            {sublabel && (
                <p className="mt-2 text-center text-xs text-[var(--dashboard-muted)]">
                    {sublabel}
                </p>
            )}
        </div>
    );
}

export function ProgressList({
    items,
}: {
    items: {
        label: string;
        value: string;
        percent: number;
        toneClassName?: string;
    }[];
}) {
    return (
        <div className="space-y-3">
            {items.map((item) => (
                <div
                    key={item.label}
                    className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/40 px-4 py-3 transition-colors hover:bg-[var(--dashboard-chip)]/70"
                >
                    <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <span className="text-xs font-semibold text-[var(--dashboard-heading)]">
                            {item.label}
                        </span>
                        <span className="dashboard-tabular text-xs font-semibold text-[var(--dashboard-muted)]">
                            {item.value}
                        </span>
                    </div>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[var(--dashboard-line)]">
                        <div
                            className={clsx(
                                'h-full rounded-full transition-all duration-500 ease-out',
                                item.toneClassName ?? 'brand-gradient-bg',
                            )}
                            style={{
                                width: `${Math.min(100, Math.max(0, item.percent))}%`,
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function DataList({
    items,
}: {
    items: {
        title: string;
        subtitle: string;
        value: string;
        avatars?: string[];
    }[];
}) {
    return (
        <div className="divide-y divide-[var(--dashboard-line)] rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/25">
            {items.map((item) => (
                <div
                    key={item.title}
                    className="flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-[var(--dashboard-chip)]/60"
                >
                    <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                            {item.title}
                        </div>
                        <div className="mt-0.5 text-xs leading-5 text-[var(--dashboard-muted)]">
                            {item.subtitle}
                        </div>
                        {item.avatars && item.avatars.length > 0 && (
                            <div className="mt-2.5 flex -space-x-1.5">
                                {item.avatars.map((avatar) => (
                                    <span
                                        key={`${item.title}-${avatar}`}
                                        className="inline-flex size-6 items-center justify-center rounded-full border-2 border-[var(--dashboard-card)] bg-[var(--dashboard-brand-soft)] text-[9px] font-bold text-[var(--dashboard-heading)]"
                                    >
                                        {avatar}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="dashboard-tabular shrink-0 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 py-1 text-xs font-semibold text-[var(--dashboard-heading)] shadow-2xs">
                        {item.value}
                    </div>
                </div>
            ))}
        </div>
    );
}

export function DualSeriesAreaChart({
    data,
    primaryKey,
    primaryLabel,
    secondaryKey,
    secondaryLabel,
    primaryColor = '#6366f1',
    secondaryColor = '#f43f5e',
    unit = '',
}: {
    data: Array<Record<string, string | number>>;
    primaryKey: string;
    primaryLabel: string;
    secondaryKey?: string;
    secondaryLabel?: string;
    primaryColor?: string;
    secondaryColor?: string;
    unit?: string;
}) {
    const gradientId = React.useId().replace(/:/g, '');
    const primaryGrad = `${gradientId}-p`;
    const secondaryGrad = `${gradientId}-s`;

    return (
        <div className="h-[250px] w-full rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/25 p-3 sm:h-[280px] sm:p-4">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={data}
                    margin={{ top: 12, right: 12, left: -14, bottom: 0 }}
                >
                    <defs>
                        <linearGradient
                            id={primaryGrad}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor={primaryColor}
                                stopOpacity={0.32}
                            />
                            <stop
                                offset="100%"
                                stopColor={primaryColor}
                                stopOpacity={0.02}
                            />
                        </linearGradient>
                        <linearGradient
                            id={secondaryGrad}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor={secondaryColor}
                                stopOpacity={0.22}
                            />
                            <stop
                                offset="100%"
                                stopColor={secondaryColor}
                                stopOpacity={0.01}
                            />
                        </linearGradient>
                    </defs>
                    <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="var(--dashboard-line)"
                    />
                    <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        dy={8}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        tickFormatter={(val) => `${val}${unit}`}
                    />
                    <Tooltip
                        content={({ active, payload, label }) => {
                            if (!active || !payload?.length) {
                                return null;
                            }

                            return (
                                <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
                                    <div className="mb-1.5 font-semibold text-[var(--dashboard-heading)]">
                                        {label}
                                    </div>
                                    <div className="space-y-1">
                                        {payload.map((entry) => (
                                            <div
                                                key={String(entry.dataKey)}
                                                className="flex items-center justify-between gap-4"
                                            >
                                                <span className="flex items-center gap-1.5 text-[var(--dashboard-muted)]">
                                                    <span
                                                        className="size-2 rounded-full"
                                                        style={{
                                                            backgroundColor:
                                                                entry.color,
                                                        }}
                                                    />
                                                    {entry.name}
                                                </span>
                                                <span className="dashboard-tabular font-semibold text-[var(--dashboard-heading)]">
                                                    {entry.value}
                                                    {unit}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }}
                    />
                    <Area
                        type="monotone"
                        dataKey={primaryKey}
                        name={primaryLabel}
                        stroke={primaryColor}
                        strokeWidth={2.5}
                        fill={`url(#${primaryGrad})`}
                        activeDot={{
                            r: 5,
                            fill: primaryColor,
                            stroke: 'var(--dashboard-card)',
                            strokeWidth: 2,
                        }}
                        animationDuration={650}
                    />
                    {secondaryKey && secondaryLabel && (
                        <Area
                            type="monotone"
                            dataKey={secondaryKey}
                            name={secondaryLabel}
                            stroke={secondaryColor}
                            strokeWidth={2}
                            fill={`url(#${secondaryGrad})`}
                            activeDot={{
                                r: 4,
                                fill: secondaryColor,
                                stroke: 'var(--dashboard-card)',
                                strokeWidth: 2,
                            }}
                            animationDuration={650}
                        />
                    )}
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export function StackedBarReportChart({
    data,
    xKey,
    bars,
    valuePrefix = '',
    valueSuffix = '',
}: {
    data: Array<Record<string, string | number>>;
    xKey: string;
    bars: Array<{
        key: string;
        label: string;
        color: string;
    }>;
    valuePrefix?: string;
    valueSuffix?: string;
}) {
    const formatCompact = (val: number) => {
        if (val >= 100000) {
            return `${valuePrefix}${(val / 100000).toFixed(1)}L${valueSuffix}`;
        }

        if (val >= 1000) {
            return `${valuePrefix}${(val / 1000).toFixed(0)}k${valueSuffix}`;
        }

        return `${valuePrefix}${val}${valueSuffix}`;
    };

    return (
        <div className="h-[250px] w-full rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/25 p-3 sm:h-[280px] sm:p-4">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={data}
                    margin={{ top: 12, right: 12, left: -8, bottom: 0 }}
                    barGap={6}
                >
                    <CartesianGrid
                        strokeDasharray="4 4"
                        vertical={false}
                        stroke="var(--dashboard-line)"
                    />
                    <XAxis
                        dataKey={xKey}
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        dy={8}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{
                            fill: 'var(--dashboard-muted)',
                            fontSize: 11,
                            fontWeight: 500,
                        }}
                        tickFormatter={(val) => formatCompact(Number(val))}
                    />
                    <Tooltip
                        cursor={{ fill: 'var(--dashboard-brand-soft)' }}
                        content={({ active, payload, label }) => {
                            if (!active || !payload?.length) {
                                return null;
                            }

                            return (
                                <div className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)]/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
                                    <div className="mb-1.5 font-semibold text-[var(--dashboard-heading)]">
                                        {label}
                                    </div>
                                    <div className="space-y-1">
                                        {payload.map((entry) => (
                                            <div
                                                key={String(entry.dataKey)}
                                                className="flex items-center justify-between gap-4"
                                            >
                                                <span className="flex items-center gap-1.5 text-[var(--dashboard-muted)]">
                                                    <span
                                                        className="size-2 rounded-full"
                                                        style={{
                                                            backgroundColor:
                                                                entry.color,
                                                        }}
                                                    />
                                                    {entry.name}
                                                </span>
                                                <span className="dashboard-tabular font-semibold text-[var(--dashboard-heading)]">
                                                    {valuePrefix}
                                                    {Number(
                                                        entry.value ?? 0,
                                                    ).toLocaleString('en-IN')}
                                                    {valueSuffix}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        }}
                    />
                    {bars.map((bar) => (
                        <Bar
                            key={bar.key}
                            dataKey={bar.key}
                            name={bar.label}
                            fill={bar.color}
                            radius={[6, 6, 0, 0]}
                            maxBarSize={26}
                            animationDuration={650}
                        />
                    ))}
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function SegmentedDonutChart({
    segments,
    centerValue,
    centerLabel,
    size = 160,
}: {
    segments: Array<{
        label: string;
        value: number;
        color: string;
    }>;
    centerValue: string;
    centerLabel: string;
    size?: number;
}) {
    const total = segments.reduce(
        (acc, seg) => acc + Math.max(0, seg.value),
        0,
    );
    const chartData =
        total > 0
            ? segments.filter((s) => s.value > 0)
            : [{ label: 'No Data', value: 1, color: 'var(--dashboard-line)' }];

    return (
        <div
            className="relative flex shrink-0 items-center justify-center"
            style={{ width: size, height: size }}
        >
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={chartData}
                        dataKey="value"
                        nameKey="label"
                        cx="50%"
                        cy="50%"
                        innerRadius="70%"
                        outerRadius="92%"
                        paddingAngle={total > 0 ? 3 : 0}
                        stroke="none"
                        cornerRadius={6}
                        animationDuration={700}
                    >
                        {chartData.map((seg) => (
                            <Cell key={seg.label} fill={seg.color} />
                        ))}
                    </Pie>
                    {total > 0 && (
                        <Tooltip
                            content={({ active, payload }) => {
                                if (!active || !payload?.length) {
                                    return null;
                                }

                                const item = payload[0];

                                return (
                                    <div className="rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)]/95 px-2.5 py-1.5 text-xs shadow-lg backdrop-blur-md">
                                        <span className="font-medium text-[var(--dashboard-muted)]">
                                            {item.name}:{' '}
                                        </span>
                                        <span className="dashboard-tabular font-semibold text-[var(--dashboard-heading)]">
                                            {Number(
                                                item.value ?? 0,
                                            ).toLocaleString('en-IN')}
                                        </span>
                                    </div>
                                );
                            }}
                        />
                    )}
                </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="dashboard-display dashboard-tabular text-xl font-bold tracking-tight text-[var(--dashboard-heading)]">
                    {centerValue}
                </span>
                <span className="text-[10px] font-semibold tracking-wider text-[var(--dashboard-muted)] uppercase">
                    {centerLabel}
                </span>
            </div>
        </div>
    );
}
