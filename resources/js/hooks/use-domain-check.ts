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
    domain_request_type: string;
    domain_request_type_label: string;
    valid_domain: boolean;
    assigned_to_tenant: boolean;
    can_use_for_owned_domain: boolean;
    can_use_for_new_domain: boolean;
    can_submit_request: boolean;
};

type DomainCheckState = {
    loading: boolean;
    result: DomainCheckResult | null;
    checkedDomain: string;
};

export function useDomainCheck(domain: string, domainRequestType = 'owned_domain') {
    const [state, setState] = React.useState<DomainCheckState>({
        loading: false,
        result: null,
        checkedDomain: '',
    });
    const [refreshKey, setRefreshKey] = React.useState(0);
    const abortControllerRef = React.useRef<AbortController | null>(null);

    React.useEffect(() => {
        const candidate = domain.trim().toLowerCase();

        if (!candidate) {
            setState({
                loading: false,
                result: null,
                checkedDomain: '',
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

            const params = new URLSearchParams({
                domain: candidate,
                domain_request_type: domainRequestType,
            });

            void fetch(`/domain-check?${params.toString()}`, {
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
                        checkedDomain: candidate,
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
                            domain_request_type: domainRequestType,
                            domain_request_type_label:
                                domainRequestType === 'new_domain'
                                    ? 'Find new domain'
                                    : 'Already purchased domain',
                            valid_domain: false,
                            assigned_to_tenant: false,
                            can_use_for_owned_domain: false,
                            can_use_for_new_domain: false,
                            can_submit_request: false,
                        },
                        checkedDomain: candidate,
                    });
                });
        }, 450);

        return () => {
            window.clearTimeout(timeoutId);
            abortControllerRef.current?.abort();
        };
    }, [domain, domainRequestType, refreshKey]);

    return {
        loading: state.loading,
        result: state.result,
        checkedDomain: state.checkedDomain,
        refetch: () => setRefreshKey((value) => value + 1),
    };
}
