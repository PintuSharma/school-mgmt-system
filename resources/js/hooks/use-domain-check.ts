import React from 'react';

export type DomainCheckResult = {
    provider: string;
    configured: boolean;
    normalized_domain: string;
    lookup_domain: string;
    status: string;
    message: string;
    available: boolean | null;
    registered: boolean | null;
    managed_in_godaddy: boolean;
    expires_at: string | null;
    renewal_url: string | null;
    can_renew: boolean;
    purchase_url: string | null;
    error: string | null;
    assigned_to_tenant: boolean;
    godaddy_allows_tenant_use: boolean;
    can_use_for_tenant: boolean;
};

type DomainCheckState = {
    loading: boolean;
    result: DomainCheckResult | null;
};

export function useDomainCheck(domain: string) {
    const [state, setState] = React.useState<DomainCheckState>({
        loading: false,
        result: null,
    });
    const [refreshKey, setRefreshKey] = React.useState(0);
    const abortControllerRef = React.useRef<AbortController | null>(null);

    React.useEffect(() => {
        const candidate = domain.trim();

        if (!candidate) {
            setState({
                loading: false,
                result: null,
            });

            return;
        }

        const timeoutId = window.setTimeout(() => {
            abortControllerRef.current?.abort();
            const controller = new AbortController();
            abortControllerRef.current = controller;

            setState((current) => ({
                ...current,
                loading: true,
            }));

            void fetch(`/domain-check?domain=${encodeURIComponent(candidate)}`, {
                headers: {
                    Accept: 'application/json',
                },
                signal: controller.signal,
            })
                .then(async (response) => {
                    if (!response.ok) {
                        throw new Error('Domain check request failed.');
                    }

                    return (await response.json()) as { result: DomainCheckResult };
                })
                .then((payload) => {
                    setState({
                        loading: false,
                        result: payload.result,
                    });
                })
                .catch((error: unknown) => {
                    if (error instanceof DOMException && error.name === 'AbortError') {
                        return;
                    }

                    setState({
                        loading: false,
                        result: {
                            provider: 'godaddy',
                            configured: false,
                            normalized_domain: candidate,
                            lookup_domain: '',
                            status: 'lookup_failed',
                            message: 'Domain check is temporarily unavailable.',
                            available: null,
                            registered: null,
                            managed_in_godaddy: false,
                            expires_at: null,
                            renewal_url: null,
                            can_renew: false,
                            purchase_url: null,
                            error: error instanceof Error ? error.message : null,
                            assigned_to_tenant: false,
                            godaddy_allows_tenant_use: false,
                            can_use_for_tenant: false,
                        },
                    });
                });
        }, 450);

        return () => {
            window.clearTimeout(timeoutId);
            abortControllerRef.current?.abort();
        };
    }, [domain, refreshKey]);

    return {
        loading: state.loading,
        result: state.result,
        refetch: () => setRefreshKey((value) => value + 1),
    };
}
