<?php

return [
    'enabled' => (bool) env('ENABLE_LIVE_DEV_MODE', false),
    'vite_url' => (string) env('LIVE_DEV_VITE_URL', ''),
    'vite_host' => (string) env('LIVE_DEV_VITE_HOST', '0.0.0.0'),
    'vite_port' => (int) env('LIVE_DEV_VITE_PORT', 5173),
];
