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
        <div className="mb-4 overflow-hidden rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.97),rgba(246,240,255,0.92))] shadow-[var(--dashboard-shadow)] dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.98),rgba(19,31,51,0.94))]">
            <div className="border-b border-[var(--dashboard-line)]/80 px-5 py-4 sm:px-6">
                <h5 className="mb-0 text-lg font-semibold text-[var(--dashboard-heading)]">
                    {title}
                </h5>
                {description && (
                    <p className="mt-2 mb-0 text-sm text-[var(--dashboard-muted)]">
                        {description}
                    </p>
                )}
            </div>
            <div className="px-5 py-5 sm:px-6">{children}</div>
        </div>
    );
}
