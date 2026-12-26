import React from 'react';
import type { DomainCheckResult } from '@/hooks/use-domain-check';

type Props = {
    domain: string;
    domainRequestType?: string;
    loading: boolean;
    result: DomainCheckResult | null;
    onRefresh?: () => void;
    className?: string;
};

export function DomainStatusCard({
    domain,
    domainRequestType = 'owned_domain',
    loading,
    result,
    onRefresh,
    className = '',
}: Props) {
    if (!domain.trim()) {
        return null;
    }

    const tone = resolveTone(result?.status ?? '');

    return (
        <div
            className={`rounded-[18px] border px-3.5 py-3 text-xs shadow-sm ${tone.wrapper} ${className}`.trim()}
        >
            <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-bold tracking-[0.2em] uppercase opacity-75">
                        GoDaddy domain check
                    </div>
                    <div className="mt-1 truncate text-sm font-semibold">
                        {result?.normalized_domain || domain}
                    </div>
                    <div className="mt-1 leading-5">
                        {loading
                            ? 'Checking domain registration and expiry details...'
                            : result?.message || 'Checking domain details...'}
                    </div>
                </div>
                {onRefresh ? (
                    <button
                        type="button"
                        className={`shrink-0 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold ${tone.button}`}
                        onClick={onRefresh}
                        disabled={loading}
                    >
                        {loading ? 'Checking...' : 'Check again'}
                    </button>
                ) : null}
            </div>

            {result ? (
                <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                    <MetaItem
                        label="Lookup domain"
                        value={result.lookup_domain || 'Skipped'}
                    />
                    <MetaItem
                        label="Status"
                        value={humanizeStatus(result.status)}
                    />
                    <MetaItem
                        label="Availability"
                        value={
                            result.available === null
                                ? 'Unknown'
                                : result.available
                                  ? 'Available'
                                  : 'Already registered'
                        }
                    />
                    <MetaItem
                        label="Expiration"
                        value={
                            result.expires_at
                                ? formatDateTime(result.expires_at)
                                : 'Not available'
                        }
                    />
                    <MetaItem
                        label="Request mode"
                        value={
                            result.domain_request_type_label ||
                            (domainRequestType === 'new_domain'
                                ? 'Find new domain'
                                : 'Already purchased domain')
                        }
                    />
                    <MetaItem
                        label="App availability"
                        value={
                            result.assigned_to_tenant
                                ? 'Already used in this app'
                                : result.valid_domain
                                  ? 'Available in this app'
                                  : 'Enter a valid public domain'
                        }
                    />
                    <MetaItem
                        label="Submission"
                        value={
                            result.can_submit_request
                                ? 'Ready to continue'
                                : domainRequestType === 'new_domain'
                                  ? 'Needs an available domain'
                                  : 'Fix domain before continuing'
                        }
                    />
                </div>
            ) : null}

            {result?.error ? (
                <div className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                    <div className="text-[10px] font-bold tracking-[0.16em] uppercase opacity-70">
                        GoDaddy error
                    </div>
                    <div className="mt-0.5 break-words">
                        {formatError(result.error)}
                    </div>
                </div>
            ) : null}

            {result?.purchase_url && result.available ? (
                <div className="mt-2.5">
                    <a
                        href={result.purchase_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex rounded-full border border-current px-3 py-1.5 text-xs font-semibold no-underline"
                    >
                        Register in GoDaddy
                    </a>
                </div>
            ) : null}

            {result?.renewal_url && result.can_renew ? (
                <div className="mt-2.5">
                    <a
                        href={result.renewal_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex rounded-full border border-current px-3 py-1.5 text-xs font-semibold no-underline"
                    >
                        Renew in GoDaddy
                    </a>
                </div>
            ) : null}
        </div>
    );
}

function MetaItem({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl bg-white/60 px-2.5 py-2 dark:bg-black/10">
            <div className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-65">
                {label}
            </div>
            <div className="mt-0.5 truncate text-xs font-medium">{value}</div>
        </div>
    );
}

function resolveTone(status: string) {
    if (status === 'available') {
        return {
            wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-900',
            button: 'border-emerald-300 bg-white text-emerald-800',
        };
    }

    if (status === 'registered') {
        return {
            wrapper: 'border-amber-200 bg-amber-50 text-amber-900',
            button: 'border-amber-300 bg-white text-amber-800',
        };
    }

    return {
        wrapper: 'border-slate-200 bg-slate-50 text-slate-900',
        button: 'border-slate-300 bg-white text-slate-700',
    };
}

function humanizeStatus(status: string) {
    return status
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDateTime(value: string) {
    const parsed = new Date(value);

    if (Number.isNaN(parsed.getTime())) {
        return value;
    }

    return parsed.toLocaleString();
}

function formatError(error: string) {
    return error
        .replace(/^HTTP request returned status code \d+:\s*/i, '')
        .replace(/\\n/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}
