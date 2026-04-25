<?php

use App\Models\Central\Domain;
use App\Models\Central\Tenant;
use App\Services\TenantVirtualHostManager;
use Illuminate\Filesystem\Filesystem;

test('tenant virtual host manager writes nginx config and enabled symlink', function () {
    $root = storage_path('framework/testing/'.uniqid('tenant-vhost-', true));
    $available = $root.'/sites-available';
    $enabled = $root.'/sites-enabled';
    $logs = $root.'/logs';

    config()->set('tenant_vhost.enabled', true);
    config()->set('tenant_vhost.strict', true);
    config()->set('tenant_vhost.sites_available_path', $available);
    config()->set('tenant_vhost.sites_enabled_path', $enabled);
    config()->set('tenant_vhost.access_log_directory', $logs);
    config()->set('tenant_vhost.error_log_directory', $logs);
    config()->set('tenant_vhost.document_root', '/var/www/html/school-mgmt-system/public');
    config()->set('tenant_vhost.php_fpm_socket', 'unix:/run/php/php8.4-fpm.sock');
    config()->set('tenant_vhost.reload_after_write', false);

    $tenant = new Tenant([
        'id' => 'ggsssmandar',
        'name' => 'GGSSS Mandar',
    ]);

    $tenant->setRelation('domains', collect([
        new Domain([
            'domain' => 'ggsssmandar.test',
            'is_primary' => true,
        ]),
    ]));

    $manager = new TenantVirtualHostManager(app(Filesystem::class));
    $configPath = $manager->syncForTenantOrFail($tenant);

    expect($configPath)->toBe($available.'/ggsssmandar_test.conf');
    expect(is_file($configPath))->toBeTrue();
    expect(file_get_contents($configPath))
        ->toContain('# Managed by SchooLms tenant vhost manager')
        ->toContain('server_name ggsssmandar.test;')
        ->toContain('root /var/www/html/school-mgmt-system/public;')
        ->toContain('fastcgi_pass unix:/run/php/php8.4-fpm.sock;')
        ->toContain('access_log '.$logs.'/ggsssmandar_test_access.log;')
        ->toContain('error_log '.$logs.'/ggsssmandar_test_error.log;');

    $enabledPath = $enabled.'/ggsssmandar_test.conf';

    expect(is_link($enabledPath))->toBeTrue();
    expect(readlink($enabledPath))->toBe($configPath);

    app(Filesystem::class)->deleteDirectory($root);
});

test('tenant virtual host manager forgets generated nginx files', function () {
    $root = storage_path('framework/testing/'.uniqid('tenant-vhost-', true));
    $available = $root.'/sites-available';
    $enabled = $root.'/sites-enabled';
    $logs = $root.'/logs';

    config()->set('tenant_vhost.enabled', true);
    config()->set('tenant_vhost.strict', true);
    config()->set('tenant_vhost.sites_available_path', $available);
    config()->set('tenant_vhost.sites_enabled_path', $enabled);
    config()->set('tenant_vhost.access_log_directory', $logs);
    config()->set('tenant_vhost.error_log_directory', $logs);
    config()->set('tenant_vhost.reload_after_write', false);

    $tenant = new Tenant([
        'id' => 'ggsssmandar',
    ]);

    $tenant->setRelation('domains', collect([
        new Domain([
            'domain' => 'ggsssmandar.test',
            'is_primary' => true,
        ]),
    ]));

    $manager = new TenantVirtualHostManager(app(Filesystem::class));
    $configPath = $manager->syncForTenantOrFail($tenant);
    $enabledPath = $enabled.'/ggsssmandar_test.conf';

    expect(is_file($configPath))->toBeTrue();
    expect(is_link($enabledPath))->toBeTrue();

    $manager->forgetForTenant($tenant);

    expect(file_exists($configPath))->toBeFalse();
    expect(file_exists($enabledPath))->toBeFalse();

    app(Filesystem::class)->deleteDirectory($root);
});
