<?php

return [
    'enabled' => (bool) env('TENANT_DOMAIN_POINTING_ENABLED', true),
    'primary' => [
        'type' => (string) env('TENANT_DOMAIN_POINTING_PRIMARY_TYPE', 'A'),
        'target' => (string) env('TENANT_DOMAIN_POINTING_PRIMARY_TARGET', ''),
        'ttl' => (int) env('TENANT_DOMAIN_POINTING_PRIMARY_TTL', 600),
    ],
    'alias' => [
        'enabled' => (bool) env('TENANT_DOMAIN_POINTING_ALIAS_ENABLED', true),
        'label' => (string) env('TENANT_DOMAIN_POINTING_ALIAS_LABEL', 'www'),
        'type' => (string) env('TENANT_DOMAIN_POINTING_ALIAS_TYPE', 'CNAME'),
        'target' => (string) env('TENANT_DOMAIN_POINTING_ALIAS_TARGET', ''),
        'ttl' => (int) env('TENANT_DOMAIN_POINTING_ALIAS_TTL', 600),
    ],
];
