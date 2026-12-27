import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Building2,
    Check,
    CheckCircle2,
    CreditCard,
    Globe2,
    Lock,
    Mail,
    Phone,
    Rocket,
    ShieldCheck,
    Sparkles,
    User,
} from 'lucide-react';
import React from 'react';
import PremiumShell from '@/components/central-site/premium-shell';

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

function formatMoney(currency: string, amount: string): string {
    const symbol = currency.toUpperCase() === 'INR' ? '₹' : `${currency} `;

    return `${symbol}${amount}`;
}

export default function SchoolWebsiteCheckout({
    transaction,
    gateway,
    routes,
}: Props) {
    const [loading, setLoading] = React.useState(false);
    const [message, setMessage] = React.useState<string | null>(null);
    const isPaid = transaction.status === 'paid';

    const openCheckout = async () => {
        if (loading || isPaid || !gateway.configured) {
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
                theme: { color: '#12101a' },
                modal: {
                    ondismiss: () => setLoading(false),
                },
                handler: async (response: Record<string, string>) => {
                    const verifyResponse = await postJson(
                        routes.verify,
                        response,
                    );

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
        <PremiumShell
            currentPath="/school-website-request"
            title={`Checkout — ${transaction.school_name || 'School Website'} — SchoolMS`}
            description="Complete payment to activate your school website and portal."
        >
            <section className="min-h-[calc(100vh-4.5rem)] bg-[#f8f7fb] py-6 sm:py-8">
                <div className="ub-container space-y-5">
                    {/* Top Action & Trust Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <Link
                                href={routes.restart}
                                className="inline-flex items-center gap-1.5 !rounded-full border border-[#e2dced] bg-white px-4 py-2 text-xs font-semibold text-[#12101a] no-underline shadow-sm transition hover:bg-[#faf9fc]"
                            >
                                <ArrowLeft className="size-3.5" />
                                <span>Back to request form</span>
                            </Link>
                            <span className="hidden items-center gap-1.5 rounded-full border border-[#e3dcf2] bg-white px-3 py-1 text-[11px] font-semibold text-[#6e00b3] sm:inline-flex">
                                <Lock className="size-3" />
                                Secure Checkout
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            {gateway.supported_methods.map((method) => (
                                <span
                                    key={method}
                                    className="rounded-full border border-[#e6e2ee] bg-white px-2.5 py-1 text-[11px] font-medium text-[#4b455b]"
                                >
                                    {method}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Main 2-Column Checkout Grid */}
                    <div className="grid gap-5 lg:grid-cols-12">
                        {/* Left Column: Order & School Details */}
                        <div className="space-y-5 lg:col-span-7">
                            {/* Header & Plan Card */}
                            <div className="rounded-3xl border border-[#e6e2ee] bg-white p-5 shadow-[0_20px_54px_-30px_rgba(18,16,26,0.12)] sm:p-6">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.14em] text-[#6e00b3] uppercase">
                                            <Sparkles className="size-3" />
                                            Order #
                                            {transaction.uuid.slice(0, 8)}
                                        </span>
                                        <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#12101a]">
                                            Complete setup for{' '}
                                            <span className="bg-gradient-to-r from-[#6e00b3] to-[#ff4d00] bg-clip-text text-transparent">
                                                {transaction.school_name ||
                                                    'your school'}
                                            </span>
                                        </h1>
                                    </div>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                                            isPaid
                                                ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                                                : 'border border-amber-200 bg-amber-50 text-amber-800'
                                        }`}
                                    >
                                        {isPaid ? (
                                            <>
                                                <CheckCircle2 className="size-3.5" />
                                                Paid
                                            </>
                                        ) : (
                                            <>
                                                <CreditCard className="size-3.5" />
                                                Awaiting payment
                                            </>
                                        )}
                                    </span>
                                </div>

                                {/* Selected Plan Summary */}
                                <div className="mt-5 rounded-2xl border border-[#e6e2ee] bg-[#faf9fc] p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <div className="text-sm font-bold text-[#12101a]">
                                                {transaction.plan.name ||
                                                    transaction.subject_name}{' '}
                                                Plan
                                            </div>
                                            {transaction.plan.description ? (
                                                <p className="mt-0.5 text-xs text-[#5c586b]">
                                                    {
                                                        transaction.plan
                                                            .description
                                                    }
                                                </p>
                                            ) : null}
                                        </div>
                                        <span className="inline-flex items-center gap-1 rounded-full border border-[#e3dcf2] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#3f3b4c]">
                                            {transaction.plan
                                                .auto_provision_on_payment ? (
                                                <>
                                                    <Rocket className="size-3 text-[#6e00b3]" />
                                                    Instant provisioning
                                                </>
                                            ) : (
                                                <>
                                                    <ShieldCheck className="size-3 text-[#6e00b3]" />
                                                    Approval queue
                                                </>
                                            )}
                                        </span>
                                    </div>

                                    {transaction.plan.features.length > 0 ? (
                                        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#ece9f4] pt-3">
                                            {transaction.plan.features.map(
                                                (feature) => (
                                                    <span
                                                        key={feature}
                                                        className="inline-flex items-center gap-1 rounded-full border border-[#e6e2ee] bg-white px-2.5 py-1 text-[11px] font-medium text-[#3f3b4c]"
                                                    >
                                                        <Check className="size-3 text-emerald-600" />
                                                        {feature}
                                                    </span>
                                                ),
                                            )}
                                        </div>
                                    ) : null}
                                </div>

                                {/* School & Contact Details */}
                                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                    <SummaryTile
                                        icon={Building2}
                                        label="School name"
                                        value={transaction.school_name || 'N/A'}
                                    />
                                    <SummaryTile
                                        icon={Globe2}
                                        label="Website domain"
                                        value={
                                            transaction.desired_domain || 'N/A'
                                        }
                                    />
                                    <SummaryTile
                                        icon={User}
                                        label="Requested by"
                                        value={
                                            transaction.purchaser_name || 'N/A'
                                        }
                                    />
                                    <SummaryTile
                                        icon={Mail}
                                        label="Email"
                                        value={
                                            transaction.purchaser_email || 'N/A'
                                        }
                                    />
                                    {transaction.purchaser_phone ? (
                                        <SummaryTile
                                            icon={Phone}
                                            label="Phone"
                                            value={transaction.purchaser_phone}
                                        />
                                    ) : null}
                                </div>

                                {message ? (
                                    <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                                        {message}
                                    </div>
                                ) : null}

                                {isPaid ? (
                                    <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                                        Payment has been received for this
                                        order. Fulfillment status:{' '}
                                        <strong className="uppercase">
                                            {transaction.fulfillment_status}
                                        </strong>
                                        .
                                    </div>
                                ) : null}
                            </div>
                        </div>

                        {/* Right Column: Payment Box */}
                        <div className="lg:col-span-5">
                            <div className="sticky top-24 rounded-3xl border border-[#e6e2ee] bg-white p-5 shadow-[0_20px_54px_-30px_rgba(18,16,26,0.12)] sm:p-6">
                                <div className="rounded-2xl bg-[#12101a] p-5 text-white">
                                    <div className="text-[11px] font-bold tracking-[0.16em] text-white/60 uppercase">
                                        Total payable
                                    </div>
                                    <div className="mt-1.5 text-3xl font-bold tracking-tight tabular-nums">
                                        {formatMoney(
                                            transaction.currency,
                                            transaction.amount,
                                        )}
                                    </div>
                                    <div className="mt-1 text-xs text-white/75">
                                        {transaction.plan.name ||
                                            transaction.subject_name}{' '}
                                        · One-time activation
                                    </div>
                                </div>

                                <div className="mt-4 space-y-2.5 border-b border-[#ece9f4] pb-4 text-xs">
                                    <div className="flex items-center justify-between text-[#5c586b]">
                                        <span>
                                            {transaction.plan.name ||
                                                transaction.subject_name}{' '}
                                            plan
                                        </span>
                                        <span className="font-semibold text-[#12101a] tabular-nums">
                                            {formatMoney(
                                                transaction.currency,
                                                transaction.amount,
                                            )}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-[#5c586b]">
                                        <span>SSL &amp; Portal Setup</span>
                                        <span className="font-semibold text-emerald-600">
                                            Included
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between pt-1 text-sm font-bold text-[#12101a]">
                                        <span>Total due</span>
                                        <span className="tabular-nums">
                                            {formatMoney(
                                                transaction.currency,
                                                transaction.amount,
                                            )}
                                        </span>
                                    </div>
                                </div>

                                <p className="mt-4 text-xs leading-5 text-[#5c586b]">
                                    {gateway.configured
                                        ? transaction.plan
                                              .auto_provision_on_payment
                                            ? 'Once payment succeeds, your school portal and domain will be provisioned automatically.'
                                            : 'Once payment succeeds, your request moves to our superadmin approval queue for activation.'
                                        : 'Razorpay credentials are not configured yet, so checkout cannot be opened right now.'}
                                </p>

                                <div className="mt-5 space-y-2.5">
                                    <button
                                        type="button"
                                        className="inline-flex w-full items-center justify-center gap-2 !rounded-full bg-black px-6 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-[#272727] disabled:cursor-not-allowed disabled:opacity-50"
                                        disabled={
                                            loading ||
                                            isPaid ||
                                            !gateway.configured
                                        }
                                        onClick={openCheckout}
                                    >
                                        {isPaid ? (
                                            <CheckCircle2 className="size-4" />
                                        ) : (
                                            <CreditCard className="size-4" />
                                        )}
                                        <span>
                                            {isPaid
                                                ? 'Payment completed'
                                                : loading
                                                  ? 'Opening Razorpay...'
                                                  : `Pay ${formatMoney(transaction.currency, transaction.amount)} now`}
                                        </span>
                                        {!isPaid && !loading ? (
                                            <ArrowRight className="size-3.5" />
                                        ) : null}
                                    </button>

                                    <Link
                                        href={routes.restart}
                                        className="inline-flex w-full items-center justify-center gap-1.5 !rounded-full border border-[#e2dced] bg-[#faf9fc] px-6 py-2.5 text-xs font-semibold text-[#12101a] no-underline transition hover:bg-[#f2eef9]"
                                    >
                                        Modify request details
                                    </Link>
                                </div>

                                <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[#6d677e]">
                                    <ShieldCheck className="size-3.5 text-emerald-600" />
                                    <span>
                                        256-bit encrypted checkout powered by
                                        Razorpay
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </PremiumShell>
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
            Accept: 'application/json',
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

function SummaryTile({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-2xl border border-[#ece9f4] bg-[#faf9fc] px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#6d677e] uppercase">
                <Icon className="size-3 text-[#6e00b3]" />
                <span>{label}</span>
            </div>
            <div className="mt-1 truncate text-xs font-semibold text-[#12101a]">
                {value}
            </div>
        </div>
    );
}
