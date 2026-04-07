import AdminLayout from '@/Layouts/AdminLayout';
import { router, useForm } from '@inertiajs/react';
import React from 'react';

type SchoolSummary = {
    school_key: string;
    school_name: string;
    school_domain: string | null;
    transaction_count: number;
    paid_total: string;
    refunded_total: string;
};

type Transaction = {
    id: number;
    uuid: string;
    school_name: string;
    school_domain: string | null;
    tenant_id: string | null;
    subject_name: string;
    amount: string;
    currency: string;
    status: string;
    refund_status: string;
    purchaser_name: string | null;
    purchaser_email: string | null;
    gateway_payment_id: string | null;
    paid_at: string | null;
    refunded_at: string | null;
    refund_reason: string | null;
    created_at: string | null;
};

type Props = {
    schoolSummaries: SchoolSummary[];
    transactions: Transaction[];
    selectedSchool: string | null;
};

export default function AdminReportTransactions({
    schoolSummaries,
    transactions,
    selectedSchool,
}: Props) {
    return (
        <div className="space-y-6">
            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#1f2937_0%,#0f766e_55%,#0ea5e9_120%)] px-6 py-7 text-white shadow-[0_28px_60px_rgba(15,118,110,0.25)]">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase">
                            Reports / Transactions
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                            School-wise transaction history with refund control
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80">
                            Review every payment school by school and trigger refunds
                            when a school asks for money back.
                        </p>
                    </div>
                    <a
                        href="/admin/reports"
                        className="inline-flex items-center justify-center rounded-[16px] border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white no-underline"
                    >
                        Back to reports
                    </a>
                </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-[360px_minmax(0,1fr)]">
                <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Schools
                    </div>
                    <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                        Payment groups
                    </h2>

                    <div className="mt-5 space-y-3">
                        <button
                            type="button"
                            onClick={() => router.get('/admin/reports/transactions')}
                            className={`w-full rounded-[18px] border px-4 py-3 text-left ${
                                !selectedSchool
                                    ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                                    : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 text-[var(--dashboard-heading)]'
                            }`}
                        >
                            <div className="text-sm font-semibold">All schools</div>
                            <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                {schoolSummaries.reduce(
                                    (sum, school) => sum + school.transaction_count,
                                    0,
                                )}{' '}
                                transactions
                            </div>
                        </button>

                        {schoolSummaries.map((school) => (
                            <button
                                key={school.school_key}
                                type="button"
                                onClick={() =>
                                    router.get('/admin/reports/transactions', {
                                        school: school.school_key,
                                    })
                                }
                                className={`w-full rounded-[18px] border px-4 py-3 text-left ${
                                    selectedSchool === school.school_key
                                        ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                                        : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 text-[var(--dashboard-heading)]'
                                }`}
                            >
                                <div className="text-sm font-semibold">
                                    {school.school_name}
                                </div>
                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                    {school.school_domain ?? 'No domain'}
                                </div>
                                <div className="mt-2 flex items-center justify-between gap-3 text-xs text-[var(--dashboard-muted)]">
                                    <span>{school.transaction_count} payments</span>
                                    <span>Paid {school.paid_total}</span>
                                </div>
                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                    Refunded {school.refunded_total}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                    <div className="flex items-end justify-between gap-3">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Transactions
                            </div>
                            <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                                {selectedSchool ? 'Filtered school ledger' : 'All schools ledger'}
                            </h2>
                        </div>
                        <div className="text-sm text-[var(--dashboard-muted)]">
                            {transactions.length} records
                        </div>
                    </div>

                    <div className="mt-5 space-y-4">
                        {transactions.map((transaction) => (
                            <TransactionCard
                                key={transaction.id}
                                transaction={transaction}
                            />
                        ))}

                        {transactions.length === 0 ? (
                            <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] px-4 py-8 text-center text-sm text-[var(--dashboard-muted)]">
                                No transactions matched this school filter.
                            </div>
                        ) : null}
                    </div>
                </div>
            </section>
        </div>
    );
}

function TransactionCard({ transaction }: { transaction: Transaction }) {
    const form = useForm({
        refund_reason: '',
    });

    const canRefund =
        transaction.status === 'paid' &&
        transaction.refund_status !== 'refunded' &&
        Boolean(transaction.gateway_payment_id);

    return (
        <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 p-4">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                <div className="space-y-2">
                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                        {transaction.school_name}
                    </div>
                    <div className="text-xs text-[var(--dashboard-muted)]">
                        {transaction.school_domain ?? 'No domain assigned'}
                    </div>
                    <div className="text-sm text-[var(--dashboard-heading)]">
                        {transaction.subject_name}
                    </div>
                    <div className="text-xs text-[var(--dashboard-muted)]">
                        Buyer: {transaction.purchaser_name ?? 'Unknown'} /{' '}
                        {transaction.purchaser_email ?? 'No email'}
                    </div>
                    <div className="text-xs text-[var(--dashboard-muted)]">
                        Payment ID: {transaction.gateway_payment_id ?? 'Missing'}
                    </div>
                    <div className="text-xs text-[var(--dashboard-muted)]">
                        Paid: {transaction.paid_at ?? 'Pending'} | Refunded:{' '}
                        {transaction.refunded_at ?? 'No'}
                    </div>
                    {transaction.refund_reason ? (
                        <div className="text-xs text-amber-700 dark:text-amber-300">
                            Refund reason: {transaction.refund_reason}
                        </div>
                    ) : null}
                </div>

                <div className="w-full max-w-sm space-y-3">
                    <div className="flex items-center justify-between rounded-[16px] border border-[var(--dashboard-line)] bg-white/75 px-4 py-3 dark:bg-white/5">
                        <span className="text-sm text-[var(--dashboard-muted)]">
                            Amount
                        </span>
                        <span className="text-sm font-semibold text-[var(--dashboard-heading)]">
                            {transaction.currency} {transaction.amount}
                        </span>
                    </div>
                    <div className="flex items-center justify-between rounded-[16px] border border-[var(--dashboard-line)] bg-white/75 px-4 py-3 dark:bg-white/5">
                        <span className="text-sm text-[var(--dashboard-muted)]">
                            Status
                        </span>
                        <span className="text-sm font-semibold text-[var(--dashboard-heading)]">
                            {transaction.status} / {transaction.refund_status}
                        </span>
                    </div>

                    {canRefund ? (
                        <form
                            className="space-y-3"
                            onSubmit={(event) => {
                                event.preventDefault();

                                const reason =
                                    form.data.refund_reason ||
                                    prompt('Refund reason') ||
                                    '';

                                if (!reason) {
                                    return;
                                }

                                form.setData('refund_reason', reason);

                                router.post(
                                    `/admin/reports/transactions/${transaction.id}/refund`,
                                    {
                                        refund_reason: reason,
                                    },
                                    {
                                        preserveScroll: true,
                                        onSuccess: () => form.reset(),
                                    },
                                );
                            }}
                        >
                            <input
                                value={form.data.refund_reason}
                                onChange={(event) =>
                                    form.setData(
                                        'refund_reason',
                                        event.target.value,
                                    )
                                }
                                placeholder="Refund reason"
                                className="block w-full rounded-[14px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5"
                            />
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex w-full items-center justify-center rounded-[14px] bg-rose-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                            >
                                {form.processing ? 'Refunding...' : 'Refund payment'}
                            </button>
                        </form>
                    ) : (
                        <div className="rounded-[14px] border border-[var(--dashboard-line)] bg-white/65 px-4 py-3 text-sm text-[var(--dashboard-muted)] dark:bg-white/5">
                            {transaction.refund_status === 'refunded'
                                ? 'Refund completed.'
                                : 'Refund not available for this transaction.'}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

AdminReportTransactions.layout = (page: React.ReactNode) => (
    <AdminLayout title="Transaction History">{page}</AdminLayout>
);
