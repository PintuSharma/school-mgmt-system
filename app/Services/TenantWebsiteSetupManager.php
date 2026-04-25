<?php

namespace App\Services;

use App\Models\Central\Tenant;

class TenantWebsiteSetupManager
{
    public function __construct(
        protected TenantVirtualHostManager $tenantVirtualHostManager,
        protected TenantDomainManager $tenantDomainManager,
    ) {}

    public function createVirtualHostOrFail(Tenant $tenant): string
    {
        return $this->tenantVirtualHostManager->syncForTenantOrFail($tenant);
    }

    /**
     * @return array{domain: string, zone: string, records: array<int, array{type: string, name: string, data: string, ttl: int}>}
     */
    public function pointDomainOrFail(Tenant $tenant): array
    {
        return $this->tenantDomainManager->pointDomainOrFail($tenant);
    }

    /**
     * @return array{virtual_host?: string, domain_pointing?: array{domain: string, zone: string, records: array<int, array{type: string, name: string, data: string, ttl: int}>}}
     */
    public function syncAfterApprovalOrFail(
        Tenant $tenant,
        bool $createVirtualHost = true,
        bool $pointDomain = false,
    ): array {
        $results = [];

        if ($createVirtualHost) {
            $results['virtual_host'] = $this->createVirtualHostOrFail($tenant);
        }

        if ($pointDomain) {
            $results['domain_pointing'] = $this->pointDomainOrFail($tenant);
        }

        return $results;
    }
}
