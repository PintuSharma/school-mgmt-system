import React from 'react';

type FormCardProps = {
    title: string;
    description?: string;
    children: React.ReactNode;
};

export default function FormCard({
    title,
    description,
    children,
}: FormCardProps) {
    return (
        <div className="dashboard-animate-in dashboard-3d-card relative mb-6 overflow-hidden rounded-2xl">
            <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[var(--dashboard-accent-start)]/45 to-transparent" />
            <div className="border-b border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-5 py-4 sm:px-6 sm:py-5">
                <div className="flex items-center gap-2.5">
                    <span className="brand-gradient-bg dashboard-3d-icon inline-block size-2.5 rounded-full" />
                    <h5 className="dashboard-display mb-0 text-base font-semibold tracking-tight text-[var(--dashboard-heading)] sm:text-lg">
                        {title}
                    </h5>
                </div>
                {description && (
                    <p className="mt-1.5 mb-0 max-w-3xl text-xs leading-5 text-[var(--dashboard-muted)] sm:text-sm">
                        {description}
                    </p>
                )}
            </div>
            <div className="px-5 py-5 sm:px-6 sm:py-6">{children}</div>
        </div>
    );
}
