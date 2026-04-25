<?php

namespace App\Providers;

use App\Console\Commands\SyncTenantVirtualHosts;
use App\Models\Central\Tenant;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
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
        if ($this->app->runningInConsole()) {
            $this->commands([
                SyncTenantVirtualHosts::class,
            ]);
        }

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

            $tenant->database()->makeCredentials();
            $databaseName = $tenant->database()->getName();
            $manager = $tenant->database()->manager();

            if (! $databaseName || ! $manager->databaseExists($databaseName)) {
                throw new NotFoundHttpException("School site for [{$host}] is not provisioned yet.");
            }

            app(Tenancy::class)->initialize($tenant);

            return $next($request);
        };
    }
}
