import clsx from 'clsx';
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
                'rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] ring-1 ring-white/30',
                className,
            )}
        >
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-lg font-semibold text-[var(--dashboard-heading)]">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                            {subtitle}
                        </p>
                    )}
                </div>
                {action}
            </div>
            <div className="mt-5">{children}</div>
        </section>
    );
}

export function MetricCard({
    label,
    value,
    helper,
    accent,
    trend,
}: {
    label: string;
    value: React.ReactNode;
    helper: string;
    accent: string;
    trend?: string;
}) {
    return (
        <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-card)] p-5 shadow-[0_18px_50px_rgba(15,23,42,0.08)] ring-1 ring-white/30 transition-transform duration-200 hover:-translate-y-0.5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <div className="text-xs font-semibold tracking-[0.24em] text-[var(--dashboard-muted)] uppercase">
                        {label}
                    </div>
                    <div className="mt-4 text-3xl font-semibold text-[var(--dashboard-heading)]">
                        {value}
                    </div>
                </div>
                <div className="relative h-12 w-12 rounded-2xl">
                    <div
                        className={clsx(
                            'absolute inset-0 rounded-2xl opacity-90 shadow-lg',
                            accent,
                        )}
                    />
                    <div className="absolute inset-[6px] rounded-[14px] border border-white/30 bg-white/10" />
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                <span className="text-[var(--dashboard-muted)]">{helper}</span>
                {trend && (
                    <span className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1 font-medium text-[var(--dashboard-heading)]">
                        {trend}
                    </span>
                )}
            </div>
        </div>
    );
}

export function MiniBarChart({
    values,
    barsClassName,
}: {
    values: number[];
    barsClassName: string;
}) {
    const max = Math.max(...values, 1);

    return (
        <div className="flex h-52 items-end gap-3 rounded-[26px] bg-[var(--dashboard-chip)]/70 p-4">
            {values.map((value, index) => (
                <div
                    key={`${value}-${index}`}
                    className="flex flex-1 flex-col items-center gap-2"
                >
                    <div
                        className={clsx(
                            'w-full rounded-t-[22px] shadow-[0_10px_30px_rgba(15,23,42,0.16)] transition-all',
                            barsClassName,
                        )}
                        style={{ height: `${(value / max) * 100}%` }}
                    />
                    <span className="text-xs text-[var(--dashboard-muted)]">
                        W{index + 1}
                    </span>
                </div>
            ))}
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
                <div key={item.label}>
                    <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-[var(--dashboard-heading)]">
                            {item.label}
                        </span>
                        <span className="text-[var(--dashboard-muted)]">
                            {item.value}
                        </span>
                    </div>
                    <div className="h-3 rounded-full bg-[var(--dashboard-chip)]">
                        <div
                            className={clsx(
                                'h-3 rounded-full',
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
