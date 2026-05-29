import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: [
                'app/**/*.php',
                'bootstrap/**/*.php',
                'config/**/*.php',
                'database/migrations/**/*.php',
                'resources/views/**/*.blade.php',
                'resources/js/**/*.tsx',
                'resources/js/**/*.ts',
                'resources/js/**/*.js',
                'resources/js/**/*.css',
                'resources/css/**/*.css',
                'routes/**/*.php',
            ],
        }),
        react({
            babel: {
                plugins: ['babel-plugin-react-compiler'],
            },
        }),
        tailwindcss(),
        wayfinder({
            formVariants: true,
        }),
    ],
    esbuild: {
        jsx: 'automatic',
    },
    server: {
        watch: {
            usePolling: true,
            interval: 1000,
            ignored: [
                '**/.git/**',
                '**/node_modules/**',
                '**/vendor/**',
                '**/storage/**',
            ],
        },
    },
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) {
                        return undefined;
                    }

                    if (
                        id.includes('/laravel-echo/') ||
                        id.includes('/pusher-js/')
                    ) {
                        return 'realtime-vendor';
                    }

                    if (
                        id.includes('/jquery/') ||
                        id.includes('/select2/')
                    ) {
                        return 'select2-vendor';
                    }

                    if (id.includes('/leaflet/')) {
                        return 'maps-vendor';
                    }

                    if (
                        id.includes('/react/') ||
                        id.includes('/react-dom/') ||
                        id.includes('/scheduler/') ||
                        id.includes('/@inertiajs/') ||
                        id.includes('/axios/') ||
                        id.includes('/lodash-es/') ||
                        id.includes('/qs/') ||
                        id.includes('/laravel-precognition/')
                    ) {
                        return 'framework-vendor';
                    }

                    if (
                        id.includes('/@radix-ui/') ||
                        id.includes('/@headlessui/') ||
                        id.includes('/input-otp/')
                    ) {
                        return 'ui-vendor';
                    }

                    if (id.includes('/lucide-react/')) {
                        return 'icons-vendor';
                    }

                    if (id.includes('/bootstrap/')) {
                        return 'bootstrap-vendor';
                    }

                    return 'framework-vendor';
                },
            },
        },
    },
});
