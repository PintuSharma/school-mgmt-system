<?php

return [
    'enabled' => (bool) env('TENANT_VHOST_ENABLED', false),
    'strict' => (bool) env('TENANT_VHOST_STRICT', false),
    'listen' => (string) env('TENANT_VHOST_LISTEN', '80'),
    'sites_available_path' => (string) env('TENANT_VHOST_SITES_AVAILABLE_PATH', '/etc/nginx/sites-available'),
    'sites_enabled_path' => (string) env('TENANT_VHOST_SITES_ENABLED_PATH', '/etc/nginx/sites-enabled'),
    'document_root' => (string) env('TENANT_VHOST_DOCUMENT_ROOT', public_path()),
    'index' => (string) env('TENANT_VHOST_INDEX', 'index.php index.html index.htm'),
    'php_fpm_socket' => (string) env('TENANT_VHOST_PHP_FPM_SOCKET', 'unix:/run/php/php8.4-fpm.sock'),
    'access_log_directory' => (string) env('TENANT_VHOST_ACCESS_LOG_DIRECTORY', '/var/log/nginx'),
    'error_log_directory' => (string) env('TENANT_VHOST_ERROR_LOG_DIRECTORY', '/var/log/nginx'),
    'reload_after_write' => (bool) env('TENANT_VHOST_RELOAD_AFTER_WRITE', false),
    'reload_command' => (string) env('TENANT_VHOST_RELOAD_COMMAND', 'nginx -t && systemctl reload nginx'),
    'reload_timeout' => (int) env('TENANT_VHOST_RELOAD_TIMEOUT', 60),
];
