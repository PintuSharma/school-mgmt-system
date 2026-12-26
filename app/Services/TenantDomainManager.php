<?php

namespace App\Services;

use App\Models\Central\Tenant;
use App\Services\Domains\GoDaddyDomainService;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class TenantDomainManager
{
    public function __construct(
        protected GoDaddyDomainService $goDaddyDomainService,
    ) {}

    /**
     * @return array{domain: string, zone: string, records: array<int, array{type: string, name: string, data: string, ttl: int}>}
     */
    public function pointDomainOrFail(Tenant $tenant, ?string $domain = null): array
    {
        if (! $this->isEnabled()) {
            throw new RuntimeException('Tenant domain pointing is disabled.');
        }

        if (! $this->goDaddyDomainService->configured()) {
            throw new RuntimeException('GoDaddy domain pointing is not configured.');
        }

        $resolvedDomain = $this->resolveDomain($tenant, $domain);
        if ($this->isCentralSubdomain($resolvedDomain)) {
            throw new RuntimeException("Subdomain [{$resolvedDomain}] uses the central wildcard host and does not require GoDaddy DNS pointing.");
        }

        $zone = $this->goDaddyDomainService->resolveLookupDomain($resolvedDomain);

        if ($zone === null) {
            throw new RuntimeException("Domain [{$resolvedDomain}] cannot be pointed automatically.");
        }

        $records = [];
        $primaryRecord = $this->primaryRecord($resolvedDomain, $zone);
        $this->replaceRecord($zone, $primaryRecord);
        $records[] = $primaryRecord;

        $aliasRecord = $this->aliasRecord($resolvedDomain, $zone, $primaryRecord);

        if ($aliasRecord !== null) {
            $this->replaceRecord($zone, $aliasRecord);
            $records[] = $aliasRecord;
        }

        return [
            'domain' => $resolvedDomain,
            'zone' => $zone,
            'records' => $records,
        ];
    }

    protected function isEnabled(): bool
    {
        return (bool) config('tenant_domain.enabled', true);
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

    protected function primaryRecord(string $domain, string $zone): array
    {
        $type = strtoupper(trim((string) config('tenant_domain.primary.type', 'A')));
        $target = trim((string) config('tenant_domain.primary.target', ''));
        $ttl = max((int) config('tenant_domain.primary.ttl', 600), 1);

        if ($target === '') {
            throw new RuntimeException('Set TENANT_DOMAIN_POINTING_PRIMARY_TARGET before pointing domains.');
        }

        $this->validateRecordTarget($type, $target, 'TENANT_DOMAIN_POINTING_PRIMARY_TARGET');

        return [
            'type' => $type,
            'name' => $this->recordName($domain, $zone),
            'data' => $this->normalizeRecordTarget($type, $target),
            'ttl' => $ttl,
        ];
    }

    protected function aliasRecord(string $domain, string $zone, array $primaryRecord): ?array
    {
        if (! (bool) config('tenant_domain.alias.enabled', true)) {
            return null;
        }

        $label = trim((string) config('tenant_domain.alias.label', 'www'));

        if ($label === '') {
            return null;
        }

        $type = strtoupper(trim((string) config('tenant_domain.alias.type', 'CNAME')));
        $configuredTarget = trim((string) config('tenant_domain.alias.target', ''));
        $target = $configuredTarget !== ''
            ? $configuredTarget
            : ($type === 'CNAME' ? $domain : (string) ($primaryRecord['data'] ?? ''));
        $ttl = max((int) config('tenant_domain.alias.ttl', 600), 1);

        if ($target === '') {
            return null;
        }

        $this->validateRecordTarget($type, $target, 'TENANT_DOMAIN_POINTING_ALIAS_TARGET');

        $primaryName = $this->recordName($domain, $zone);

        if ($primaryName === $label || str_starts_with($primaryName, $label.'.')) {
            return null;
        }

        $aliasName = $primaryName === '@'
            ? $label
            : $label.'.'.$primaryName;

        return [
            'type' => $type,
            'name' => $aliasName,
            'data' => $this->normalizeRecordTarget($type, $target),
            'ttl' => $ttl,
        ];
    }

    protected function replaceRecord(string $zone, array $record): void
    {
        $this->client()
            ->put(
                '/v1/domains/'.rawurlencode($zone).'/records/'.rawurlencode($record['type']).'/'.rawurlencode($record['name']),
                [[
                    'data' => $record['data'],
                    'ttl' => $record['ttl'],
                ]]
            )
            ->throw();
    }

    protected function validateRecordTarget(string $type, string $target, string $setting): void
    {
        $normalizedType = strtoupper($type);

        if (! in_array($normalizedType, ['A', 'AAAA', 'CNAME'], true)) {
            throw new RuntimeException("Unsupported DNS record type [{$type}] configured for {$setting}.");
        }

        if ($normalizedType === 'A' && ! filter_var($target, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4)) {
            throw new RuntimeException("{$setting} must be a valid IPv4 address for A records.");
        }

        if ($normalizedType === 'AAAA' && ! filter_var($target, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6)) {
            throw new RuntimeException("{$setting} must be a valid IPv6 address for AAAA records.");
        }
    }

    protected function normalizeRecordTarget(string $type, string $target): string
    {
        if (strtoupper($type) !== 'CNAME') {
            return $target;
        }

        return $this->goDaddyDomainService->normalizeDomain($target);
    }

    protected function resolveDomain(Tenant $tenant, ?string $domain = null): string
    {
        $resolvedDomain = $this->resolveDomainOrNull($tenant, $domain);

        if ($resolvedDomain === null) {
            throw new RuntimeException("Tenant [{$tenant->id}] does not have a primary domain to point.");
        }

        return $resolvedDomain;
    }

    protected function resolveDomainOrNull(Tenant $tenant, ?string $domain = null): ?string
    {
        $candidate = $this->goDaddyDomainService->normalizeDomain($domain);

        if ($candidate !== '') {
            return $candidate;
        }

        $tenant->loadMissing('domains');

        $primaryDomain = $tenant->domains->firstWhere('is_primary', true) ?? $tenant->domains->first();
        $resolvedDomain = $this->goDaddyDomainService->normalizeDomain($primaryDomain?->domain);

        return $resolvedDomain !== '' ? $resolvedDomain : null;
    }

    protected function recordName(string $domain, string $zone): string
    {
        if ($domain === $zone) {
            return '@';
        }

        $suffix = '.'.$zone;

        if (! str_ends_with($domain, $suffix)) {
            throw new RuntimeException("Domain [{$domain}] does not belong to GoDaddy zone [{$zone}].");
        }

        return substr($domain, 0, -strlen($suffix));
    }

    protected function client(): PendingRequest
    {
        $request = Http::baseUrl((string) config('services.godaddy.base_url', 'https://api.godaddy.com'))
            ->acceptJson()
            ->timeout((int) config('services.godaddy.timeout', 10))
            ->withHeaders([
                'Authorization' => 'sso-key '.config('services.godaddy.key').':'.config('services.godaddy.secret'),
            ]);

        if (filled(config('services.godaddy.shopper_id'))) {
            $request = $request->withHeaders([
                'X-Shopper-Id' => (string) config('services.godaddy.shopper_id'),
            ]);
        }

        return $request;
    }
}
