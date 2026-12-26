<?php

use App\Http\Middleware\EnsureCentralDomain;
use App\Http\Middleware\EnsureTenantFeature;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Support\Facades\Route;
use Spatie\Permission\Middleware\PermissionMiddleware;
use Spatie\Permission\Middleware\RoleMiddleware;
use Spatie\Permission\Middleware\RoleOrPermissionMiddleware;
use Stancl\Tenancy\Contracts\TenantCouldNotBeIdentifiedException;
use Stancl\Tenancy\Exceptions\TenantDatabaseDoesNotExistException;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        channels: __DIR__.'/../routes/channels.php',
        health: '/up',
        then: function () {
            if (file_exists(base_path('routes/tenant.php'))) {
                Route::group([], base_path('routes/tenant.php'));
            }
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);
        $middleware->alias([
            'central.domain' => EnsureCentralDomain::class,
            'tenant.feature' => EnsureTenantFeature::class,
            'permission' => PermissionMiddleware::class,
            'role' => RoleMiddleware::class,
            'role_or_permission' => RoleOrPermissionMiddleware::class,
        ]);
        $middleware->redirectGuestsTo(function (Request $request) {
            return $request->is('admin') || $request->is('admin/*')
                ? url('/admin/login')
                : url('/login');
        });
        $middleware->redirectUsersTo(function (Request $request) {
            return $request->is('admin') || $request->is('admin/*')
                ? url('/admin')
                : url('/dashboard');
        });

        $middleware->web(append: [
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->render(function (TenantDatabaseDoesNotExistException $exception, Request $request) {
            if (! $request->expectsJson()) {
                return response('School site is not provisioned yet for this domain.', Response::HTTP_NOT_FOUND);
            }

            return response()->json([
                'message' => 'School site is not provisioned yet for this domain.',
            ], Response::HTTP_NOT_FOUND);
        });

        $exceptions->render(function (TenantCouldNotBeIdentifiedException $exception, Request $request) {
            if (! $request->expectsJson()) {
                return response('School site was not found for this domain.', Response::HTTP_NOT_FOUND);
            }

            return response()->json([
                'message' => 'School site was not found for this domain.',
            ], Response::HTTP_NOT_FOUND);
        });

        $exceptions->render(function (\Throwable $exception, Request $request) {
            if (
                $request->expectsJson()
                || $exception instanceof \Illuminate\Validation\ValidationException
                || $exception instanceof \Illuminate\Auth\AuthenticationException
                || $exception instanceof \Illuminate\Http\Exceptions\HttpResponseException
            ) {
                return null;
            }

            $status = $exception instanceof \Symfony\Component\HttpKernel\Exception\HttpExceptionInterface
                ? $exception->getStatusCode()
                : Response::HTTP_INTERNAL_SERVER_ERROR;

            return response()->view('errors.exception', [
                'status' => $status,
                'message' => $exception->getMessage() ?: ($status === 404 ? 'Page not found.' : 'An unexpected error occurred.'),
                'exceptionClass' => get_class($exception),
                'file' => $exception->getFile(),
                'line' => $exception->getLine(),
                'trace' => $exception->getTraceAsString(),
                'url' => $request->fullUrl(),
                'host' => $request->getHost(),
                'showDetails' => (bool) config('app.debug') || app()->isLocal(),
            ], $status);
        });
    })->create();
