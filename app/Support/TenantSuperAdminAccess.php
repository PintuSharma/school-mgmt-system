<?php

namespace App\Support;

use App\Models\Central\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\URL;

class TenantSuperAdminAccess
{
    public static function loginUrl(Tenant $tenant, Request $request): string
    {
        $domain = $tenant->domains()->where('is_primary', true)->value('domain')
            ?? $tenant->domains()->value('domain');

        abort_unless($domain, 404, 'Tenant domain is not configured.');

        $path = URL::temporarySignedRoute(
            'tenant.superadmin-access',
            now()->addMinutes(5),
            ['admin' => (string) optional($request->user())->getAuthIdentifier()],
            absolute: false,
        );

        $scheme = parse_url(config('app.url', ''), PHP_URL_SCHEME)
            ?: $request->getScheme();

        return sprintf('%s://%s%s', $scheme, $domain, $path);
    }
}
