<?php

namespace App\Services\Domains;

use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Throwable;

class GoDaddyDomainService
{
    /**
     * @return array<string, mixed>
     */
    public function inspect(?string $domain): array
    {
        $normalizedDomain = $this->normalizeDomain($domain);

        if ($normalizedDomain === '') {
            return $this->baseResult('', '', 'invalid', 'Enter a domain to check availability.');
        }

        $lookupDomain = $this->lookupDomain($normalizedDomain);

        if ($lookupDomain === null) {
            return $this->baseResult(
                $normalizedDomain,
                '',
                'unsupported',
                'This looks like a local or unsupported host, so GoDaddy lookup is skipped.',
            );
        }

        if (! $this->configured()) {
            return $this->baseResult(
                $normalizedDomain,
                $lookupDomain,
                'not_configured',
                'GoDaddy lookup is not configured yet.',
            );
        }

        try {
            $availabilityResponse = $this->client()
                ->get('/v1/domains/available', [
                    'domain' => $lookupDomain,
                    'checkType' => 'FAST',
                    'forTransfer' => false,
                ])
                ->throw()
                ->json();

            $available = (bool) Arr::get($availabilityResponse, 'available', false);

            if ($available) {
                return [
                    ...$this->baseResult(
                        $normalizedDomain,
                        $lookupDomain,
                        'available',
                        'This domain is available to register with GoDaddy.',
                    ),
                    'available' => true,
                    'registered' => false,
                    'purchase_url' => $this->purchaseUrl($lookupDomain),
                    'meta' => [
                        'availability' => $availabilityResponse,
                    ],
                ];
            }

            $domainDetails = $this->fetchDomainDetails($lookupDomain);
            $expiresAt = Arr::get($domainDetails, 'expires');
            $renewalUrl = $this->renewalUrl($lookupDomain);
            $managedInGoDaddy = ! empty($domainDetails);

            return [
                ...$this->baseResult(
                    $normalizedDomain,
                    $lookupDomain,
                    'registered',
                    $managedInGoDaddy
                        ? 'This domain is already registered and managed in the connected GoDaddy account.'
                        : 'This domain is already registered. GoDaddy account-level expiry details were not available.',
                ),
                'available' => false,
                'registered' => true,
                'managed_in_godaddy' => $managedInGoDaddy,
                'expires_at' => $expiresAt,
                'renewal_url' => $renewalUrl,
                'can_renew' => filled($renewalUrl),
                'purchase_url' => null,
                'meta' => [
                    'availability' => $availabilityResponse,
                    'details' => $domainDetails,
                ],
            ];
        } catch (Throwable $exception) {
            return [
                ...$this->baseResult(
                    $normalizedDomain,
                    $lookupDomain,
                    'lookup_failed',
                    'GoDaddy could not confirm this domain right now. You can save the tenant and recheck later.',
                ),
                'error' => app()->hasDebugModeEnabled() ? $exception->getMessage() : null,
            ];
        }
    }

    public function configured(): bool
    {
        return filled(config('services.godaddy.key'))
            && filled(config('services.godaddy.secret'));
    }

    /**
     * @param  array<string, mixed>|null  $result
     * @return array<string, mixed>
     */
    public function toPersistenceAttributes(?array $result): array
    {
        if (! is_array($result) || ($result['normalized_domain'] ?? '') === '') {
            return [];
        }

        return [
            'domain_lookup_domain' => ($result['lookup_domain'] ?? null) ?: null,
            'domain_status' => $result['status'] ?? null,
            'domain_checked_at' => now(),
            'domain_expires_at' => $result['expires_at'] ?? null,
            'domain_renewal_url' => $result['renewal_url'] ?? null,
            'domain_status_meta' => $result,
        ];
    }

    public function normalizeDomain(?string $domain): string
    {
        $candidate = trim(Str::lower((string) $domain));

        if ($candidate === '') {
            return '';
        }

        if (! str_contains($candidate, '://')) {
            $candidate = 'http://'.$candidate;
        }

        $host = parse_url($candidate, PHP_URL_HOST);

        return is_string($host) ? trim(Str::lower($host)) : trim(Str::lower((string) $domain));
    }

    public function resolveLookupDomain(?string $domain): ?string
    {
        $normalizedDomain = $this->normalizeDomain($domain);

        if ($normalizedDomain === '') {
            return null;
        }

        return $this->lookupDomain($normalizedDomain);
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

    /**
     * @return array<string, mixed>
     */
    protected function baseResult(
        string $normalizedDomain,
        string $lookupDomain,
        string $status,
        string $message,
    ): array {
        return [
            'provider' => 'godaddy',
            'configured' => $this->configured(),
            'normalized_domain' => $normalizedDomain,
            'lookup_domain' => $lookupDomain,
            'status' => $status,
            'message' => $message,
            'available' => null,
            'registered' => null,
            'managed_in_godaddy' => false,
            'expires_at' => null,
            'renewal_url' => null,
            'can_renew' => false,
            'purchase_url' => null,
            'error' => null,
            'meta' => [],
        ];
    }

    /**
     * @return array<string, mixed>
     */
    protected function fetchDomainDetails(string $domain): array
    {
        try {
            $response = $this->client()
                ->get('/v1/domains/'.$domain);

            if ($response->failed()) {
                return [];
            }

            $payload = $response->json();

            return is_array($payload) ? $payload : [];
        } catch (Throwable) {
            return [];
        }
    }

    protected function lookupDomain(string $normalizedDomain): ?string
    {
        if (
            $normalizedDomain === 'localhost'
            || filter_var($normalizedDomain, FILTER_VALIDATE_IP)
            || Str::endsWith($normalizedDomain, ['.test', '.local', '.localhost', '.invalid', '.example'])
        ) {
            return null;
        }

        $segments = array_values(array_filter(explode('.', $normalizedDomain)));

        if (count($segments) < 2) {
            return null;
        }

        if (count($segments) === 2) {
            return $normalizedDomain;
        }

        $compoundSuffixes = [
            'ac.in',
            'co.in',
            'firm.in',
            'gen.in',
            'ind.in',
            'net.in',
            'org.in',
            'co.uk',
            'org.uk',
        ];

        $lastTwo = implode('.', array_slice($segments, -2));
        $lastThree = implode('.', array_slice($segments, -3));

        if (in_array($lastTwo, $compoundSuffixes, true) && count($segments) >= 3) {
            return $lastThree;
        }

        return $lastTwo;
    }

    protected function purchaseUrl(string $domain): ?string
    {
        $template = (string) config('services.godaddy.purchase_url_template', '');

        return $template !== ''
            ? str_replace(':domain', $domain, $template)
            : null;
    }

    protected function renewalUrl(string $domain): ?string
    {
        $template = (string) config('services.godaddy.renew_url_template', '');

        return $template !== ''
            ? str_replace(':domain', $domain, $template)
            : null;
    }
}
