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

        $resolvedDomain = $this->resolveDomain($tenant, $domain);
        if ($this->isCentralSubdomain($resolvedDomain)) {
            return null;
        }

        try {
            return $this->syncForTenantOrFail($tenant, $resolvedDomain);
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

        $resolvedDomain = $this->resolveDomain($tenant, $domain);
        if ($this->isCentralSubdomain($resolvedDomain)) {
            throw new RuntimeException("Nginx virtual host is only created for custom domains. Subdomain [{$resolvedDomain}] is served by the central wildcard virtual host.");
        }

        return $this->writeConfig($resolvedDomain);
    }

    public function syncForDomainOrFail(string $domain): string
    {
        if (! $this->isEnabled()) {
            throw new RuntimeException('Tenant virtual host provisioning is disabled.');
        }

        $resolvedDomain = strtolower(trim($domain));
        if ($resolvedDomain === '' || ! preg_match('/^[a-z0-9.-]+$/i', $resolvedDomain)) {
            throw new RuntimeException('A valid domain is required to create a virtual host.');
        }

        if ($this->isCentralSubdomain($resolvedDomain)) {
            throw new RuntimeException("Nginx virtual host is only created for custom domains. Subdomain [{$resolvedDomain}] is served by the central wildcard virtual host.");
        }

        return $this->writeConfig($resolvedDomain);
    }

    protected function isCentralSubdomain(string $domain): bool
    {
        $normalized = strtolower(trim($domain));

        foreach ((array) config('tenancy.central_domains', []) as $centralDomain) {
            $base = strtolower(trim((string) $centralDomain));
            if ($base === '' || $base === 'localhost' || filter_var($base, FILTER_VALIDATE_IP)) {
                continue;
            }

            if (str_ends_with($normalized, '.'.$base)) {
                return true;
            }
        }

        return false;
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

        $this->writeFile($availablePath, $this->renderConfig($domain));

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
            $this->deletePath($enabledPath);
        } elseif ($this->files->exists($enabledPath)) {
            throw new RuntimeException("Enabled site path [{$enabledPath}] already exists and is not a symlink.");
        }

        if ($this->files->exists($availablePath)) {
            if (! $this->isManagedConfig($availablePath)) {
                throw new RuntimeException("Refusing to delete unmanaged nginx site config [{$availablePath}].");
            }

            $this->deletePath($availablePath);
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

            $this->deletePath($target);
        } elseif ($this->files->exists($target)) {
            throw new RuntimeException("Enabled site path [{$target}] already exists and is not a symlink.");
        }

        if ($this->usesPrivilegedCommands()) {
            $this->runArgumentCommand(
                ['ln', '-sfn', $source, $target],
                'Unable to create nginx site symlink',
                true,
            );

            return;
        }

        if (! symlink($source, $target)) {
            throw new RuntimeException("Unable to create nginx site symlink [{$target}].");
        }
    }

    protected function reloadNginx(): void
    {
        $testCommand = trim((string) config('tenant_vhost.reload_test_command', ''));
        $applyCommand = trim((string) config('tenant_vhost.reload_apply_command', ''));
        $command = trim((string) config('tenant_vhost.reload_command', ''));
        $timeout = (float) config('tenant_vhost.reload_timeout', 60);

        if ($testCommand !== '' && $applyCommand !== '') {
            $this->runConfiguredCommand(
                $testCommand,
                'Nginx config test failed',
                $this->usesPrivilegedCommands(),
                $timeout,
            );
            $this->runConfiguredCommand(
                $applyCommand,
                'Nginx reload failed',
                $this->usesPrivilegedCommands(),
                $timeout,
            );

            return;
        }

        if ($command === '') {
            return;
        }

        $this->runShellCommand(
            $command,
            'Nginx reload failed',
            $this->usesPrivilegedCommands(),
            $timeout,
        );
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

        if ($this->usesPrivilegedCommands()) {
            $this->runArgumentCommand(
                ['mkdir', '-p', $path],
                'Unable to create required directory',
                true,
            );

            return;
        }

        if (! $this->files->makeDirectory($path, 0755, true)) {
            throw new RuntimeException("Unable to create required directory [{$path}].");
        }
    }

    protected function writeFile(string $path, string $contents): void
    {
        if (! $this->usesPrivilegedCommands()) {
            $written = $this->files->put($path, $contents);

            if ($written === false) {
                throw new RuntimeException("Unable to write nginx site config [{$path}].");
            }

            return;
        }

        $temporaryPath = tempnam(sys_get_temp_dir(), 'tenant-vhost-');

        if ($temporaryPath === false) {
            throw new RuntimeException("Unable to stage nginx site config [{$path}] in a temporary file.");
        }

        try {
            if (file_put_contents($temporaryPath, $contents) === false) {
                throw new RuntimeException("Unable to stage nginx site config [{$path}] in a temporary file.");
            }

            $this->runArgumentCommand(
                ['install', '-D', '-m', '0644', $temporaryPath, $path],
                'Unable to write nginx site config',
                true,
            );
        } finally {
            @unlink($temporaryPath);
        }
    }

    protected function deletePath(string $path): void
    {
        if ($this->usesPrivilegedCommands()) {
            $this->runArgumentCommand(
                ['rm', '-f', $path],
                'Unable to delete nginx path',
                true,
            );

            return;
        }

        $this->files->delete($path);
    }

    protected function runArgumentCommand(array $arguments, string $failureMessage, bool $privileged = false): void
    {
        $process = new Process($this->buildCommandParts($arguments, $privileged));

        $this->runProcess($process, $failureMessage, $privileged);
    }

    protected function runConfiguredCommand(
        string $command,
        string $failureMessage,
        bool $privileged = false,
        float $timeout = 60,
    ): void {
        $arguments = $this->parseSimpleCommand($command);

        if ($arguments !== null) {
            $process = new Process($this->buildCommandParts($arguments, $privileged));
            $this->runProcess($process, $failureMessage, $privileged, $timeout);

            return;
        }

        if ($privileged) {
            throw new RuntimeException("{$failureMessage}: privileged shell commands are not supported for [{$command}].");
        }

        $this->runShellCommand($command, $failureMessage, false, $timeout);
    }

    protected function runShellCommand(
        string $command,
        string $failureMessage,
        bool $privileged = false,
        float $timeout = 60,
    ): void {
        $commandLine = $this->buildShellCommandLine($command, $privileged);
        $process = Process::fromShellCommandline($commandLine);
        $this->runProcess($process, $failureMessage, $privileged, $timeout);
    }

    protected function runProcess(
        Process $process,
        string $failureMessage,
        bool $privileged = false,
        float $timeout = 60,
    ): void {
        $process->setTimeout($timeout);
        $process->run();

        if ($process->isSuccessful()) {
            return;
        }

        $output = trim($process->getErrorOutput()."\n".$process->getOutput());

        if ($privileged && $this->usesPrivilegedCommands() && str_contains(strtolower($output), 'password')) {
            $output .= ' Configure passwordless sudo for the web server user or adjust TENANT_VHOST_PRIVILEGED_COMMAND_PREFIX.';
        }

        throw new RuntimeException($output !== ''
            ? "{$failureMessage}: {$output}"
            : $failureMessage.'.');
    }

    protected function buildCommandParts(array $arguments, bool $privileged = false): array
    {
        return [
            ...$this->commandPrefixParts($privileged),
            ...array_map(
                static fn (mixed $argument): string => (string) $argument,
                $arguments,
            ),
        ];
    }

    protected function buildShellCommandLine(string $command, bool $privileged = false): string
    {
        $prefix = $privileged && $this->usesPrivilegedCommands()
            ? $this->privilegedCommandPrefix()
            : '';

        if ($prefix === '') {
            return $command;
        }

        return "{$prefix} /bin/sh -lc ".escapeshellarg($command);
    }

    protected function commandPrefixParts(bool $privileged = false): array
    {
        if (! $privileged || ! $this->usesPrivilegedCommands()) {
            return [];
        }

        $prefix = $this->privilegedCommandPrefix();

        if ($prefix === '') {
            return [];
        }

        return array_values(array_filter(
            str_getcsv($prefix, ' ', '"', '\\'),
            static fn (?string $part): bool => $part !== null && $part !== '',
        ));
    }

    protected function parseSimpleCommand(string $command): ?array
    {
        $trimmed = trim($command);

        if ($trimmed === '' || preg_match('/[|&;<>()$`]/', $trimmed)) {
            return null;
        }

        $parts = array_values(array_filter(
            str_getcsv($trimmed, ' ', '"', '\\'),
            static fn (?string $part): bool => $part !== null && $part !== '',
        ));

        return $parts !== [] ? $parts : null;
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

    protected function usesPrivilegedCommands(): bool
    {
        return (bool) config('tenant_vhost.use_privileged_commands', false);
    }

    protected function privilegedCommandPrefix(): string
    {
        return trim((string) config('tenant_vhost.privileged_command_prefix', 'sudo -n'));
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
