<?php

namespace App\Providers;

use App\Models\Central\Tenant;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Stancl\Tenancy\Contracts\TenantCouldNotBeIdentifiedException;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Resolvers\DomainTenantResolver;
use Stancl\Tenancy\Tenancy;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
        $this->configureLocalTenantDomainFallback();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }

    protected function configureLocalTenantDomainFallback(): void
    {
        if (! app()->isLocal()) {
            return;
        }

        InitializeTenancyByDomain::$onFail = function (
            TenantCouldNotBeIdentifiedException $exception,
            $request,
            $next
        ) {
            $host = Str::lower($request->getHost());

            if (in_array($host, config('tenancy.central_domains', []), true)) {
                throw $exception;
            }

            $slug = Str::before($host, '.');

            $tenant = Tenant::query()
                ->with('domains')
                ->whereKey($slug)
                ->orWhereHas('domains', function (Builder $query) use ($slug) {
                    $query->where('domain', 'like', $slug.'.%');
                })
                ->first();

            if (! $tenant) {
                throw $exception;
            }

            if (! $tenant->domains->contains('domain', $host)) {
                $tenant->domains()->create([
                    'domain' => $host,
                    'is_primary' => false,
                ]);

                $tenant->load('domains');
                DomainTenantResolver::$currentDomain = $tenant->domains->firstWhere('domain', $host);
            }

            app(Tenancy::class)->initialize($tenant);

            return $next($request);
        };
    }
}
