import DashboardCard from '@/Components/DashboardCard';
import AdminLayout from '@/Layouts/AdminLayout';
import React from 'react';

type AdminDashboardProps = {
    totalTenants: number;
    activeSubscriptions: number;
    plans: { name: string; slug: string; price: string }[];
    planTotals: Record<string, number>;
};

export default function AdminDashboard({ totalTenants, activeSubscriptions, plans, planTotals }: AdminDashboardProps) {
    return (
        <div className="row g-4">
            <div className="col-md-4">
                <DashboardCard label="Schools" value={totalTenants} helper="Active tenants" />
            </div>
            <div className="col-md-4">
                <DashboardCard label="Subscriptions" value={activeSubscriptions} helper="Live plans" />
            </div>
            <div className="col-md-4">
                <DashboardCard label="Plans" value={plans.length} helper="Available plans" variant="secondary" />
            </div>
            <div className="col-12">
                <div className="card shadow-sm border-0">
                    <div className="card-body">
                        <h5 className="card-title">Plan usage</h5>
                        <div className="row g-3">
                            {plans.map((plan) => (
                                <div key={plan.slug} className="col-md-4">
                                    <div className="border rounded-3 p-3 h-100">
                                        <p className="text-muted mb-1">{plan.name}</p>
                                        <h3 className="mb-0">{planTotals[plan.slug] ?? 0}</h3>
                                        <small className="text-muted">${plan.price} / month</small>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

AdminDashboard.layout = (page: React.ReactNode) => <AdminLayout>{page}</AdminLayout>;
