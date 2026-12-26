<?php

namespace App\Support;

final class DomainRequestType
{
    public const SUBDOMAIN = 'subdomain';

    public const OWNED_DOMAIN = 'owned_domain';

    public const NEW_DOMAIN = 'new_domain';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return [
            self::SUBDOMAIN,
            self::OWNED_DOMAIN,
            self::NEW_DOMAIN,
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        return [
            self::SUBDOMAIN => 'Free school subdomain',
            self::OWNED_DOMAIN => 'Already purchased domain',
            self::NEW_DOMAIN => 'Find new domain',
        ];
    }

    public static function label(?string $value): string
    {
        return self::labels()[$value ?? self::OWNED_DOMAIN] ?? self::labels()[self::OWNED_DOMAIN];
    }

    /**
     * @param  array<string, mixed>  $domainStatus
     */
    public static function isValidDomain(array $domainStatus): bool
    {
        return filled($domainStatus['normalized_domain'] ?? null)
            && filled($domainStatus['lookup_domain'] ?? null);
    }

    /**
     * @param  array<string, mixed>  $domainStatus
     */
    public static function canUseOwnedDomain(array $domainStatus, bool $assignedToTenant): bool
    {
        return self::isValidDomain($domainStatus) && ! $assignedToTenant;
    }

    /**
     * @param  array<string, mixed>  $domainStatus
     */
    public static function canUseNewDomain(array $domainStatus, bool $assignedToTenant): bool
    {
        return self::canUseOwnedDomain($domainStatus, $assignedToTenant)
            && ($domainStatus['status'] ?? null) === 'available';
    }

    /**
     * @param  array<string, mixed>  $domainStatus
     */
    public static function canSubmit(string $requestType, array $domainStatus, bool $assignedToTenant): bool
    {
        return $requestType === self::NEW_DOMAIN
            ? self::canUseNewDomain($domainStatus, $assignedToTenant)
            : self::canUseOwnedDomain($domainStatus, $assignedToTenant);
    }

    /**
     * @param  array<string, mixed>  $domainStatus
     */
    public static function validationMessage(string $requestType, array $domainStatus, bool $assignedToTenant): ?string
    {
        if (! self::isValidDomain($domainStatus)) {
            return 'Enter a valid public domain name.';
        }

        if ($assignedToTenant) {
            return 'This domain is already assigned to another tenant in this app.';
        }

        if ($requestType === self::NEW_DOMAIN && ($domainStatus['status'] ?? null) !== 'available') {
            return 'This new domain is not available yet. Search for a domain that GoDaddy marks as available.';
        }

        return null;
    }
}
