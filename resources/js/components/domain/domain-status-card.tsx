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
            className={`rounded-[20px] border px-4 py-4 text-sm shadow-sm ${tone.wrapper} ${className}`.trim()}
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="text-[11px] font-bold tracking-[0.22em] uppercase opacity-75">
                        GoDaddy domain check
                    </div>
                    <div className="mt-2 text-base font-semibold">
                        {result?.normalized_domain || domain}
                    </div>
                    <div className="mt-2 leading-6">
                        {loading
                            ? 'Checking domain registration and expiry details...'
                            : result?.message || 'Checking domain details...'}
                    </div>
                </div>
                {onRefresh ? (
                    <button
                        type="button"
                        className={`rounded-full border px-3 py-2 text-xs font-semibold ${tone.button}`}
                        onClick={onRefresh}
                        disabled={loading}
                    >
                        {loading ? 'Checking...' : 'Check again'}
                    </button>
                ) : null}
            </div>

            {result ? (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                    <MetaItem label="Lookup domain" value={result.lookup_domain || 'Skipped'} />
                    <MetaItem label="Status" value={humanizeStatus(result.status)} />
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
                        value={result.expires_at ? formatDateTime(result.expires_at) : 'Not available'}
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
                <div className="mt-4 rounded-[16px] border border-rose-200 bg-rose-50 px-3 py-3 text-sm text-rose-800">
                    <div className="text-[11px] font-bold tracking-[0.18em] uppercase opacity-70">
                        GoDaddy error
                    </div>
                    <div className="mt-1 break-words">{formatError(result.error)}</div>
                </div>
            ) : null}

            {result?.purchase_url && result.available ? (
                <div className="mt-4">
                    <a
                        href={result.purchase_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex rounded-full border border-current px-3 py-2 text-xs font-semibold no-underline"
                    >
                        Register in GoDaddy
                    </a>
                </div>
            ) : null}

            {result?.renewal_url && result.can_renew ? (
                <div className="mt-4">
                    <a
                        href={result.renewal_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex rounded-full border border-current px-3 py-2 text-xs font-semibold no-underline"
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
        <div className="rounded-[16px] bg-white/60 px-3 py-3 dark:bg-black/10">
            <div className="text-[11px] font-bold tracking-[0.18em] uppercase opacity-65">
                {label}
            </div>
            <div className="mt-1 font-medium">{value}</div>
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
