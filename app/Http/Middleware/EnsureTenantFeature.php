<?php

namespace App\Http\Middleware;

use App\Support\TenantFeatureAccess;
use Closure;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureTenantFeature
{
    public function handle(Request $request, Closure $next, string $feature): Response
    {
        if (TenantFeatureAccess::hasForCurrentTenant($feature)) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            abort(Response::HTTP_FORBIDDEN, 'This school plan does not include the requested paid feature.');
        }

        return redirect()
            ->route('tenant.dashboard')
            ->with('error', 'Your current school plan does not include the paid Question Paper Generator module.');
    }
}
