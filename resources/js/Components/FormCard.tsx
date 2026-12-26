import React from 'react';

type FormCardProps = {
    title: string;
    description?: string;
    actions?: React.ReactNode;
    children: React.ReactNode;
};

export default function FormCard({
    title,
    description,
    actions,
    children,
}: FormCardProps) {
    return (
        <div className="dashboard-animate-in dashboard-3d-card relative mb-6 overflow-hidden rounded-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 px-5 py-4 sm:px-6">
                <div>
                    <div className="flex items-center gap-2.5">
                        <span className="brand-gradient-bg inline-block size-2 rounded-full" />
                        <h5 className="dashboard-display mb-0 text-base font-semibold tracking-tight text-[var(--dashboard-heading)]">
                            {title}
                        </h5>
                    </div>
                    {description && (
                        <p className="mt-1 mb-0 max-w-3xl text-xs leading-5 text-[var(--dashboard-muted)] sm:text-sm">
                            {description}
                        </p>
                    )}
                </div>
                {actions && (
                    <div className="flex items-center gap-2">{actions}</div>
                )}
            </div>
            <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
        </div>
    );
}
