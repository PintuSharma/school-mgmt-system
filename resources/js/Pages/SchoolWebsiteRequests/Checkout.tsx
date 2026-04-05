import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, CreditCard, Globe2, QrCode, Rocket, ShieldCheck } from 'lucide-react';
import React from 'react';

type Props = {
    transaction: {
        uuid: string;
        subject_name: string;
        amount: string;
        currency: string;
        status: string;
        fulfillment_status: string;
        school_name: string | null;
        desired_domain: string | null;
        purchaser_name: string | null;
        purchaser_email: string | null;
        purchaser_phone: string | null;
        plan: {
            name: string | null;
            slug: string | null;
            description: string | null;
            auto_provision_on_payment: boolean;
            features: string[];
        };
    };
    gateway: {
        configured: boolean;
        supported_methods: string[];
    };
    routes: {
        order: string;
        verify: string;
        restart: string;
    };
};

declare global {
    interface Window {
        Razorpay?: new (options: Record<string, unknown>) => {
            open: () => void;
        };
    }
}

export default function SchoolWebsiteCheckout({
    transaction,
    gateway,
    routes,
}: Props) {
    const [loading, setLoading] = React.useState(false);
    const [message, setMessage] = React.useState<string | null>(null);

    const openCheckout = async () => {
        if (loading || transaction.status === 'paid' || !gateway.configured) {
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            await ensureRazorpayScript();
            const orderResponse = await postJson(routes.order, {});
            const checkout = orderResponse.checkout;

            if (!window.Razorpay) {
                throw new Error('Razorpay checkout is unavailable.');
            }

            const razorpay = new window.Razorpay({
                key: checkout.key,
                order_id: checkout.order_id,
                amount: checkout.amount,
                currency: checkout.currency,
                name: checkout.name,
                description: checkout.description,
                prefill: checkout.prefill,
                theme: { color: '#0f766e' },
                modal: {
                    ondismiss: () => setLoading(false),
                },
                handler: async (response: Record<string, string>) => {
                    const verifyResponse = await postJson(routes.verify, response);

                    if (verifyResponse.website_url) {
                        window.location.href = verifyResponse.website_url;
                        return;
                    }

                    window.location.href = verifyResponse.redirect_url;
                },
            });

            razorpay.open();
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : 'Unable to open payment checkout right now.',
            );
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,#dcfce7_0%,transparent_30%),linear-gradient(180deg,#f8fafc_0%,#ecfeff_50%,#f8fafc_100%)] px-4 py-8 sm:px-6 lg:px-8">
            <Head title="School Website Payment" />

            <div className="mx-auto max-w-7xl space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href={routes.restart}
                        className="inline-flex items-center rounded-full border border-slate-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 no-underline shadow-sm"
                    >
                        New request
                    </Link>
                    <div className="flex flex-wrap gap-2">
                        {gateway.supported_methods.map((method) => (
                            <span
                                key={method}
                                className="rounded-full border border-teal-200 bg-white/85 px-3 py-1 text-xs font-semibold text-teal-800 shadow-sm"
                            >
                                {method}
                            </span>
                        ))}
                    </div>
                </div>

                <section className="overflow-hidden rounded-[34px] border border-slate-200/80 bg-[linear-gradient(135deg,#042f2e_0%,#0f766e_48%,#0f172a_125%)] px-6 py-8 text-white shadow-[0_30px_80px_rgba(4,47,46,0.24)]">
                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_340px]">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-white/68 uppercase">
                                Checkout page
                            </div>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                                Finish payment for {transaction.school_name || 'your school website'}
                            </h1>
                            <p className="mt-3 max-w-3xl text-sm leading-7 text-white/82">
                                This reusable platform payment flow supports plan
                                purchases independently from paid modules.
                                Schools on eligible plans can launch
                                automatically right after successful checkout.
                            </p>
                            <div className="mt-5 flex flex-wrap gap-2">
                                {transaction.plan.features.slice(0, 5).map((feature) => (
                                    <span
                                        key={feature}
                                        className="rounded-full border border-white/15 bg-black/10 px-3 py-1 text-xs font-semibold text-white/88"
                                    >
                                        {feature}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-white/68 uppercase">
                                Payable now
                            </div>
                            <div className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
                                {transaction.currency} {transaction.amount}
                            </div>
                            <div className="mt-2 text-sm text-white/76">
                                {transaction.plan.name} plan
                            </div>
                            <div className="mt-5 space-y-3">
                                <HeroItem icon={CreditCard} text="Cards, UPI, net banking, UPI apps, QR-ready checkout" />
                                <HeroItem icon={ShieldCheck} text="Tracked in superadmin payment history" />
                                <HeroItem
                                    icon={transaction.plan.auto_provision_on_payment ? Rocket : Globe2}
                                    text={
                                        transaction.plan.auto_provision_on_payment
                                            ? 'Eligible for automatic website provisioning'
                                            : 'Moves to paid approval queue after checkout'
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-6 shadow-[0_25px_60px_rgba(15,23,42,0.08)]">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                            Billing summary
                        </div>
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <SummaryTile label="School" value={transaction.school_name || 'NA'} />
                            <SummaryTile label="Domain" value={transaction.desired_domain || 'NA'} />
                            <SummaryTile label="Requested by" value={transaction.purchaser_name || 'NA'} />
                            <SummaryTile label="Email" value={transaction.purchaser_email || 'NA'} />
                        </div>
                        {message ? (
                            <div className="mt-5 rounded-[18px] border border-rose-300/60 bg-rose-50 px-4 py-4 text-sm text-rose-700">
                                {message}
                            </div>
                        ) : null}
                        {transaction.status === 'paid' ? (
                            <div className="mt-5 rounded-[20px] border border-emerald-300 bg-emerald-50 px-4 py-4 text-sm text-emerald-800">
                                Payment has already been received for this order.
                                Fulfillment status: {transaction.fulfillment_status}.
                            </div>
                        ) : null}
                    </div>

                    <div className="rounded-[32px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                            Payment page
                        </div>
                        <h2 className="mt-3 text-xl font-semibold text-slate-900">
                            {gateway.configured
                                ? 'Proceed to secure checkout'
                                : 'Gateway setup required'}
                        </h2>
                        <p className="mt-2 text-sm leading-6 text-slate-600">
                            {gateway.configured
                                ? transaction.plan.auto_provision_on_payment
                                    ? 'After payment, we will try to provision the website automatically using the selected plan and preferred domain.'
                                    : 'After payment, your request remains visible to the superadmin for manual approval and final provisioning.'
                                : 'Razorpay credentials are missing, so this payment page cannot open checkout yet.'}
                        </p>
                        <div className="mt-6 space-y-3">
                            <button
                                type="button"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-[18px] bg-slate-950 px-6 py-4 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                                disabled={loading || transaction.status === 'paid' || !gateway.configured}
                                onClick={openCheckout}
                            >
                                {transaction.status === 'paid' ? (
                                    <CheckCircle2 className="size-4" />
                                ) : (
                                    <CreditCard className="size-4" />
                                )}
                                {transaction.status === 'paid'
                                    ? 'Payment completed'
                                    : loading
                                      ? 'Opening checkout...'
                                      : 'Pay now'}
                            </button>
                            <Link
                                href={routes.restart}
                                className="inline-flex w-full items-center justify-center rounded-[18px] border border-slate-200 bg-slate-50 px-6 py-4 text-sm font-semibold text-slate-700 no-underline"
                            >
                                Back to request form
                            </Link>
                        </div>
                        <div className="mt-6 flex flex-wrap gap-2">
                            {gateway.supported_methods.map((method) => (
                                <span
                                    key={method}
                                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                                >
                                    {method}
                                </span>
                            ))}
                        </div>
                        <div className="mt-6 rounded-[18px] border border-teal-200 bg-teal-50 px-4 py-4 text-sm text-teal-800">
                            <div className="flex items-center gap-2 font-semibold">
                                <QrCode className="size-4" />
                                Reusable platform payment
                            </div>
                            <div className="mt-2 leading-6">
                                The same billing backbone also powers paid
                                feature modules like student ID card downloads.
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

async function ensureRazorpayScript(): Promise<void> {
    if (window.Razorpay) {
        return;
    }

    await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () =>
            reject(new Error('Unable to load Razorpay checkout script.'));
        document.body.appendChild(script);
    });
}

async function postJson(url: string, payload: Record<string, unknown>) {
    const token =
        document
            .querySelector('meta[name="csrf-token"]')
            ?.getAttribute('content') ?? '';

    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-CSRF-TOKEN': token,
        },
        body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Payment request failed.');
    }

    return data;
}

function HeroItem({
    icon: Icon,
    text,
}: {
    icon: React.ComponentType<{ className?: string }>;
    text: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-[16px] border border-white/10 bg-black/10 px-4 py-3 text-sm text-white/88">
            <Icon className="size-4" />
            {text}
        </div>
    );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-4">
            <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                {label}
            </div>
            <div className="mt-2 text-sm font-semibold text-slate-900">
                {value}
            </div>
        </div>
    );
}
