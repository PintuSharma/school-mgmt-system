import AdminLayout from '@/Layouts/AdminLayout';
import { Link, useForm } from '@inertiajs/react';
import React from 'react';

type Product = {
    id: number;
    code: string;
    name: string;
    description: string | null;
    price: string;
    currency: string;
    is_active: boolean;
    settings: Record<string, string>;
};

type Transaction = {
    id: number;
    uuid: string;
    purpose_type: string;
    purpose_reference: string | null;
    subject_name: string;
    status: string;
    fulfillment_status: string;
    amount: string;
    currency: string;
    gateway: string;
    tenant_name: string | null;
    tenant_domain: string | null;
    school_name: string | null;
    plan_name: string | null;
    product_name: string | null;
    purchaser_name: string | null;
    purchaser_email: string | null;
    gateway_order_id: string | null;
    gateway_payment_id: string | null;
    paid_at: string | null;
    fulfilled_at: string | null;
    created_at: string | null;
    fulfillment_error: string | null;
};

type Props = {
    products: Product[];
    transactions: Transaction[];
    gateway: {
        name: string;
        configured: boolean;
        supports: string[];
    };
};

export default function AdminPaymentsIndex({
    products,
    transactions,
    gateway,
}: Props) {
    return (
        <div className="space-y-6">
            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#123b65_0%,#0f766e_54%,#f59e0b_120%)] px-6 py-7 text-white shadow-[0_28px_60px_rgba(15,118,110,0.28)]">
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_320px]">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase">
                            Common Payment System
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                            Shared checkout for paid modules and school plan purchases
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/80">
                            Keep module pricing separate from subscription plans,
                            launch school websites from paid plan purchases, and
                            monitor every payment from one superadmin console.
                        </p>
                    </div>
                    <div className="rounded-[24px] border border-white/15 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/65 uppercase">
                            Gateway
                        </div>
                        <div className="mt-2 text-2xl font-semibold">
                            {gateway.name}
                        </div>
                        <div className="mt-2 text-sm text-white/80">
                            {gateway.configured
                                ? 'Live credentials detected in environment configuration.'
                                : 'Credentials are missing. Add Razorpay keys in the environment before collecting payments.'}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                            {gateway.supports.map((method) => (
                                <span
                                    key={method}
                                    className="rounded-full border border-white/15 bg-black/10 px-3 py-1 text-xs font-semibold text-white/90"
                                >
                                    {method}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.35fr)]">
                <div className="space-y-4">
                    {products.map((product) => (
                        <ProductEditor key={product.id} product={product} />
                    ))}
                </div>

                <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Payment History
                            </div>
                            <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                                Recent transactions
                            </h2>
                        </div>
                        <div className="text-sm text-[var(--dashboard-muted)]">
                            {transactions.length} records loaded
                        </div>
                    </div>

                    <div className="mt-5 overflow-x-auto rounded-[22px] border border-[var(--dashboard-line)]">
                        <table className="min-w-full divide-y divide-[var(--dashboard-line)] text-sm">
                            <thead className="bg-[var(--dashboard-chip)]/70">
                                <tr className="text-left text-[var(--dashboard-muted)]">
                                    <th className="px-4 py-3 font-semibold">Order</th>
                                    <th className="px-4 py-3 font-semibold">Buyer</th>
                                    <th className="px-4 py-3 font-semibold">Context</th>
                                    <th className="px-4 py-3 font-semibold">Amount</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                    <th className="px-4 py-3 font-semibold">Dates</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--dashboard-line)] bg-white/80 dark:bg-transparent">
                                {transactions.map((transaction) => (
                                    <tr key={transaction.id}>
                                        <td className="px-4 py-3 align-top">
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {transaction.subject_name}
                                            </div>
                                            <div className="text-xs text-[var(--dashboard-muted)]">
                                                {transaction.gateway_order_id || transaction.uuid}
                                            </div>
                                            {transaction.gateway_payment_id ? (
                                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                    Payment: {transaction.gateway_payment_id}
                                                </div>
                                            ) : null}
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {transaction.purchaser_name || transaction.tenant_name || 'Unknown'}
                                            </div>
                                            <div className="text-xs text-[var(--dashboard-muted)]">
                                                {transaction.purchaser_email || transaction.tenant_domain || 'No email'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <div className="font-semibold text-[var(--dashboard-heading)]">
                                                {transaction.product_name || transaction.plan_name || transaction.purpose_type}
                                            </div>
                                            <div className="text-xs text-[var(--dashboard-muted)]">
                                                {transaction.school_name || transaction.tenant_name || transaction.purpose_reference || 'Common checkout'}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 align-top font-semibold text-[var(--dashboard-heading)]">
                                            {transaction.currency} {transaction.amount}
                                        </td>
                                        <td className="px-4 py-3 align-top">
                                            <div className="inline-flex rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                                                {transaction.status}
                                            </div>
                                            <div className="mt-2 text-xs text-[var(--dashboard-muted)]">
                                                Fulfillment: {transaction.fulfillment_status}
                                            </div>
                                            {transaction.fulfillment_error ? (
                                                <div className="mt-2 text-xs text-rose-600 dark:text-rose-300">
                                                    {transaction.fulfillment_error}
                                                </div>
                                            ) : null}
                                        </td>
                                        <td className="px-4 py-3 align-top text-xs text-[var(--dashboard-muted)]">
                                            <div>Created: {transaction.created_at || 'NA'}</div>
                                            <div className="mt-1">Paid: {transaction.paid_at || 'Pending'}</div>
                                            <div className="mt-1">Fulfilled: {transaction.fulfilled_at || 'Pending'}</div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </section>
        </div>
    );
}

function ProductEditor({ product }: { product: Product }) {
    const form = useForm({
        name: product.name,
        description: product.description ?? '',
        price: product.price,
        currency: product.currency,
        is_active: product.is_active,
    });

    return (
        <div className="rounded-[26px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        {product.code}
                    </div>
                    <h2 className="mt-2 text-lg font-semibold text-[var(--dashboard-heading)]">
                        {product.name}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        {product.description}
                    </p>
                </div>
                <div className="rounded-full bg-[var(--dashboard-chip)] px-3 py-1 text-xs font-semibold text-[var(--dashboard-heading)]">
                    {product.settings.badge || 'Reusable product'}
                </div>
            </div>

            <form
                className="mt-5 grid gap-4"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.patch(`/admin/payments/products/${product.id}`);
                }}
            >
                <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                        Product name
                    </span>
                    <input
                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-emerald-500 dark:bg-white/5"
                        value={form.data.name}
                        onChange={(event) =>
                            form.setData('name', event.target.value)
                        }
                    />
                </label>
                <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                        Description
                    </span>
                    <textarea
                        className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-emerald-500 dark:bg-white/5"
                        rows={3}
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                    />
                </label>
                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Price
                        </span>
                        <input
                            className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-emerald-500 dark:bg-white/5"
                            type="number"
                            min="0"
                            step="0.01"
                            value={form.data.price}
                            onChange={(event) =>
                                form.setData('price', event.target.value)
                            }
                        />
                    </label>
                    <label className="block">
                        <span className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                            Currency
                        </span>
                        <input
                            className="block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm uppercase text-[var(--dashboard-heading)] outline-none transition focus:border-emerald-500 dark:bg-white/5"
                            maxLength={3}
                            value={form.data.currency}
                            onChange={(event) =>
                                form.setData('currency', event.target.value.toUpperCase())
                            }
                        />
                    </label>
                </div>
                <label className="flex items-center gap-3 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]">
                    <input
                        type="checkbox"
                        checked={form.data.is_active}
                        onChange={(event) =>
                            form.setData('is_active', event.target.checked)
                        }
                    />
                    Product is active and purchasable
                </label>
                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                        disabled={form.processing}
                    >
                        Save product
                    </button>
                    <Link
                        href="/admin/plans"
                        className="text-sm font-semibold text-[var(--dashboard-muted)] no-underline"
                    >
                        Review plans
                    </Link>
                </div>
            </form>
        </div>
    );
}

AdminPaymentsIndex.layout = (page: React.ReactNode) => (
    <AdminLayout title="Payments">{page}</AdminLayout>
);
