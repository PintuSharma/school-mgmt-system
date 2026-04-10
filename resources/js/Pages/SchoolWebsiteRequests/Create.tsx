import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { CheckCircle2, CreditCard, Globe2, QrCode, ShieldCheck, Sparkles } from 'lucide-react';
import React from 'react';
import { DomainStatusCard } from '@/components/domain/domain-status-card';
import { useDomainCheck } from '@/hooks/use-domain-check';

type FlashProps = {
    flash?: {
        success?: string;
        error?: string;
    };
};

type Plan = {
    id: number;
    name: string;
    slug: string;
    price: string;
    description: string | null;
    features: string[];
    auto_provision_on_payment: boolean;
    default_theme_key: string | null;
};

type Props = {
    plans: Plan[];
    gateway: {
        configured: boolean;
        supported_methods: string[];
    };
};

export default function SchoolWebsiteRequestCreate({ plans, gateway }: Props) {
    const { flash } = usePage<FlashProps>().props;
    const initialPlanId = plans[0] ? String(plans[0].id) : '';
    const form = useForm({
        requester_name: '',
        requester_email: '',
        requester_phone: '',
        school_name: '',
        school_email: '',
        school_phone: '',
        board: '',
        location: '',
        desired_domain: '',
        plan_id: initialPlanId,
        theme_key: plans[0]?.default_theme_key ?? 'ocean',
        message: '',
    });

    const selectedPlan =
        plans.find((plan) => String(plan.id) === form.data.plan_id) ?? null;
    const { loading: domainCheckLoading, result: domainCheckResult, refetch: refetchDomainCheck } =
        useDomainCheck(form.data.desired_domain);

    return (
        <div className="min-h-screen bg-[radial-gradient(circle_at_top,#dbeafe_0%,transparent_32%),linear-gradient(180deg,#f8fafc_0%,#ecfeff_44%,#f8fafc_100%)] px-4 py-8 sm:px-6 lg:px-8">
            <Head title="Buy School Website Plan" />

            <div className="mx-auto max-w-7xl space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="inline-flex items-center rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 no-underline shadow-sm"
                    >
                        Back to portal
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

                <section className="overflow-hidden rounded-[34px] border border-slate-200/80 bg-[linear-gradient(135deg,#082f49_0%,#0f766e_48%,#f59e0b_135%)] px-6 py-8 text-white shadow-[0_30px_80px_rgba(8,47,73,0.25)]">
                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.25fr)_340px]">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-bold tracking-[0.22em] uppercase">
                                <Sparkles className="size-4" />
                                School website checkout
                            </div>
                            <h1 className="mt-4 max-w-4xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Pay for a plan, launch faster, and let eligible schools go live automatically after checkout
                            </h1>
                            <p className="mt-4 max-w-3xl text-sm leading-7 text-white/82">
                                This payment flow is separate from feature module
                                billing and still runs on the same common
                                checkout system. Choose a plan, enter school
                                details, and continue to cards, UPI, net
                                banking, UPI apps, or QR-friendly payment.
                            </p>
                        </div>
                        <div className="rounded-[26px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-white/70 uppercase">
                                Gateway status
                            </div>
                            <div className="mt-3 text-2xl font-semibold">
                                {gateway.configured ? 'Ready for checkout' : 'Configuration pending'}
                            </div>
                            <p className="mt-2 text-sm leading-6 text-white/78">
                                {gateway.configured
                                    ? 'Razorpay is available for plan purchases and reusable payment flows.'
                                    : 'Add Razorpay credentials before trying to collect website setup payments.'}
                            </p>
                            <div className="mt-5 space-y-3">
                                <HeroBullet icon={Globe2} text="Auto-provisioning can be enabled per plan" />
                                <HeroBullet icon={CreditCard} text="Plan payments stay separate from module charges" />
                                <HeroBullet icon={ShieldCheck} text="Superadmin still gets full payment history" />
                            </div>
                        </div>
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_360px]">
                    <div className="rounded-[32px] border border-slate-200/80 bg-white/88 p-6 shadow-[0_25px_60px_rgba(15,23,42,0.08)] backdrop-blur">
                        {flash?.success ? (
                            <div className="mb-4 rounded-[18px] border border-emerald-300 bg-emerald-50 px-4 py-4 text-sm text-emerald-700">
                                {flash.success}
                            </div>
                        ) : null}
                        {flash?.error ? (
                            <div className="mb-4 rounded-[18px] border border-rose-300 bg-rose-50 px-4 py-4 text-sm text-rose-700">
                                {flash.error}
                            </div>
                        ) : null}

                        <form
                            className="space-y-6"
                            onSubmit={(event) => {
                                event.preventDefault();
                                form.post('/school-website-request');
                            }}
                        >
                            <div>
                                <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                    1. Choose a plan
                                </div>
                                <div className="mt-4 grid gap-4 xl:grid-cols-2">
                                    {plans.map((plan) => {
                                        const selected =
                                            String(plan.id) === form.data.plan_id;

                                        return (
                                            <button
                                                key={plan.id}
                                                type="button"
                                                className={`rounded-[26px] border p-5 text-left transition ${
                                                    selected
                                                        ? 'border-teal-500 bg-teal-50 shadow-[0_18px_40px_rgba(13,148,136,0.18)]'
                                                        : 'border-slate-200 bg-slate-50 hover:border-teal-300'
                                                }`}
                                                onClick={() => {
                                                    form.setData('plan_id', String(plan.id));
                                                    form.setData(
                                                        'theme_key',
                                                        plan.default_theme_key ??
                                                            'ocean',
                                                    );
                                                }}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div>
                                                        <div className="text-xl font-semibold text-slate-900">
                                                            {plan.name}
                                                        </div>
                                                        <div className="mt-2 text-sm leading-6 text-slate-600">
                                                            {plan.description}
                                                        </div>
                                                    </div>
                                                    {selected ? (
                                                        <CheckCircle2 className="size-5 text-teal-600" />
                                                    ) : null}
                                                </div>
                                                <div className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-slate-900">
                                                    INR {plan.price}
                                                </div>
                                                <div className="mt-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
                                                    {plan.auto_provision_on_payment
                                                        ? 'Instant eligible after payment'
                                                        : 'Paid, then superadmin approval'}
                                                </div>
                                                <div className="mt-4 flex flex-wrap gap-2">
                                                    {plan.features.slice(0, 4).map((feature) => (
                                                        <span
                                                            key={feature}
                                                            className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700"
                                                        >
                                                            {feature}
                                                        </span>
                                                    ))}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                    2. Contact and school details
                                </div>
                                <div className="mt-4 grid gap-4 md:grid-cols-2">
                                    <Field
                                        label="Your name"
                                        value={form.data.requester_name}
                                        onChange={(value) =>
                                            form.setData('requester_name', value)
                                        }
                                    />
                                    <Field
                                        label="Your email"
                                        type="email"
                                        value={form.data.requester_email}
                                        onChange={(value) =>
                                            form.setData('requester_email', value)
                                        }
                                    />
                                    <Field
                                        label="Your phone"
                                        value={form.data.requester_phone}
                                        onChange={(value) =>
                                            form.setData('requester_phone', value)
                                        }
                                    />
                                    <Field
                                        label="School name"
                                        value={form.data.school_name}
                                        onChange={(value) =>
                                            form.setData('school_name', value)
                                        }
                                    />
                                    <Field
                                        label="School email"
                                        type="email"
                                        value={form.data.school_email}
                                        onChange={(value) =>
                                            form.setData('school_email', value)
                                        }
                                    />
                                    <Field
                                        label="School phone"
                                        value={form.data.school_phone}
                                        onChange={(value) =>
                                            form.setData('school_phone', value)
                                        }
                                    />
                                    <Field
                                        label="Board"
                                        value={form.data.board}
                                        onChange={(value) =>
                                            form.setData('board', value)
                                        }
                                        placeholder="CBSE / RBSE / ICSE"
                                    />
                                    <Field
                                        label="Location"
                                        value={form.data.location}
                                        onChange={(value) =>
                                            form.setData('location', value)
                                        }
                                    />
                                </div>
                                <div className="mt-4">
                                    <Field
                                        label="Preferred domain"
                                        value={form.data.desired_domain}
                                        onChange={(value) =>
                                            form.setData('desired_domain', value)
                                        }
                                        placeholder="myschool.test or school.example.com"
                                    />
                                </div>
                                <div className="mt-4">
                                    <DomainStatusCard
                                        domain={form.data.desired_domain}
                                        loading={domainCheckLoading}
                                        result={domainCheckResult}
                                        onRefresh={refetchDomainCheck}
                                    />
                                </div>
                                <div className="mt-4">
                                    <TextAreaField
                                        label="Message"
                                        value={form.data.message}
                                        onChange={(value) =>
                                            form.setData('message', value)
                                        }
                                        placeholder="Tell us about branding, launch urgency, theme preference, or any special pages."
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="inline-flex items-center justify-center rounded-[18px] bg-slate-950 px-6 py-4 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-60"
                                disabled={form.processing || !gateway.configured}
                            >
                                Continue to payment
                            </button>
                        </form>
                    </div>

                    <aside className="space-y-5">
                        <div className="rounded-[30px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                Selected plan
                            </div>
                            <div className="mt-3 text-2xl font-semibold text-slate-900">
                                {selectedPlan?.name || 'Choose a plan'}
                            </div>
                            <div className="mt-2 text-sm leading-6 text-slate-600">
                                {selectedPlan?.description ||
                                    'Pick a plan to continue into checkout.'}
                            </div>
                            <div className="mt-5 rounded-[22px] bg-slate-950 px-5 py-5 text-white">
                                <div className="text-sm text-white/70">
                                    Total payable now
                                </div>
                                <div className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
                                    INR {selectedPlan?.price || '0'}
                                </div>
                                <div className="mt-2 text-sm text-white/72">
                                    Payment is routed through the common platform checkout.
                                </div>
                            </div>
                            <div className="mt-5 rounded-[20px] border border-slate-200 bg-slate-50 px-4 py-4 text-sm leading-6 text-slate-700">
                                {selectedPlan?.auto_provision_on_payment
                                    ? 'This plan is marked for automatic school website provisioning after successful payment, subject to domain availability.'
                                    : 'This plan takes payment first and then moves into superadmin approval before the website is provisioned.'}
                            </div>
                            {domainCheckResult?.expires_at ? (
                                <div className="mt-4 rounded-[20px] border border-amber-200 bg-amber-50 px-4 py-4 text-sm leading-6 text-amber-900">
                                    Existing registration expires on{' '}
                                    {new Date(domainCheckResult.expires_at).toLocaleString()}.
                                    {domainCheckResult.can_renew
                                        ? ' Renewal can continue in GoDaddy from the card above.'
                                        : ' If you already own it outside this account, renew it from your registrar.'}
                                </div>
                            ) : null}
                        </div>

                        <div className="rounded-[30px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                            <div className="text-[11px] font-bold tracking-[0.22em] text-slate-500 uppercase">
                                What happens next
                            </div>
                            <ol className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                                <li>1. Your plan request is saved with school details.</li>
                                <li>2. Checkout opens with cards, UPI, net banking, UPI apps, and QR-friendly flow.</li>
                                <li>3. Eligible plans can auto-provision instantly; other plans stay visible for superadmin approval.</li>
                            </ol>
                            <div className="mt-5 rounded-[18px] border border-teal-200 bg-teal-50 px-4 py-4 text-sm text-teal-800">
                                Theme default: {selectedPlan?.default_theme_key || 'ocean'}
                            </div>
                        </div>

                        <div className="rounded-[30px] border border-slate-200/80 bg-white/90 p-6 shadow-sm">
                            <div className="flex items-center gap-3 text-slate-900">
                                <QrCode className="size-5 text-teal-600" />
                                <span className="font-semibold">Checkout methods</span>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-2">
                                {gateway.supported_methods.map((method) => (
                                    <span
                                        key={method}
                                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700"
                                    >
                                        {method}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}

function HeroBullet({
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

function Field({
    label,
    value,
    onChange,
    type = 'text',
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-800">
                {label}
            </span>
            <input
                className="block w-full rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500"
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                required={!['Your phone', 'School email', 'School phone', 'Board', 'Location'].includes(label)}
            />
        </label>
    );
}

function TextAreaField({
    label,
    value,
    onChange,
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-800">
                {label}
            </span>
            <textarea
                className="block w-full rounded-[18px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-teal-500"
                rows={5}
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
            />
        </label>
    );
}
