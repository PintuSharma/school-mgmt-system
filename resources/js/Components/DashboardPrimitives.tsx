import clsx from 'clsx';
import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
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
                'dashboard-animate-in relative overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-5 shadow-[var(--dashboard-shadow)] transition-shadow duration-300 xl:p-6',
                className,
            )}
        >
            <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/30 to-transparent" />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h2 className="dashboard-display text-sm font-semibold tracking-tight text-[var(--dashboard-heading)] sm:text-base">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="mt-1 max-w-2xl text-xs leading-5 text-[var(--dashboard-muted)] sm:text-sm">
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
        <div className="inline-flex w-full items-center gap-1 rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/75 p-1 sm:w-auto">
            {items.map((item) => {
                const isActive = item === active;

                return (
                    <button
                        key={item}
                        type="button"
                        onClick={() => onChange?.(item)}
                        className={clsx(
                            'flex-1 rounded-lg px-3 py-1.5 text-center text-xs font-semibold transition-all duration-200 sm:flex-none',
                            isActive
                                ? 'bg-[var(--dashboard-card)] text-[var(--dashboard-heading)] shadow-xs ring-1 ring-[var(--dashboard-line)]'
                                : 'text-[var(--dashboard-muted)] hover:text-[var(--dashboard-heading)]',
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
    accent: string;
    trend?: string;
    sparkValues?: number[];
    icon?: LucideIcon;
}) {
    const bars = sparkValues ?? [32, 46, 42, 62, 56, 78];
    const max = Math.max(...bars, 1);

    return (
        <div className="dashboard-animate-in group relative overflow-hidden rounded-2xl border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-5 shadow-[var(--dashboard-shadow)] transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400/30">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-orange-500/0 via-orange-500/50 to-indigo-500/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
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
                        'flex size-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-transform duration-300 group-hover:scale-105',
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

            <div className="mt-5 flex h-9 items-end gap-1.5">
                {bars.map((bar, index) => (
                    <div
                        key={`${label}-${index}`}
                        className="flex h-full flex-1 items-end rounded-full bg-[var(--dashboard-chip)]/80 p-0.5"
                    >
                        <div
                            className={clsx(
                                'w-full rounded-full opacity-85 transition-all duration-300 group-hover:opacity-100',
                                accent,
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

function buildLinePath(values: number[], width: number, height: number) {
    if (values.length === 0) {
        return '';
    }

    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = Math.max(max - min, 1);
    const step = width / Math.max(values.length - 1, 1);

    const points = values.map((value, index) => {
        const x = index * step;
        const y = height - ((value - min) / range) * (height - 28) - 14;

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
    stroke = '#f97316',
    secondaryStroke = '#ec4899',
    unit = '',
}: {
    values: number[];
    labels: string[];
    stroke?: string;
    secondaryStroke?: string;
    unit?: string;
}) {
    const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
    const gradientId = React.useId().replace(/:/g, '');
    const strokeGradientId = `${gradientId}-stroke`;
    const areaGradientId = `${gradientId}-area`;

    const width = 560;
    const height = 220;
    const path = buildLinePath(values, width, height);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = Math.max(max - min, 1);
    const step = width / Math.max(values.length - 1, 1);

    const points = values.map((value, index) => ({
        x: index * step,
        y: height - ((value - min) / range) * (height - 28) - 14,
        value,
        label: labels[index] ?? '',
    }));

    const activePoint = activeIndex !== null ? points[activeIndex] : null;
    const yTicks = [max, Math.round((max + min) / 2), min];

    return (
        <div>
            <div className="relative h-[230px] overflow-hidden rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 pt-6 pb-4 sm:h-[265px] sm:px-6">
                <div className="pointer-events-none absolute inset-x-6 top-6 bottom-4 flex flex-col justify-between">
                    {yTicks.map((tick, idx) => (
                        <div
                            key={`${tick}-${idx}`}
                            className="flex items-center gap-2"
                        >
                            <span className="dashboard-tabular w-9 text-[10px] font-medium text-[var(--dashboard-muted)]">
                                {tick}
                                {unit}
                            </span>
                            <div className="h-px flex-1 border-b border-dashed border-[var(--dashboard-line)]" />
                        </div>
                    ))}
                </div>

                {activePoint && (
                    <div
                        className="pointer-events-none absolute top-3 z-10 -translate-x-1/2 rounded-lg border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] px-2.5 py-1 text-xs font-semibold text-[var(--dashboard-heading)] shadow-md"
                        style={{
                            left: `calc(${(activePoint.x / width) * 100}% )`,
                        }}
                    >
                        <span className="text-[var(--dashboard-muted)]">
                            {activePoint.label}:{' '}
                        </span>
                        <span className="dashboard-tabular">
                            {activePoint.value}
                            {unit}
                        </span>
                    </div>
                )}

                <div className="relative h-full pl-9">
                    <svg
                        viewBox={`0 0 ${width} ${height}`}
                        className="h-full w-full overflow-visible"
                        preserveAspectRatio="none"
                    >
                        <defs>
                            <linearGradient
                                id={strokeGradientId}
                                x1="0"
                                y1="0"
                                x2="1"
                                y2="0"
                            >
                                <stop offset="0%" stopColor={stroke} />
                                <stop
                                    offset="100%"
                                    stopColor={secondaryStroke}
                                />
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
                                    stopColor={stroke}
                                    stopOpacity="0.24"
                                />
                                <stop
                                    offset="100%"
                                    stopColor={secondaryStroke}
                                    stopOpacity="0"
                                />
                            </linearGradient>
                        </defs>

                        {path && (
                            <>
                                <path
                                    d={`${path} L ${width} ${height} L 0 ${height} Z`}
                                    fill={`url(#${areaGradientId})`}
                                />
                                <path
                                    d={path}
                                    fill="none"
                                    stroke={`url(#${strokeGradientId})`}
                                    strokeWidth="3"
                                    strokeLinecap="round"
                                />
                            </>
                        )}

                        {activePoint && (
                            <line
                                x1={activePoint.x}
                                y1={0}
                                x2={activePoint.x}
                                y2={height}
                                stroke={stroke}
                                strokeOpacity="0.35"
                                strokeWidth="1.5"
                                strokeDasharray="4 4"
                            />
                        )}

                        {points.map((point, index) => {
                            const isHovered = activeIndex === index;

                            return (
                                <g
                                    key={`${point.label}-${index}`}
                                    className="cursor-pointer"
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onMouseLeave={() => setActiveIndex(null)}
                                >
                                    <circle
                                        cx={point.x}
                                        cy={point.y}
                                        r="16"
                                        fill="transparent"
                                    />
                                    {isHovered && (
                                        <circle
                                            cx={point.x}
                                            cy={point.y}
                                            r="9"
                                            fill={stroke}
                                            fillOpacity="0.18"
                                        />
                                    )}
                                    <circle
                                        cx={point.x}
                                        cy={point.y}
                                        r={isHovered ? '5.5' : '4'}
                                        fill="var(--dashboard-card)"
                                        stroke={stroke}
                                        strokeWidth="2.5"
                                    />
                                </g>
                            );
                        })}
                    </svg>
                </div>
            </div>
            <div
                className="mt-3 grid gap-2 pl-9 text-center text-[11px] font-medium text-[var(--dashboard-muted)]"
                style={{
                    gridTemplateColumns: `repeat(${Math.max(labels.length, 1)}, minmax(0, 1fr))`,
                }}
            >
                {labels.map((label, idx) => (
                    <span
                        key={`${label}-${idx}`}
                        className={clsx(
                            'transition-colors',
                            activeIndex === idx &&
                                'font-semibold text-[var(--dashboard-heading)]',
                        )}
                    >
                        {label}
                    </span>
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
        <div className="space-y-3.5">
            {items.map((item) => (
                <div
                    key={item.label}
                    className="rounded-xl border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-4 py-3.5 transition-colors hover:bg-[var(--dashboard-chip)]/70"
                >
                    <div className="flex flex-col gap-1 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                        <span className="font-medium text-[var(--dashboard-heading)]">
                            {item.label}
                        </span>
                        <span className="dashboard-tabular text-xs font-semibold text-[var(--dashboard-muted)]">
                            {item.value}
                        </span>
                    </div>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--dashboard-line)]">
                        <div
                            className={clsx(
                                'h-full rounded-full transition-all duration-500 ease-out',
                                item.toneClassName,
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
                                        className="inline-flex size-6 items-center justify-center rounded-full border-2 border-[var(--dashboard-card)] bg-gradient-to-br from-orange-500/15 to-rose-500/15 text-[9px] font-bold text-[var(--dashboard-heading)]"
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
