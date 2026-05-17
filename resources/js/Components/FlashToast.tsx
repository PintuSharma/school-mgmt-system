import { usePage } from '@inertiajs/react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import React from 'react';

type FlashProps = {
    flash?: {
        success?: string;
        error?: string;
        info?: string;
    };
};

type ToastState = {
    type: 'success' | 'error' | 'info';
    message: string;
    key: string;
} | null;

const TOAST_STYLES = {
    success: {
        card: 'border-emerald-200 bg-white text-emerald-950 shadow-[0_22px_50px_rgba(16,185,129,0.18)]',
        badge: 'bg-emerald-100 text-emerald-700',
        icon: CheckCircle2,
        label: 'Success',
    },
    error: {
        card: 'border-rose-200 bg-white text-rose-950 shadow-[0_22px_50px_rgba(244,63,94,0.18)]',
        badge: 'bg-rose-100 text-rose-700',
        icon: XCircle,
        label: 'Error',
    },
    info: {
        card: 'border-amber-200 bg-white text-amber-950 shadow-[0_22px_50px_rgba(245,158,11,0.18)]',
        badge: 'bg-amber-100 text-amber-700',
        icon: Info,
        label: 'Notice',
    },
} as const;

export default function FlashToast() {
    const page = usePage<FlashProps>();
    const flash = page.props.flash ?? {};
    const [toast, setToast] = React.useState<ToastState>(null);

    React.useEffect(() => {
        const nextToast = flash.error
            ? { type: 'error' as const, message: flash.error, key: `error:${flash.error}` }
            : flash.success
              ? { type: 'success' as const, message: flash.success, key: `success:${flash.success}` }
              : flash.info
                ? { type: 'info' as const, message: flash.info, key: `info:${flash.info}` }
                : null;

        if (!nextToast || toast?.key === nextToast.key) {
            return;
        }

        setToast(nextToast);
    }, [flash.error, flash.info, flash.success, toast?.key]);

    React.useEffect(() => {
        if (!toast) {
            return;
        }

        const timeoutId = window.setTimeout(() => setToast(null), 4200);

        return () => window.clearTimeout(timeoutId);
    }, [toast]);

    if (!toast) {
        return null;
    }

    const style = TOAST_STYLES[toast.type];
    const Icon = style.icon;

    return (
        <div className="pointer-events-none fixed right-4 bottom-4 z-[100] w-[min(92vw,380px)] sm:right-6 sm:bottom-6">
            <div
                className={`pointer-events-auto rounded-[22px] border px-4 py-4 backdrop-blur transition-all duration-300 ${style.card}`}
                role="status"
                aria-live="polite"
            >
                <div className="flex items-start gap-3">
                    <div className={`mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full ${style.badge}`}>
                        <Icon className="size-4.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold tracking-[0.2em] uppercase opacity-70">
                            {style.label}
                        </div>
                        <p className="mt-1 text-sm leading-6">
                            {toast.message}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setToast(null)}
                        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Dismiss notification"
                    >
                        <XCircle className="size-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
