import TenantLayout from '@/Layouts/TenantLayout';
import { resolveTenantTheme } from '@/themes/tenant/registry';
import type { SchoolTheme } from '@/types/school';
import { Link } from '@inertiajs/react';
import {
    CheckCircle2,
    CreditCard,
    ExternalLink,
    Palette,
    Smartphone,
} from 'lucide-react';
import React from 'react';

type Props = {
    theme: SchoolTheme;
    product: {
        code: string;
        name: string;
        description: string | null;
        price: string;
        currency: string;
        settings: Record<string, string>;
    };
    tenant: {
        name: string;
        email: string | null;
        phone: string | null;
    };
    is_unlocked: boolean;
    gateway: {
        configured: boolean;
        supported_methods: string[];
    };
    routes: {
        order: string;
        verify: string;
        back: string;
        preview: string;
        website: string;
    };
};

declare global {
    interface Window {
        Razorpay?: new (options: Record<string, unknown>) => {
            open: () => void;
        };
    }
}

export default function ThemeCheckout({
    theme,
    product,
    tenant,
    is_unlocked,
    gateway,
    routes,
}: Props) {
    const [loading, setLoading] = React.useState(false);
    const [message, setMessage] = React.useState<string | null>(null);
    const PreviewCard = resolveTenantTheme(theme.key).PreviewCard;

    const launchCheckout = async () => {
        if (loading || is_unlocked || !gateway.configured) {
            return;
        }

        setLoading(true);
        setMessage(null);

        try {
            await ensureRazorpayScript();

            const orderResponse = await postJson(routes.order, {});

            if (orderResponse.already_paid) {
                window.location.href = orderResponse.redirect_url;
                return;
            }

            const checkout = orderResponse.checkout;
            const transactionUuid = orderResponse.transaction_uuid;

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
                theme: { color: theme.primary },
                modal: {
                    ondismiss: () => setLoading(false),
                },
                handler: async (response: Record<string, string>) => {
                    const verifyResponse = await postJson(routes.verify, {
                        transaction_uuid: transactionUuid,
                        ...response,
                    });

                    window.location.href = verifyResponse.redirect_url;
                },
            });

            razorpay.open();
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : 'Unable to start payment right now.',
            );
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <section className="overflow-hidden rounded-[32px] border border-[var(--dashboard-line)] bg-[linear-gradient(140deg,#2c2945_0%,#6f67f6_52%,#9a96ff_120%)] px-6 py-7 text-white shadow-[0_28px_70px_rgba(111,103,246,0.28)]">
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_340px]">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/68 uppercase">
                            Theme checkout
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                            Unlock {theme.name} for this school with a separate
                            one-time payment
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/82">
                            Preview stays open before purchase. After successful
                            payment, the {theme.name} theme is applied
                            automatically without changing your school plan.
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                            {gateway.supported_methods.map((method) => (
                                <span
                                    key={method}
                                    className="rounded-full border border-white/15 bg-black/10 px-3 py-1 text-xs font-semibold text-white/88"
                                >
                                    {method}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/66 uppercase">
                            Amount
                        </div>
                        <div className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
                            {product.currency} {product.price}
                        </div>
                        <div className="mt-2 text-sm text-white/78">
                            One-time theme unlock for {tenant.name}
                        </div>
                        <div className="mt-5 space-y-3">
                            <FeatureRow icon={Palette} label="Premium website theme" />
                            <FeatureRow icon={CreditCard} label="Separate from plan billing" />
                            <FeatureRow icon={Smartphone} label="Razorpay-supported payment methods" />
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                <div className="space-y-6">
                    <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Theme preview
                        </div>
                        <div className="mt-4 overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-white">
                            <PreviewCard
                                manifest={{
                                    key: theme.key,
                                    name: theme.name,
                                    description: theme.description,
                                    access: theme.access,
                                    palette: {
                                        primary: theme.primary,
                                        secondary: theme.secondary,
                                        accent: theme.accent,
                                        surface: theme.surface,
                                        ink: theme.ink,
                                    },
                                }}
                                active
                                onSelect={() => undefined}
                            />
                        </div>
                        <div className="mt-4 flex flex-wrap gap-3">
                            <a
                                href={routes.preview}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                            >
                                <ExternalLink className="size-4" />
                                Preview in new window
                            </a>
                            <a
                                href={routes.website}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                            >
                                <ExternalLink className="size-4" />
                                Open live website
                            </a>
                        </div>
                    </div>

                    <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-6 shadow-sm dark:bg-white/5">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Order summary
                        </div>
                        <h2 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                            {product.name}
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-[var(--dashboard-muted)]">
                            {product.description || theme.description}
                        </p>

                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                            <SummaryTile label="School" value={tenant.name} />
                            <SummaryTile label="Buyer email" value={tenant.email || 'Not set'} />
                            <SummaryTile label="Buyer phone" value={tenant.phone || 'Not set'} />
                            <SummaryTile label="Billing type" value="One-time theme unlock" />
                        </div>

                        {message ? (
                            <div className="mt-5 rounded-[18px] border border-rose-300/60 bg-rose-50 px-4 py-4 text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200">
                                {message}
                            </div>
                        ) : null}
                    </div>
                </div>

                <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/70 p-6 shadow-sm">
                    <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                        Checkout
                    </div>
                    <div className="mt-3 text-lg font-semibold text-[var(--dashboard-heading)]">
                        {is_unlocked
                            ? 'This school already owns the theme.'
                            : gateway.configured
                              ? 'Secure payment is ready.'
                              : 'Gateway setup is pending.'}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--dashboard-muted)]">
                        {is_unlocked
                            ? 'The theme is already unlocked for this school. Go back to theme settings to keep using it or switch between your available themes.'
                            : gateway.configured
                              ? 'Proceed to Razorpay checkout to unlock and apply this theme automatically.'
                              : 'Add `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in the environment before using this checkout.'}
                    </p>
                    <div className="mt-6 space-y-3">
                        <button
                            type="button"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-[18px] bg-[var(--dashboard-button)] px-5 py-4 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                            disabled={loading || is_unlocked || !gateway.configured}
                            onClick={launchCheckout}
                        >
                            {is_unlocked ? (
                                <CheckCircle2 className="size-4" />
                            ) : (
                                <CreditCard className="size-4" />
                            )}
                            {is_unlocked
                                ? 'Already unlocked'
                                : loading
                                  ? 'Opening checkout...'
                                  : 'Pay and unlock theme'}
                        </button>
                        <Link
                            href={routes.back}
                            className="inline-flex w-full items-center justify-center rounded-[18px] border border-[var(--dashboard-line)] bg-white/70 px-5 py-4 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                        >
                            Back to theme settings
                        </Link>
                    </div>
                </div>
            </section>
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

function FeatureRow({
    icon: Icon,
    label,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-[16px] border border-white/10 bg-black/10 px-4 py-3 text-sm text-white/88">
            <Icon className="size-4" />
            {label}
        </div>
    );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-4">
            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                {label}
            </div>
            <div className="mt-2 text-sm font-semibold text-[var(--dashboard-heading)]">
                {value}
            </div>
        </div>
    );
}

ThemeCheckout.layout = (page: React.ReactNode) => (
    <TenantLayout title="Theme Payment">{page}</TenantLayout>
);
