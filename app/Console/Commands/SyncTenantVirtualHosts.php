<?php

namespace App\Console\Commands;

use App\Models\Central\Tenant;
use App\Services\TenantVirtualHostManager;
use Illuminate\Console\Command;

class SyncTenantVirtualHosts extends Command
{
    protected $signature = 'tenant:vhost-sync
        {tenant? : The tenant id to sync}
        {--all : Sync every tenant that has a domain}';

    protected $description = 'Generate nginx virtual host files for tenant domains.';

    public function __construct(
        protected TenantVirtualHostManager $tenantVirtualHostManager,
    ) {
        parent::__construct();
    }

    public function handle(): int
    {
        if (! $this->tenantVirtualHostManager->isEnabled()) {
            $this->error('Tenant virtual host generation is disabled in configuration.');

            return self::FAILURE;
        }

        $tenantId = $this->argument('tenant');
        $syncAll = (bool) $this->option('all');

        if (! $tenantId && ! $syncAll) {
            $this->error('Provide a tenant id or use the --all option.');

            return self::FAILURE;
        }

        $tenants = Tenant::query()
            ->with('domains')
            ->when($tenantId, fn ($query) => $query->whereKey($tenantId))
            ->get();

        if ($tenantId && $tenants->isEmpty()) {
            $this->error("Tenant [{$tenantId}] was not found.");

            return self::FAILURE;
        }

        $processed = 0;

        foreach ($tenants as $tenant) {
            if ($tenant->domains->isEmpty()) {
                $this->warn("Skipping tenant [{$tenant->id}] because it has no domain.");

                continue;
            }

            $path = $this->tenantVirtualHostManager->syncForTenantOrFail($tenant);
            $this->line("Synced [{$tenant->id}] -> {$path}");
            $processed++;
        }

        $this->info("Tenant virtual host sync complete. Processed {$processed} tenant(s).");

        return self::SUCCESS;
    }
}
