<?php

namespace App\Services;

use App\Models\Central\Domain;
use App\Models\Central\Tenant;
use Illuminate\Filesystem\Filesystem;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Symfony\Component\Process\Process;
use Throwable;

class TenantVirtualHostManager
{
    protected const MANAGED_MARKER = '# Managed by SchooLms tenant vhost manager';

    public function __construct(
        protected Filesystem $files,
    ) {}

    public function isEnabled(): bool
    {
        return (bool) config('tenant_vhost.enabled', false);
    }

    public function syncForTenant(Tenant $tenant, ?string $domain = null): ?string
    {
        if (! $this->isEnabled()) {
            return null;
        }

        try {
            return $this->syncForTenantOrFail($tenant, $domain);
        } catch (Throwable $exception) {
            if ($this->isStrict()) {
                throw new RuntimeException(
                    "Unable to provision nginx virtual host for tenant [{$tenant->id}]: {$exception->getMessage()}",
                    previous: $exception,
                );
            }

            Log::warning('Tenant virtual host provisioning failed.', [
                'tenant_id' => $tenant->id,
                'domain' => $domain,
                'error' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    public function syncForTenantOrFail(Tenant $tenant, ?string $domain = null): string
    {
        if (! $this->isEnabled()) {
            throw new RuntimeException('Tenant virtual host provisioning is disabled.');
        }

        return $this->writeConfig($this->resolveDomain($tenant, $domain));
    }

    public function forgetForTenant(Tenant $tenant, ?string $domain = null): void
    {
        if (! $this->isEnabled()) {
            return;
        }

        $resolvedDomain = $this->resolveDomainOrNull($tenant, $domain);

        if ($resolvedDomain === null) {
            return;
        }

        try {
            $this->deleteConfig($resolvedDomain);
        } catch (Throwable $exception) {
            Log::warning('Tenant virtual host cleanup failed.', [
                'tenant_id' => $tenant->id,
                'domain' => $resolvedDomain,
                'error' => $exception->getMessage(),
            ]);
        }
    }

    protected function writeConfig(string $domain): string
    {
        $availablePath = $this->availableSitePath($domain);
        $enabledPath = $this->enabledSitePath($domain);

        if ($this->files->exists($availablePath) && ! $this->isManagedConfig($availablePath)) {
            throw new RuntimeException("Refusing to overwrite unmanaged nginx site config [{$availablePath}].");
        }

        $this->ensureDirectoryExists(dirname($availablePath));
        $this->ensureDirectoryExists(dirname($enabledPath));
        $this->ensureDirectoryExists($this->accessLogDirectory());
        $this->ensureDirectoryExists($this->errorLogDirectory());

        $written = $this->files->put($availablePath, $this->renderConfig($domain));

        if ($written === false) {
            throw new RuntimeException("Unable to write nginx site config [{$availablePath}].");
        }

        $this->ensureEnabledSiteSymlink($availablePath, $enabledPath);

        if ($this->shouldReloadAfterWrite()) {
            $this->reloadNginx();
        }

        return $availablePath;
    }

    protected function deleteConfig(string $domain): void
    {
        $availablePath = $this->availableSitePath($domain);
        $enabledPath = $this->enabledSitePath($domain);

        if (is_link($enabledPath)) {
            $this->files->delete($enabledPath);
        } elseif ($this->files->exists($enabledPath)) {
            throw new RuntimeException("Enabled site path [{$enabledPath}] already exists and is not a symlink.");
        }

        if ($this->files->exists($availablePath)) {
            if (! $this->isManagedConfig($availablePath)) {
                throw new RuntimeException("Refusing to delete unmanaged nginx site config [{$availablePath}].");
            }

            $this->files->delete($availablePath);
        }

        if ($this->shouldReloadAfterWrite()) {
            $this->reloadNginx();
        }
    }

    protected function renderConfig(string $domain): string
    {
        $listen = trim((string) config('tenant_vhost.listen', '80'));
        $documentRoot = rtrim((string) config('tenant_vhost.document_root', public_path()), '/');
        $index = trim((string) config('tenant_vhost.index', 'index.php index.html index.htm'));
        $phpFpmSocket = trim((string) config('tenant_vhost.php_fpm_socket', 'unix:/run/php/php8.4-fpm.sock'));
        $logStem = $this->filenameStem($domain);
        $accessLog = $this->accessLogDirectory().'/'.$logStem.'_access.log';
        $errorLog = $this->errorLogDirectory().'/'.$logStem.'_error.log';
        $managedMarker = self::MANAGED_MARKER;

        return <<<NGINX
{$managedMarker}
server {
    listen {$listen};
    server_name {$domain};

    root {$documentRoot};
    index {$index};

    access_log {$accessLog};
    error_log {$errorLog};

    location / {
        try_files \$uri \$uri/ /index.php?\$query_string;
    }

    location ~ \.php$ {
        include snippets/fastcgi-php.conf;
        fastcgi_pass {$phpFpmSocket};
    }

    location ~ /\.ht {
        deny all;
    }
}
NGINX;
    }

    protected function ensureEnabledSiteSymlink(string $source, string $target): void
    {
        if (is_link($target)) {
            $currentTarget = readlink($target);

            if ($currentTarget === $source) {
                return;
            }

            $this->files->delete($target);
        } elseif ($this->files->exists($target)) {
            throw new RuntimeException("Enabled site path [{$target}] already exists and is not a symlink.");
        }

        if (! symlink($source, $target)) {
            throw new RuntimeException("Unable to create nginx site symlink [{$target}].");
        }
    }

    protected function reloadNginx(): void
    {
        $command = trim((string) config('tenant_vhost.reload_command', ''));

        if ($command === '') {
            return;
        }

        $process = Process::fromShellCommandline($command);
        $process->setTimeout((float) config('tenant_vhost.reload_timeout', 60));
        $process->run();

        if (! $process->isSuccessful()) {
            $output = trim($process->getErrorOutput()."\n".$process->getOutput());

            throw new RuntimeException($output !== ''
                ? "Nginx reload failed: {$output}"
                : 'Nginx reload failed.');
        }
    }

    protected function resolveDomain(Tenant $tenant, ?string $domain = null): string
    {
        $resolvedDomain = $this->resolveDomainOrNull($tenant, $domain);

        if ($resolvedDomain === null) {
            throw new RuntimeException("Tenant [{$tenant->id}] does not have a primary domain to provision.");
        }

        return $resolvedDomain;
    }

    protected function resolveDomainOrNull(Tenant $tenant, ?string $domain = null): ?string
    {
        $candidate = strtolower(trim((string) $domain));

        if ($candidate !== '') {
            return $candidate;
        }

        /** @var Collection<int, Domain> $domains */
        $domains = $tenant->relationLoaded('domains')
            ? $tenant->domains
            : $tenant->domains()->get();

        $primaryDomain = $domains->firstWhere('is_primary', true) ?? $domains->first();
        $value = strtolower(trim((string) $primaryDomain?->domain));

        return $value !== '' ? $value : null;
    }

    protected function availableSitePath(string $domain): string
    {
        return $this->sitesAvailablePath().'/'.$this->filenameStem($domain).'.conf';
    }

    protected function enabledSitePath(string $domain): string
    {
        return $this->sitesEnabledPath().'/'.$this->filenameStem($domain).'.conf';
    }

    protected function filenameStem(string $domain): string
    {
        $sanitized = preg_replace('/[^a-z0-9]+/', '_', strtolower($domain)) ?? '';
        $sanitized = trim($sanitized, '_');

        return $sanitized !== '' ? $sanitized : 'tenant_site';
    }

    protected function ensureDirectoryExists(string $path): void
    {
        if ($path === '') {
            return;
        }

        if ($this->files->isDirectory($path)) {
            return;
        }

        if ($this->files->exists($path)) {
            throw new RuntimeException("Required directory path [{$path}] exists and is not a directory.");
        }

        if (! $this->files->makeDirectory($path, 0755, true)) {
            throw new RuntimeException("Unable to create required directory [{$path}].");
        }
    }

    protected function sitesAvailablePath(): string
    {
        return rtrim((string) config('tenant_vhost.sites_available_path', '/etc/nginx/sites-available'), '/');
    }

    protected function sitesEnabledPath(): string
    {
        return rtrim((string) config('tenant_vhost.sites_enabled_path', '/etc/nginx/sites-enabled'), '/');
    }

    protected function accessLogDirectory(): string
    {
        return rtrim((string) config('tenant_vhost.access_log_directory', '/var/log/nginx'), '/');
    }

    protected function errorLogDirectory(): string
    {
        return rtrim((string) config('tenant_vhost.error_log_directory', '/var/log/nginx'), '/');
    }

    protected function shouldReloadAfterWrite(): bool
    {
        return (bool) config('tenant_vhost.reload_after_write', false);
    }

    protected function isStrict(): bool
    {
        return (bool) config('tenant_vhost.strict', false);
    }

    protected function isManagedConfig(string $path): bool
    {
        if (! is_file($path)) {
            return false;
        }

        return str_contains((string) $this->files->get($path), self::MANAGED_MARKER);
    }
}
