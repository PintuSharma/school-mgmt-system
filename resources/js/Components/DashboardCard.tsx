import React from 'react';

type DashboardCardProps = {
    label: string;
    value: React.ReactNode;
    helper?: string;
    variant?: 'primary' | 'secondary';
};

export default function DashboardCard({
    label,
    value,
    helper,
    variant = 'primary',
}: DashboardCardProps) {
    return (
        <div className="card border-0 shadow-sm">
            <div className="card-body">
                <small className="text-uppercase text-muted">{label}</small>
                <h3
                    className={
                        variant === 'primary'
                            ? 'text-primary'
                            : 'text-secondary'
                    }
                >
                    {value}
                </h3>
                {helper && <p className="mb-0 text-muted">{helper}</p>}
            </div>
        </div>
    );
}
