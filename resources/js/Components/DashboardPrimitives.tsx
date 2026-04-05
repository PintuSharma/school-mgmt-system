import clsx from 'clsx';
import { ArrowUpRight, LucideIcon } from 'lucide-react';
import React from 'react';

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
                'relative overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.94),rgba(255,255,255,0.88))] p-5 shadow-[var(--dashboard-shadow)] backdrop-blur xl:p-6 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.94),rgba(19,31,51,0.92))]',
                className,
            )}
        >
            <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/25" />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h2 className="text-xs font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--dashboard-muted)]">
                            {subtitle}
                        </p>
                    )}
                </div>
                {action && <div className="w-full sm:w-auto">{action}</div>}
            </div>
            <div className="mt-6">{children}</div>
        </section>
    );
}

export function FilterTabs({
    items,
    active,
}: {
    items: string[];
    active: string;
}) {
    return (
        <div className="inline-flex w-full flex-wrap gap-2 rounded-[16px] border border-[var(--dashboard-line)] bg-white/75 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] sm:w-auto dark:bg-white/5">
            {items.map((item) => (
                <button
                    key={item}
                    type="button"
                    className={clsx(
                        'flex-1 rounded-[12px] px-4 py-2 text-center text-xs font-semibold tracking-[0.08em] transition sm:flex-none',
                        item === active
                            ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)] shadow-lg shadow-violet-500/20'
                            : 'text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-chip)]',
                    )}
                >
                    {item}
                </button>
            ))}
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
    accent: string;
    trend?: string;
    sparkValues?: number[];
    icon?: LucideIcon;
}) {
    const bars = sparkValues ?? [30, 45, 42, 60, 54, 72];
    const max = Math.max(...bars, 1);

    return (
        <div className="group relative overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(248,244,255,0.9))] p-5 shadow-[var(--dashboard-shadow)] transition-transform duration-300 hover:-translate-y-1 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(18,28,46,0.94))]">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-white/0 via-white/90 to-white/0 dark:via-white/20" />
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-bold tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                        {label}
                    </div>
                    <div className="mt-3 text-[30px] leading-none font-semibold tracking-[-0.03em] text-[var(--dashboard-heading)] sm:text-[34px]">
                        {value}
                    </div>
                    <p className="mt-3 max-w-[18rem] text-sm leading-6 text-[var(--dashboard-muted)]">
                        {helper}
                    </p>
                </div>
                <div
                    className={clsx(
                        'flex size-13 shrink-0 items-center justify-center rounded-[18px] text-white shadow-lg',
                        accent,
                    )}
                >
                    {Icon ? (
                        <Icon className="size-5" />
                    ) : (
                        <div className="size-4 rounded-full border-2 border-white/70" />
                    )}
                </div>
            </div>

            <div className="mt-6 flex h-11 items-end gap-1.5">
                {bars.map((bar, index) => (
                    <div
                        key={`${label}-${index}`}
                        className="flex-1 rounded-full bg-[var(--dashboard-chip)]/90"
                    >
                        <div
                            className={clsx('w-full rounded-full', accent)}
                            style={{
                                height: `${Math.max(20, (bar / max) * 100)}%`,
                            }}
                        />
                    </div>
                ))}
            </div>

            {trend && (
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--dashboard-line)] pt-4 text-xs font-semibold text-[var(--dashboard-muted)]">
                    <span>{trend}</span>
                    <ArrowUpRight className="size-4 text-[var(--dashboard-heading)]" />
                </div>
            )}
        </div>
    );
}

function buildLinePath(values: number[], width: number, height: number) {
    if (values.length === 0) return '';

    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = Math.max(max - min, 1);
    const step = width / Math.max(values.length - 1, 1);

    const points = values.map((value, index) => {
        const x = index * step;
        const y = height - ((value - min) / range) * (height - 18) - 9;
        return { x, y };
    });

    return points.reduce((path, point, index, arr) => {
        if (index === 0) {
            return `M ${point.x} ${point.y}`;
        }

        const prev = arr[index - 1];
        const midX = (prev.x + point.x) / 2;

        return `${path} C ${midX} ${prev.y}, ${midX} ${point.y}, ${point.x} ${point.y}`;
    }, '');
}

export function LineTrendChart({
    values,
    labels,
    stroke = '#6d28d9',
}: {
    values: number[];
    labels: string[];
    stroke?: string;
}) {
    const width = 560;
    const height = 240;
    const path = buildLinePath(values, width, height);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = Math.max(max - min, 1);
    const step = width / Math.max(values.length - 1, 1);

    const points = values.map((value, index) => ({
        x: index * step,
        y: height - ((value - min) / range) * (height - 18) - 9,
    }));

    return (
        <div>
            <div className="relative h-[240px] overflow-hidden rounded-[22px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(244,238,255,0.92))] px-3 py-5 sm:h-[300px] sm:px-5 dark:bg-[linear-gradient(180deg,rgba(20,31,51,0.98),rgba(16,26,44,0.94))]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.7),transparent_30%)] dark:bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.18),transparent_28%)]" />
                <div className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--dashboard-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--dashboard-line)_1px,transparent_1px)] [background-size:20%_100%,100%_25%] opacity-100" />
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="relative h-full w-full overflow-visible"
                >
                    <defs>
                        <linearGradient
                            id="dashboardLineArea"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop
                                offset="0%"
                                stopColor={stroke}
                                stopOpacity="0.28"
                            />
                            <stop
                                offset="100%"
                                stopColor={stroke}
                                stopOpacity="0"
                            />
                        </linearGradient>
                    </defs>
                    <path
                        d={`${path} L ${width} ${height} L 0 ${height} Z`}
                        fill="url(#dashboardLineArea)"
                    />
                    <path
                        d={path}
                        fill="none"
                        stroke={stroke}
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                    {points.map((point, index) => (
                        <g key={`${labels[index]}-${values[index]}`}>
                            <circle
                                cx={point.x}
                                cy={point.y}
                                r="8"
                                fill="white"
                                fillOpacity="0.9"
                            />
                            <circle
                                cx={point.x}
                                cy={point.y}
                                r="6"
                                fill="white"
                                stroke={stroke}
                                strokeWidth="3"
                            />
                            <circle
                                cx={point.x}
                                cy={point.y}
                                r="2.5"
                                fill={stroke}
                            />
                        </g>
                    ))}
                </svg>
            </div>
            <div
                className="mt-4 grid gap-2 text-center text-[10px] font-semibold tracking-[0.14em] text-[var(--dashboard-muted)] sm:text-xs"
                style={{
                    gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))`,
                }}
            >
                {labels.map((label) => (
                    <span key={label}>{label}</span>
                ))}
            </div>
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
        toneClassName: string;
    }[];
}) {
    return (
        <div className="space-y-4">
            {items.map((item) => (
                <div
                    key={item.label}
                    className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-4 sm:px-5"
                >
                    <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <span className="font-semibold text-[var(--dashboard-heading)]">
                            {item.label}
                        </span>
                        <span className="text-[var(--dashboard-muted)]">
                            {item.value}
                        </span>
                    </div>
                    <div className="mt-4 h-2.5 rounded-full bg-white/80 dark:bg-white/10">
                        <div
                            className={clsx(
                                'h-2.5 rounded-full',
                                item.toneClassName,
                            )}
                            style={{ width: `${item.percent}%` }}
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
        <div className="space-y-4">
            {items.map((item) => (
                <div
                    key={item.title}
                    className="flex items-start justify-between gap-4 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-4"
                >
                    <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-[var(--dashboard-heading)]">
                            {item.title}
                        </div>
                        <div className="mt-1.5 text-xs leading-5 text-[var(--dashboard-muted)]">
                            {item.subtitle}
                        </div>
                        {item.avatars && item.avatars.length > 0 && (
                            <div className="mt-3 flex -space-x-2">
                                {item.avatars.map((avatar) => (
                                    <span
                                        key={`${item.title}-${avatar}`}
                                        className="inline-flex size-8 items-center justify-center rounded-full border-2 border-white bg-sky-100 text-[10px] font-bold text-sky-700 shadow-sm dark:border-[var(--dashboard-card)] dark:bg-sky-500/20 dark:text-sky-200"
                                    >
                                        {avatar}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="shrink-0 text-right text-sm font-semibold text-[var(--dashboard-heading)]">
                        {item.value}
                    </div>
                </div>
            ))}
        </div>
    );
}
