import StudentLayout from '@/Layouts/StudentLayout';
import TenantLayout from '@/Layouts/TenantLayout';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { router, useForm } from '@inertiajs/react';
import {
    BadgeIndianRupee,
    CreditCard,
    FileText,
    Receipt,
    ShieldCheck,
    Wallet,
} from 'lucide-react';
import React from 'react';

type FeeRow = {
    id: number;
    title: string;
    student_name: string;
    admission_number: string | null;
    class_name: string | null;
    amount: string;
    base_amount: string;
    exempted_amount: string;
    paid_amount: string;
    status: string;
    due_date: string | null;
    paid_at: string | null;
    payment_method: string | null;
    payment_reference: string | null;
    receipt_number: string | null;
    exemption_reason: string | null;
    collector_name: string | null;
    notes: string | null;
    receipt_url: string | null;
};

type FeeStructure = {
    id: number;
    title: string;
    amount: string;
    due_date: string | null;
    description: string | null;
    class_name: string | null;
    session_name: string | null;
    paid_count: number;
    pending_count: number;
    exempted_count: number;
};

type PaginatedFees = {
    data: FeeRow[];
    links: Array<{
        url: string | null;
        label: string;
        active: boolean;
    }>;
};

type Props = {
    mode: 'manage' | 'student';
    module_enabled: boolean;
    settings: {
        enabled: boolean;
        account_name: string;
        bank_name: string;
        account_number: string;
        ifsc_code: string;
        upi_id: string;
        notes: string;
    };
    gateway: {
        configured: boolean;
    };
    stats: {
        total: number;
        paid: number;
        pending: number;
        exempted: number;
        pending_amount: string;
        collected_amount: string;
    };
    current_session: {
        id: number;
        name: string;
    };
    student: {
        id: number;
        name: string;
        email: string;
        admission_number: string | null;
        class_name: string | null;
    } | null;
    structures: FeeStructure[];
    fees: PaginatedFees;
    selected_class_students: Array<{
        id: number;
        name: string;
        admission_number: string | null;
        email: string;
        class_name: string | null;
    }>;
    classes: Array<{
        id: number;
        name: string;
        section: string;
        label: string;
    }>;
    filters: {
        search: string;
        status: string;
        class_id: string;
    };
    permissions: {
        can_manage: boolean;
        can_view_all: boolean;
        can_pay: boolean;
    };
    routes: {
        index: string;
        settings: string;
        structures: string;
        manual_collect: string;
        exempt: string;
        online_order: string;
        online_verify: string;
    };
};

declare global {
    interface Window {
        Razorpay?: new (options: Record<string, unknown>) => {
            open: () => void;
        };
    }
}

export default function FeesIndex(props: Props) {
    const {
        mode,
        module_enabled,
        settings,
        gateway,
        stats,
        current_session,
        student,
        structures,
        fees,
        selected_class_students,
        classes,
        filters,
        permissions,
        routes,
    } = props;

    const [selectedManualFeeId, setSelectedManualFeeId] = React.useState<
        number | null
    >(null);
    const [selectedExemptFeeId, setSelectedExemptFeeId] = React.useState<
        number | null
    >(null);
    const [paymentMessage, setPaymentMessage] = React.useState<string | null>(
        null,
    );
    const [payingFeeId, setPayingFeeId] = React.useState<number | null>(null);

    const settingsForm = useForm({
        enabled: settings.enabled,
        account_name: settings.account_name,
        bank_name: settings.bank_name,
        account_number: settings.account_number,
        ifsc_code: settings.ifsc_code,
        upi_id: settings.upi_id,
        notes: settings.notes,
    });

    const structureForm = useForm({
        class_id: '',
        class_name: '',
        section: '',
        title: '',
        amount: '',
        due_date: '',
        description: '',
    });
    const [selectedFilterClassName, setSelectedFilterClassName] =
        React.useState('');
    const [selectedFilterSection, setSelectedFilterSection] =
        React.useState('');
    const [searchTerm, setSearchTerm] = React.useState(filters.search);
    const [selectedStatus, setSelectedStatus] = React.useState(filters.status);
    const classNames = React.useMemo(
        () =>
            Array.from(new Set(classes.map((item) => item.name)))
                .filter(Boolean)
                .sort((left, right) => {
                    const leftNumber = Number(left);
                    const rightNumber = Number(right);

                    if (!Number.isNaN(leftNumber) && !Number.isNaN(rightNumber)) {
                        return leftNumber - rightNumber;
                    }

                    return left.localeCompare(right, undefined, {
                        numeric: true,
                    });
                }),
        [classes],
    );

    const manualForm = useForm({
        fee_id: '',
        paid_at: '',
        payment_reference: '',
        notes: '',
    });

    const exemptionForm = useForm({
        fee_id: '',
        exempted_amount: '',
        reason: '',
    });

    const activeManualFee = fees.data.find((fee) => fee.id === selectedManualFeeId);
    const activeExemptFee = fees.data.find((fee) => fee.id === selectedExemptFeeId);

    React.useEffect(() => {
        const selectedClass = classes.find(
            (item) => String(item.id) === filters.class_id,
        );

        setSearchTerm(filters.search);
        setSelectedStatus(filters.status);
        setSelectedFilterClassName(selectedClass?.name ?? '');
        setSelectedFilterSection(selectedClass?.section ?? '');
    }, [classes, filters.class_id, filters.search, filters.status]);

    const closeManualModal = () => {
        setSelectedManualFeeId(null);
        manualForm.reset();
    };

    const closeExemptModal = () => {
        setSelectedExemptFeeId(null);
        exemptionForm.reset();
    };

    const applyFilters = (next: Partial<typeof filters>) => {
        router.get(
            routes.index,
            {
                ...filters,
                ...next,
            },
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            },
        );
    };

    const fetchStudents = () => {
        const matchedClass = classes.find(
            (schoolClass) =>
                schoolClass.name === selectedFilterClassName &&
                schoolClass.section === selectedFilterSection,
        );

        applyFilters({
            search: searchTerm,
            status: selectedStatus,
            class_id: matchedClass ? String(matchedClass.id) : '',
        });
    };

    const launchCheckout = async (feeId: number) => {
        if (payingFeeId || !gateway.configured || !module_enabled) {
            return;
        }

        setPaymentMessage(null);
        setPayingFeeId(feeId);

        try {
            await ensureRazorpayScript();

            const orderResponse = await postJson(routes.online_order, { fee_id: feeId });

            if (!window.Razorpay) {
                throw new Error('Razorpay checkout is unavailable.');
            }

            const checkout = orderResponse.checkout;
            const transactionUuid = orderResponse.transaction_uuid;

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
                    ondismiss: () => setPayingFeeId(null),
                },
                handler: async (response: Record<string, string>) => {
                    const verifyResponse = await postJson(routes.online_verify, {
                        fee_id: feeId,
                        transaction_uuid: transactionUuid,
                        ...response,
                    });

                    if (verifyResponse.receipt_url) {
                        window.open(verifyResponse.receipt_url, '_blank', 'noopener');
                    }

                    window.location.href = verifyResponse.redirect_url;
                },
            });

            razorpay.open();
        } catch (error) {
            setPaymentMessage(
                error instanceof Error
                    ? error.message
                    : 'Unable to start payment right now.',
            );
            setPayingFeeId(null);
        }
    };

    return (
        <div className="space-y-6">
            <section className="overflow-hidden rounded-[32px] border border-[var(--dashboard-line)] bg-[linear-gradient(135deg,#082f49_0%,#0f766e_52%,#f59e0b_130%)] px-6 py-7 text-white shadow-[0_28px_72px_rgba(8,47,73,0.28)]">
                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_360px]">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.24em] text-white/70 uppercase">
                            Fees module
                        </div>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em]">
                            {mode === 'manage'
                                ? 'Collect class fees quickly and keep every student status clear'
                                : 'View your fees, pay online, and download your receipt'}
                        </h1>
                        <p className="mt-3 max-w-3xl text-sm leading-7 text-white/84">
                            Fee plans are created class-wise for the new academic session,
                            manual collection stays simple for teachers, online payment is
                            available for students, and exemptions can be recorded with a
                            clear reason.
                        </p>
                        <div className="mt-5 flex flex-wrap gap-2">
                            <Pill label={`Session ${current_session.name}`} />
                            <Pill label={module_enabled ? 'Module enabled' : 'Module disabled'} />
                            <Pill label={gateway.configured ? 'Online gateway ready' : 'Gateway pending'} />
                        </div>
                    </div>

                    <div className="rounded-[24px] border border-white/12 bg-white/10 p-5 backdrop-blur">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-white/68 uppercase">
                            Common school account
                        </div>
                        <div className="mt-3 space-y-2 text-sm text-white/84">
                            <div>{settings.account_name || 'Account holder not set'}</div>
                            <div>{settings.bank_name || 'Bank name not set'}</div>
                            <div>{settings.account_number || 'Account number not set'}</div>
                            <div>{settings.upi_id || 'UPI id not set'}</div>
                            <div>{settings.ifsc_code || 'IFSC not set'}</div>
                        </div>
                    </div>
                </div>
            </section>

            {!module_enabled ? (
                <section className="rounded-[24px] border border-amber-300/70 bg-amber-50 px-5 py-4 text-sm text-amber-900">
                    The fees module is currently disabled. Students cannot pay online until
                    the school enables it again.
                </section>
            ) : null}

            {paymentMessage ? (
                <section className="rounded-[24px] border border-rose-300/70 bg-rose-50 px-5 py-4 text-sm text-rose-700">
                    {paymentMessage}
                </section>
            ) : null}

            {student ? (
                <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-6 shadow-sm dark:bg-white/5">
                    <div className="grid gap-4 md:grid-cols-3">
                        <InfoCard label="Student" value={student.name} />
                        <InfoCard label="Admission no." value={student.admission_number || 'Not set'} />
                        <InfoCard label="Class" value={student.class_name || 'Not assigned'} />
                    </div>
                </section>
            ) : null}

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <StatCard icon={Receipt} label="Total records" value={String(stats.total)} />
                <StatCard icon={ShieldCheck} label="Paid" value={String(stats.paid)} />
                <StatCard icon={Wallet} label="Pending amount" value={`INR ${stats.pending_amount}`} />
                <StatCard icon={CreditCard} label="Collected amount" value={`INR ${stats.collected_amount}`} />
            </section>

            {permissions.can_manage ? (
                <section className="grid gap-6 xl:grid-cols-2">
                    <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-6 shadow-sm dark:bg-white/5">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Module settings
                        </div>
                        <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                            Enable fees and set the school account
                        </h2>
                        <form
                            className="mt-5 grid gap-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                settingsForm.patch(routes.settings);
                            }}
                        >
                            <label className="flex items-center gap-3 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 px-4 py-3">
                                <input
                                    type="checkbox"
                                    checked={settingsForm.data.enabled}
                                    onChange={(event) =>
                                        settingsForm.setData('enabled', event.target.checked)
                                    }
                                />
                                <span className="text-sm font-medium text-[var(--dashboard-heading)]">
                                    Enable fees module for this school
                                </span>
                            </label>
                            <FormInput label="Account holder" value={settingsForm.data.account_name} onChange={(value) => settingsForm.setData('account_name', value)} />
                            <FormInput label="Bank name" value={settingsForm.data.bank_name} onChange={(value) => settingsForm.setData('bank_name', value)} />
                            <FormInput label="Account number" value={settingsForm.data.account_number} onChange={(value) => settingsForm.setData('account_number', value)} />
                            <FormInput label="IFSC code" value={settingsForm.data.ifsc_code} onChange={(value) => settingsForm.setData('ifsc_code', value)} />
                            <FormInput label="UPI id" value={settingsForm.data.upi_id} onChange={(value) => settingsForm.setData('upi_id', value)} />
                            <FormTextarea label="Notes" value={settingsForm.data.notes} onChange={(value) => settingsForm.setData('notes', value)} />
                            <PrimaryButton type="submit" disabled={settingsForm.processing}>
                                {settingsForm.processing ? 'Saving...' : 'Save fee settings'}
                            </PrimaryButton>
                        </form>
                    </div>

                    <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-6 shadow-sm dark:bg-white/5">
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            New class fee plan
                        </div>
                        <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                            Assign fees at the start of the session
                        </h2>
                        <form
                            className="mt-5 grid gap-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                structureForm.post(routes.structures);
                            }}
                        >
                            <label className="grid gap-2 text-sm">
                                <span className="font-medium text-[var(--dashboard-heading)]">
                                    Class
                                </span>
                                <select
                                    className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm"
                                    value={structureForm.data.class_name}
                                    onChange={(event) =>
                                        structureForm.setData({
                                            ...structureForm.data,
                                            class_name: event.target.value,
                                            section: '',
                                            class_id: '',
                                        })
                                    }
                                >
                                    <option value="">Select class</option>
                                    {classNames.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="grid gap-2 text-sm">
                                <span className="font-medium text-[var(--dashboard-heading)]">
                                    Section
                                </span>
                                <select
                                    className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm"
                                    value={structureForm.data.section}
                                    onChange={(event) => {
                                        const nextSection = event.target.value;
                                        const matchedClass = classes.find(
                                            (schoolClass) =>
                                                schoolClass.name ===
                                                    structureForm.data
                                                        .class_name &&
                                                schoolClass.section ===
                                                    nextSection,
                                        );

                                        structureForm.setData({
                                            ...structureForm.data,
                                            section: nextSection,
                                            class_id: matchedClass
                                                ? String(matchedClass.id)
                                                : '',
                                        });
                                    }}
                                    disabled={!structureForm.data.class_name}
                                >
                                    <option value="">Select section</option>
                                    {classes
                                        .filter(
                                            (schoolClass) =>
                                                schoolClass.name ===
                                                structureForm.data.class_name,
                                        )
                                        .map((schoolClass) => (
                                            <option
                                                key={`${schoolClass.name}-${schoolClass.section}-${schoolClass.id}`}
                                                value={schoolClass.section}
                                            >
                                                {schoolClass.section}
                                            </option>
                                        ))}
                                </select>
                            </label>
                            <FormInput label="Fee title" value={structureForm.data.title} onChange={(value) => structureForm.setData('title', value)} placeholder="Annual fee 2026-27" />
                            <FormInput label="Amount" type="number" value={structureForm.data.amount} onChange={(value) => structureForm.setData('amount', value)} />
                            <FormInput label="Due date" type="date" value={structureForm.data.due_date} onChange={(value) => structureForm.setData('due_date', value)} />
                            <FormTextarea label="Description" value={structureForm.data.description} onChange={(value) => structureForm.setData('description', value)} />
                            <PrimaryButton type="submit" disabled={structureForm.processing}>
                                {structureForm.processing ? 'Creating...' : 'Create and assign fee plan'}
                            </PrimaryButton>
                        </form>
                    </div>
                </section>
            ) : null}

            {permissions.can_manage && structures.length > 0 ? (
                <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-6 shadow-sm dark:bg-white/5">
                    <div className="mb-5 flex items-center justify-between gap-4">
                        <div>
                            <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                Class fee plans
                            </div>
                            <h2 className="mt-2 text-xl font-semibold text-[var(--dashboard-heading)]">
                                Current session structures
                            </h2>
                        </div>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-2">
                        {structures.map((structure) => (
                            <div
                                key={structure.id}
                                className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-5"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <div className="text-lg font-semibold text-[var(--dashboard-heading)]">
                                            {structure.title}
                                        </div>
                                        <div className="mt-1 text-sm text-[var(--dashboard-muted)]">
                                            {structure.class_name} • {structure.session_name}
                                        </div>
                                    </div>
                                    <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                        INR {structure.amount}
                                    </div>
                                </div>
                                <div className="mt-4 grid gap-2 text-sm text-[var(--dashboard-muted)] sm:grid-cols-3">
                                    <div>Paid: {structure.paid_count}</div>
                                    <div>Pending: {structure.pending_count}</div>
                                    <div>Exempted: {structure.exempted_count}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ) : null}

            <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-white/85 p-6 shadow-sm dark:bg-white/5">
                <div className="flex flex-wrap items-end gap-4">
                    <div className="min-w-[220px] flex-1">
                        <label className="mb-2 block text-sm font-medium text-[var(--dashboard-heading)]">
                            Search student
                        </label>
                        <input
                            className="w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            placeholder="Search by name, admission number, or email"
                        />
                    </div>
                    <div className="min-w-[160px]">
                        <label className="mb-2 block text-sm font-medium text-[var(--dashboard-heading)]">
                            Status
                        </label>
                        <select
                            className="w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm"
                            value={selectedStatus}
                            onChange={(event) => setSelectedStatus(event.target.value)}
                        >
                            <option value="">All</option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="exempted">Exempted</option>
                        </select>
                    </div>
                    {permissions.can_view_all ? (
                        <div className="min-w-[180px]">
                            <label className="mb-2 block text-sm font-medium text-[var(--dashboard-heading)]">
                                Class
                            </label>
                            <select
                                className="w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm"
                                value={selectedFilterClassName}
                                onChange={(event) => {
                                    const nextClassName = event.target.value;
                                    setSelectedFilterClassName(nextClassName);
                                    setSelectedFilterSection('');
                                }}
                            >
                                <option value="">All classes</option>
                                {classNames.map((name) => (
                                    <option key={name} value={name}>
                                        {name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    ) : null}
                    {permissions.can_view_all ? (
                        <div className="min-w-[180px]">
                            <label className="mb-2 block text-sm font-medium text-[var(--dashboard-heading)]">
                                Section
                            </label>
                            <select
                                className="w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm"
                                value={selectedFilterSection}
                                onChange={(event) => {
                                    const nextSection = event.target.value;
                                    setSelectedFilterSection(nextSection);
                                }}
                                disabled={!selectedFilterClassName}
                            >
                                <option value="">All sections</option>
                                {classes
                                    .filter(
                                        (schoolClass) =>
                                            schoolClass.name ===
                                            selectedFilterClassName,
                                    )
                                    .map((schoolClass) => (
                                        <option
                                            key={`${schoolClass.name}-${schoolClass.section}-${schoolClass.id}`}
                                            value={schoolClass.section}
                                        >
                                            {schoolClass.section}
                                        </option>
                                    ))}
                            </select>
                        </div>
                    ) : null}
                    <div className="min-w-[180px]">
                        <button
                            type="button"
                            className="w-full rounded-[16px] bg-[var(--dashboard-button)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                            onClick={fetchStudents}
                        >
                            Fetch students
                        </button>
                    </div>
                </div>

                <div className="mt-6 overflow-x-auto">
                    {fees.data.length > 0 ? (
                        <table className="min-w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-[var(--dashboard-line)] text-[var(--dashboard-muted)]">
                                    <th className="px-3 py-3 font-medium">Fee</th>
                                    {permissions.can_view_all ? (
                                        <th className="px-3 py-3 font-medium">Student</th>
                                    ) : null}
                                    <th className="px-3 py-3 font-medium">Class</th>
                                    <th className="px-3 py-3 font-medium">Amount</th>
                                    <th className="px-3 py-3 font-medium">Status</th>
                                    <th className="px-3 py-3 font-medium">Due</th>
                                    <th className="px-3 py-3 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {fees.data.map((fee) => (
                                    <tr key={fee.id} className="border-b border-[var(--dashboard-line)]/70">
                                        <td className="px-3 py-4">
                                            <div className="font-medium text-[var(--dashboard-heading)]">
                                                {fee.title}
                                            </div>
                                            {fee.receipt_number ? (
                                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                    Receipt {fee.receipt_number}
                                                </div>
                                            ) : null}
                                            {fee.exemption_reason ? (
                                                <div className="mt-1 text-xs text-amber-700">
                                                    {fee.exemption_reason}
                                                </div>
                                            ) : null}
                                        </td>
                                        {permissions.can_view_all ? (
                                            <td className="px-3 py-4">
                                                <div className="font-medium text-[var(--dashboard-heading)]">
                                                    {fee.student_name}
                                                </div>
                                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                    {fee.admission_number || 'No admission no.'}
                                                </div>
                                            </td>
                                        ) : null}
                                        <td className="px-3 py-4 text-[var(--dashboard-muted)]">
                                            {fee.class_name || 'Not assigned'}
                                        </td>
                                        <td className="px-3 py-4">
                                            <div className="font-medium text-[var(--dashboard-heading)]">
                                                INR {fee.amount}
                                            </div>
                                            {Number(fee.exempted_amount) > 0 ? (
                                                <div className="mt-1 text-xs text-[var(--dashboard-muted)]">
                                                    Base INR {fee.base_amount} • Exempted INR {fee.exempted_amount}
                                                </div>
                                            ) : null}
                                        </td>
                                        <td className="px-3 py-4">
                                            <StatusPill status={fee.status} />
                                        </td>
                                        <td className="px-3 py-4 text-[var(--dashboard-muted)]">
                                            {fee.due_date || '-'}
                                        </td>
                                        <td className="px-3 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                {fee.status !== 'paid' && fee.status !== 'exempted' && module_enabled ? (
                                                    <ActionButton
                                                        icon={CreditCard}
                                                        onClick={() => launchCheckout(fee.id)}
                                                        disabled={!gateway.configured || payingFeeId === fee.id}
                                                    >
                                                        {payingFeeId === fee.id ? 'Opening...' : 'Pay online'}
                                                    </ActionButton>
                                                ) : null}
                                                {permissions.can_manage && fee.status !== 'paid' ? (
                                                    <ActionButton
                                                        icon={BadgeIndianRupee}
                                                        onClick={() => {
                                                            setSelectedManualFeeId(fee.id);
                                                            manualForm.setData({
                                                                fee_id: String(fee.id),
                                                                paid_at: '',
                                                                payment_reference: '',
                                                                notes: '',
                                                            });
                                                        }}
                                                    >
                                                        Manual collect
                                                    </ActionButton>
                                                ) : null}
                                                {permissions.can_manage && fee.status !== 'paid' ? (
                                                    <ActionButton
                                                        icon={ShieldCheck}
                                                        onClick={() => {
                                                            setSelectedExemptFeeId(fee.id);
                                                            exemptionForm.setData({
                                                                fee_id: String(fee.id),
                                                                exempted_amount: fee.amount,
                                                                reason: fee.exemption_reason || '',
                                                            });
                                                        }}
                                                    >
                                                        Exempt
                                                    </ActionButton>
                                                ) : null}
                                                {fee.receipt_url ? (
                                                    <a
                                                        href={fee.receipt_url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] no-underline"
                                                    >
                                                        <FileText className="size-3.5" />
                                                        Receipt
                                                    </a>
                                                ) : null}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : selected_class_students.length > 0 ? (
                        <div className="space-y-4">
                            <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-4 py-4 text-sm text-[var(--dashboard-muted)]">
                                {filters.class_id
                                    ? 'Students were found in this class, but no fee records are assigned yet. Create a fee plan for this class to generate fee rows.'
                                    : 'No fee records matched the current filters, so the student roster is shown instead.'}
                            </div>
                            <table className="min-w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-[var(--dashboard-line)] text-[var(--dashboard-muted)]">
                                        <th className="px-3 py-3 font-medium">Student</th>
                                        <th className="px-3 py-3 font-medium">Admission No</th>
                                        <th className="px-3 py-3 font-medium">Email</th>
                                        <th className="px-3 py-3 font-medium">Class</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selected_class_students.map((student) => (
                                        <tr key={student.id} className="border-b border-[var(--dashboard-line)]/70">
                                            <td className="px-3 py-4 font-medium text-[var(--dashboard-heading)]">
                                                {student.name}
                                            </td>
                                            <td className="px-3 py-4 text-[var(--dashboard-muted)]">
                                                {student.admission_number || 'No admission no.'}
                                            </td>
                                            <td className="px-3 py-4 text-[var(--dashboard-muted)]">
                                                {student.email || '-'}
                                            </td>
                                            <td className="px-3 py-4 text-[var(--dashboard-muted)]">
                                                {student.class_name || '-'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-5 text-sm text-[var(--dashboard-muted)]">
                            No fee records or students matched the selected filters.
                        </div>
                    )}
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                    {fees.links.map((link, index) => (
                        <button
                            key={`${link.label}-${index}`}
                            type="button"
                            className={`rounded-full px-4 py-2 text-xs font-semibold ${
                                link.active
                                    ? 'bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)]'
                                    : 'border border-[var(--dashboard-line)] text-[var(--dashboard-heading)]'
                            }`}
                            disabled={!link.url}
                            onClick={() => link.url && router.visit(link.url, { preserveScroll: true })}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ))}
                </div>
            </section>

            <Dialog
                open={permissions.can_manage && Boolean(activeManualFee)}
                onOpenChange={(open) => {
                    if (!open) {
                        closeManualModal();
                    }
                }}
            >
                <DialogContent className="max-w-2xl rounded-[28px] border border-[var(--dashboard-line)] bg-white p-0 shadow-xl sm:max-w-2xl [&>button]:right-5 [&>button]:top-5">
                    {activeManualFee ? (
                        <div className="overflow-hidden rounded-[28px]">
                            <DialogHeader className="border-b border-[var(--dashboard-line)] px-6 py-5 text-left">
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Manual collection
                                </div>
                                <DialogTitle className="text-xl font-semibold text-[var(--dashboard-heading)]">
                                    Collect {activeManualFee.title} for {activeManualFee.student_name}
                                </DialogTitle>
                                <DialogDescription className="text-sm leading-6 text-[var(--dashboard-muted)]">
                                    Record an offline payment and update the fee status immediately.
                                </DialogDescription>
                            </DialogHeader>

                            <form
                                className="grid gap-4 px-6 py-6 md:grid-cols-2"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    manualForm.post(routes.manual_collect, {
                                        onSuccess: () => closeManualModal(),
                                    });
                                }}
                            >
                                <FormInput label="Amount" value={`INR ${activeManualFee.amount}`} onChange={() => undefined} disabled />
                                <FormInput label="Paid at" type="date" value={manualForm.data.paid_at} onChange={(value) => manualForm.setData('paid_at', value)} />
                                <FormInput label="Reference number" value={manualForm.data.payment_reference} onChange={(value) => manualForm.setData('payment_reference', value)} />
                                <FormTextarea label="Notes" value={manualForm.data.notes} onChange={(value) => manualForm.setData('notes', value)} />
                                <DialogFooter className="md:col-span-2 border-t border-[var(--dashboard-line)] pt-4 sm:justify-between">
                                    <SecondaryButton onClick={closeManualModal}>
                                        Cancel
                                    </SecondaryButton>
                                    <PrimaryButton type="submit" disabled={manualForm.processing}>
                                        {manualForm.processing ? 'Saving...' : 'Mark as paid'}
                                    </PrimaryButton>
                                </DialogFooter>
                            </form>
                        </div>
                    ) : null}
                </DialogContent>
            </Dialog>

            <Dialog
                open={permissions.can_manage && Boolean(activeExemptFee)}
                onOpenChange={(open) => {
                    if (!open) {
                        closeExemptModal();
                    }
                }}
            >
                <DialogContent className="max-w-2xl rounded-[28px] border border-[var(--dashboard-line)] bg-white p-0 shadow-xl sm:max-w-2xl [&>button]:right-5 [&>button]:top-5">
                    {activeExemptFee ? (
                        <div className="overflow-hidden rounded-[28px]">
                            <DialogHeader className="border-b border-[var(--dashboard-line)] px-6 py-5 text-left">
                                <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                    Fee exemption
                                </div>
                                <DialogTitle className="text-xl font-semibold text-[var(--dashboard-heading)]">
                                    Add exemption for {activeExemptFee.student_name}
                                </DialogTitle>
                                <DialogDescription className="text-sm leading-6 text-[var(--dashboard-muted)]">
                                    Apply a partial or full exemption and save the reason with the fee record.
                                </DialogDescription>
                            </DialogHeader>

                            <form
                                className="grid gap-4 px-6 py-6 md:grid-cols-2"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    exemptionForm.post(routes.exempt, {
                                        onSuccess: () => closeExemptModal(),
                                    });
                                }}
                            >
                                <FormInput label="Base amount" value={`INR ${activeExemptFee.base_amount}`} onChange={() => undefined} disabled />
                                <FormInput label="Exempted amount" type="number" value={exemptionForm.data.exempted_amount} onChange={(value) => exemptionForm.setData('exempted_amount', value)} />
                                <div className="md:col-span-2">
                                    <FormTextarea label="Reason" value={exemptionForm.data.reason} onChange={(value) => exemptionForm.setData('reason', value)} />
                                </div>
                                <DialogFooter className="md:col-span-2 border-t border-[var(--dashboard-line)] pt-4 sm:justify-between">
                                    <SecondaryButton onClick={closeExemptModal}>
                                        Cancel
                                    </SecondaryButton>
                                    <PrimaryButton type="submit" disabled={exemptionForm.processing}>
                                        {exemptionForm.processing ? 'Saving...' : 'Save exemption'}
                                    </PrimaryButton>
                                </DialogFooter>
                            </form>
                        </div>
                    ) : null}
                </DialogContent>
            </Dialog>
        </div>
    );
}

function StatusPill({ status }: { status: string }) {
    const styleMap: Record<string, string> = {
        paid: 'bg-emerald-100 text-emerald-700',
        pending: 'bg-amber-100 text-amber-700',
        exempted: 'bg-sky-100 text-sky-700',
        overdue: 'bg-rose-100 text-rose-700',
    };

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${styleMap[status] || 'bg-slate-100 text-slate-700'}`}
        >
            {status}
        </span>
    );
}

function StatCard({
    icon: Icon,
    label,
    value,
}: {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-[24px] border border-[var(--dashboard-line)] bg-white/85 p-5 shadow-sm dark:bg-white/5">
            <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-[var(--dashboard-chip)] p-3">
                    <Icon className="size-5 text-[var(--dashboard-heading)]" />
                </div>
                <div>
                    <div className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                        {label}
                    </div>
                    <div className="mt-1 text-2xl font-semibold text-[var(--dashboard-heading)]">
                        {value}
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-[22px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/60 p-4">
            <div className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--dashboard-muted)]">
                {label}
            </div>
            <div className="mt-2 text-base font-semibold text-[var(--dashboard-heading)]">
                {value}
            </div>
        </div>
    );
}

function Pill({ label }: { label: string }) {
    return (
        <span className="rounded-full border border-white/18 bg-black/10 px-3 py-1 text-xs font-semibold text-white/88">
            {label}
        </span>
    );
}

function ActionButton({
    icon: Icon,
    onClick,
    disabled,
    children,
}: {
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
    disabled?: boolean;
    children: React.ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--dashboard-line)] px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] disabled:opacity-60"
        >
            <Icon className="size-3.5" />
            {children}
        </button>
    );
}

function PrimaryButton({
    children,
    type = 'button',
    disabled,
}: {
    children: React.ReactNode;
    type?: 'button' | 'submit';
    disabled?: boolean;
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            className="inline-flex items-center justify-center rounded-[18px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] disabled:opacity-60"
        >
            {children}
        </button>
    );
}

function SecondaryButton({
    children,
    onClick,
}: {
    children: React.ReactNode;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center justify-center rounded-[18px] border border-[var(--dashboard-line)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
        >
            {children}
        </button>
    );
}

function FormInput({
    label,
    value,
    onChange,
    type = 'text',
    placeholder,
    disabled,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
    disabled?: boolean;
}) {
    return (
        <label className="grid gap-2 text-sm">
            <span className="font-medium text-[var(--dashboard-heading)]">{label}</span>
            <input
                type={type}
                value={value}
                disabled={disabled}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm disabled:bg-slate-100"
            />
        </label>
    );
}

function FormTextarea({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label className="grid gap-2 text-sm">
            <span className="font-medium text-[var(--dashboard-heading)]">{label}</span>
            <textarea
                value={value}
                onChange={(event) => onChange(event.target.value)}
                rows={4}
                className="rounded-[16px] border border-[var(--dashboard-line)] bg-white px-4 py-3 text-sm"
            />
        </label>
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

FeesIndex.layout = (page: React.ReactElement<{ mode?: 'manage' | 'student' }>) =>
    page.props.mode === 'student' ? (
        <StudentLayout title="Fees">{page}</StudentLayout>
    ) : (
        <TenantLayout title="Fees">{page}</TenantLayout>
    );
