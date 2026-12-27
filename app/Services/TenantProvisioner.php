<?php

namespace App\Services;

use App\Models\Central\Plan;
use App\Models\Central\SchoolWebsiteRequest;
use App\Models\Central\Subscription;
use App\Models\Central\Tenant;
use App\Models\Tenant\User as TenantUser;
use App\Support\SchoolThemeCatalog;
use Database\Seeders\TenantClassSeeder;
use Database\Seeders\TenantRoleAndPermissionSeeder;
use Database\Seeders\TenantSubjectSeeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Symfony\Component\Process\Process;
use Throwable;

class TenantProvisioner
{
    public function __construct(
        protected TenantWebsiteSetupManager $tenantWebsiteSetupManager,
        protected TenantVirtualHostManager $tenantVirtualHostManager,
    ) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function provision(
        array $data,
        ?SchoolWebsiteRequest $websiteRequest = null,
        ?int $approvedBy = null,
        bool $createVirtualHost = true,
    ): Tenant {
        $domain = $this->normalizeDomainInput((string) $data['domain']);

        if (DB::table('domains')->where('domain', $domain)->exists()) {
            throw ValidationException::withMessages([
                'domain' => 'This domain is already assigned to another tenant.',
            ]);
        }

        $plan = Plan::findOrFail($data['plan_id']);
        $themeKey = $data['theme_key'] ?? 'ocean';
        SchoolThemeCatalog::ensureThemeAccessibleForPlan($themeKey, $plan);
        $databaseName = $this->buildTenantDatabaseName((string) $data['slug']);
        $tenant = null;

        try {
            $tenant = Tenant::create([
                'id' => $data['slug'],
                'tenancy_db_name' => $databaseName,
                'name' => $data['name'],
                'plan' => $plan->slug,
                'theme_key' => $themeKey,
                'address' => $data['address'] ?? $data['location'] ?? null,
                'board' => $data['board'] ?? null,
                'latitude' => $this->normalizeCoordinate($data['latitude'] ?? null),
                'longitude' => $this->normalizeCoordinate($data['longitude'] ?? null),
                'principal' => $data['principal'] ?? null,
                'phone' => $data['phone'] ?? null,
                'email' => $data['email'] ?? null,
                'slogan' => $data['slogan'] ?? null,
                'established' => $data['established'] ?? null,
                'overview' => $data['overview'] ?? null,
                'hero_title' => $data['hero_title'] ?? null,
                'hero_description' => $data['hero_description'] ?? null,
                'admission_note' => $data['admission_note'] ?? null,
                'logo_url' => $data['logo_url'] ?? null,
            ]);

            $tenant->domains()->create([
                'domain' => $domain,
                'is_primary' => true,
            ]);

            if (app()->environment(['local', 'testing']) || (bool) config('tenant_vhost.sync_hosts', false)) {
                try {
                    $this->addLocalHostsEntry($domain);
                } catch (Throwable $exception) {
                    Log::warning('Automatic /etc/hosts entry skipped during provisioning.', [
                        'domain' => $domain,
                        'error' => $exception->getMessage(),
                    ]);
                }
            }

            $this->ensureTenantDatabaseIsReady($tenant);

            $adminEmail = filled($data['tenant_admin_email'] ?? null)
                ? (string) $data['tenant_admin_email']
                : 'admin@'.$domain;

            $adminPassword = (string) ($data['tenant_admin_password'] ?? 'password');
            $adminName = (string) ($data['tenant_admin_name'] ?? 'Admin');

            $tenant->run(function () use ($adminEmail, $adminPassword, $adminName) {
                app(TenantRoleAndPermissionSeeder::class)->run();
                app(TenantClassSeeder::class)->run();
                app(TenantSubjectSeeder::class)->run();

                TenantUser::updateOrCreate([
                    'email' => $adminEmail,
                ], [
                    'name' => $adminName,
                    'password' => Hash::make($adminPassword),
                ]);

                TenantUser::where('email', $adminEmail)->first()?->syncRoles(['admin']);
            });

            Subscription::create([
                'tenant_id' => $tenant->id,
                'plan_id' => $plan->id,
                'status' => 'active',
                'starts_at' => now(),
                'is_active' => true,
            ]);

            if ($websiteRequest) {
                $websiteRequest->update([
                    'status' => 'approved',
                    'approved_at' => now(),
                    'approved_by' => $approvedBy,
                    'approved_tenant_id' => $tenant->id,
                    'approval_payload' => [
                        'slug' => $tenant->id,
                        'domain' => $domain,
                        'theme_key' => $themeKey,
                        'plan_id' => $plan->id,
                    ],
                ]);
            }
        } catch (Throwable $exception) {
            $this->cleanupFailedProvisioning($tenant);

            throw ValidationException::withMessages([
                'provisioning' => 'Tenant provisioning failed: '.$exception->getMessage(),
            ]);
        }

        return $tenant;
    }

    public function normalizeDomainInput(string $domain): string
    {
        $candidate = trim(Str::lower($domain));

        if (! str_contains($candidate, '://')) {
            $candidate = 'http://'.$candidate;
        }

        return parse_url($candidate, PHP_URL_HOST) ?: trim(Str::lower($domain));
    }

    public function buildTenantDatabaseName(string $slug): string
    {
        $normalizedSlug = str_replace('-', '_', $slug);

        return config('tenancy.database.prefix', 'school_')
            .$normalizedSlug
            .config('tenancy.database.suffix', '');
    }

    protected function normalizeCoordinate(mixed $value): ?float
    {
        if (! filled($value) || ! is_numeric($value)) {
            return null;
        }

        return (float) $value;
    }

    protected function cleanupFailedProvisioning(?Tenant $tenant): void
    {
        if (! $tenant) {
            return;
        }

        $this->tenantVirtualHostManager->forgetForTenant($tenant);

        try {
            DB::connection(config('tenancy.database.central_connection', config('database.default')))
                ->transaction(function () use ($tenant) {
                    Subscription::where('tenant_id', $tenant->id)->delete();
                    $tenant->domains()->delete();
                    $tenant->delete();
                });
        } catch (Throwable) {
        }
    }

    protected function ensureTenantDatabaseIsReady(Tenant $tenant): void
    {
        $tenant->database()->makeCredentials();
        $manager = $tenant->database()->manager();
        $databaseName = $tenant->database()->getName();

        if (! $databaseName) {
            throw new RuntimeException('Tenant database name could not be resolved.');
        }

        if (! $manager->databaseExists($databaseName)) {
            $manager->createDatabase($tenant);
        }

        $exitCode = Artisan::call('tenants:migrate', [
            '--tenants' => [$tenant->id],
            '--force' => true,
        ]);

        if ($exitCode !== 0) {
            throw new RuntimeException('Tenant database migrations failed: '.trim(Artisan::output()));
        }
    }

    /**
     * @return array{ip: string, domain: string, already_exists: bool}
     */
    public function addLocalHostsEntry(string $domain): array
    {
        $cleanDomain = strtolower(trim($domain));
        if ($cleanDomain === '' || ! preg_match('/^[a-z0-9.-]+$/i', $cleanDomain)) {
            throw new RuntimeException('A valid domain name is required to update /etc/hosts.');
        }

        $hostsPath = '/etc/hosts';
        $content = is_readable($hostsPath) ? (string) @file_get_contents($hostsPath) : '';
        $ip = $this->resolveLocalHostsIp($content);

        if ($content !== '' && preg_match('/(?:^|\s)'.preg_quote($cleanDomain, '/').'(?:\s|$)/m', $content)) {
            return [
                'ip' => $ip,
                'domain' => $cleanDomain,
                'already_exists' => true,
            ];
        }

        $leadingNewline = ($content !== '' && ! str_ends_with($content, "\n")) ? "\n" : '';
        $entry = "{$leadingNewline}{$ip} {$cleanDomain}\n";

        if (is_writable($hostsPath)) {
            if (@file_put_contents($hostsPath, $entry, FILE_APPEND | LOCK_EX) === false) {
                throw new RuntimeException("Unable to write {$ip} {$cleanDomain} to /etc/hosts.");
            }

            return [
                'ip' => $ip,
                'domain' => $cleanDomain,
                'already_exists' => false,
            ];
        }

        $prefix = trim((string) config('tenant_vhost.privileged_command_prefix', 'sudo -n'));
        $command = ($prefix !== '' ? "{$prefix} " : '').'tee -a /etc/hosts >/dev/null';
        $process = Process::fromShellCommandline($command);
        $process->setInput($entry);
        $process->setTimeout(10);
        $process->run();

        if (! $process->isSuccessful()) {
            $error = trim($process->getErrorOutput()) ?: 'Permission denied running tee -a /etc/hosts.';
            Log::warning('Unable to append domain to /etc/hosts.', [
                'domain' => $cleanDomain,
                'ip' => $ip,
                'error' => $error,
            ]);

            throw new RuntimeException("Could not add {$ip} {$cleanDomain} to /etc/hosts: {$error}");
        }

        return [
            'ip' => $ip,
            'domain' => $cleanDomain,
            'already_exists' => false,
        ];
    }

    protected function resolveLocalHostsIp(string $hostsContent): string
    {
        $configuredIp = trim((string) config('tenant_vhost.hosts_ip', ''));
        if ($configuredIp !== '' && filter_var($configuredIp, FILTER_VALIDATE_IP)) {
            return $configuredIp;
        }

        $centralDomains = array_values(array_filter(
            array_map(
                static fn ($d): string => strtolower(trim((string) $d)),
                (array) config('tenancy.central_domains', [])
            ),
            static fn (string $d): bool => $d !== '' && $d !== 'localhost' && ! filter_var($d, FILTER_VALIDATE_IP)
        ));

        if ($hostsContent !== '' && $centralDomains !== []) {
            foreach ($centralDomains as $centralDomain) {
                if (preg_match('/^\s*([0-9]+\.[0-9]+\.[0-9]+\.[0-9]+)\s+.*\b'.preg_quote($centralDomain, '/').'\b/mi', $hostsContent, $matches)) {
                    return $matches[1];
                }
            }
        }

        foreach ($centralDomains as $centralDomain) {
            $resolved = @gethostbyname($centralDomain);
            if (is_string($resolved) && str_starts_with($resolved, '127.') && filter_var($resolved, FILTER_VALIDATE_IP)) {
                return $resolved;
            }
        }

        return '127.0.0.1';
    }
}
