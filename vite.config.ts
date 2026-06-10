import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig, loadEnv } from 'vite';

function parseBoolean(value: string | undefined): boolean {
    return value === 'true' || value === '1' || value === 'yes';
}

function trimTrailingSlash(value: string): string {
    return value.replace(/\/+$/, '');
}

function resolveLiveDevServerConfig(
    env: Record<string, string>,
): Record<string, unknown> | null {
    if (!parseBoolean(env.ENABLE_LIVE_DEV_MODE)) {
        return null;
    }

    const port = Number(env.LIVE_DEV_VITE_PORT || env.VITE_PORT || 5173);
    const host = env.LIVE_DEV_VITE_HOST || '0.0.0.0';
    const appUrlHost = env.APP_URL
        ? (() => {
              try {
                  return new URL(env.APP_URL).hostname;
              } catch {
                  return null;
              }
          })()
        : null;
    const origin = trimTrailingSlash(
        env.LIVE_DEV_VITE_URL ||
            `http://${env.LIVE_DEV_VITE_PUBLIC_HOST || appUrlHost || '127.0.0.1'}:${port}`,
    );

    const parsedOrigin = new URL(origin);

    return {
        host,
        port,
        strictPort: true,
        origin,
        hmr: {
            host: parsedOrigin.hostname,
            protocol: parsedOrigin.protocol === 'https:' ? 'wss' : 'ws',
            clientPort: parsedOrigin.port
                ? Number(parsedOrigin.port)
                : parsedOrigin.protocol === 'https:'
                    ? 443
                    : 80,
        },
    };
}

export default defineConfig(({ command, mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    const liveDevServerConfig =
        command === 'serve' ? resolveLiveDevServerConfig(env) : null;

    return {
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
            ...(liveDevServerConfig ?? {}),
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
    };
});
