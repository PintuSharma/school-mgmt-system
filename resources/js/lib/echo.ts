import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

declare global {
    interface Window {
        Pusher: typeof Pusher;
    }
}

let echoInstance: Echo<any> | null = null;

export function getEcho(): Echo<any> | null {
    if (typeof window === 'undefined') {
        return null;
    }

    const appKey = import.meta.env.VITE_REVERB_APP_KEY;

    if (!appKey) {
        return null;
    }

    if (echoInstance) {
        return echoInstance;
    }

    window.Pusher = Pusher;

    const scheme = import.meta.env.VITE_REVERB_SCHEME || 'http';
    const forceTLS = scheme === 'https';
    const host = import.meta.env.VITE_REVERB_HOST || window.location.hostname;
    const port = Number.parseInt(
        import.meta.env.VITE_REVERB_PORT || (forceTLS ? '443' : '8080'),
        10,
    );

    echoInstance = new Echo({
        broadcaster: 'reverb',
        key: appKey,
        wsHost: host,
        wsPort: port,
        wssPort: port,
        forceTLS,
        enabledTransports: ['ws', 'wss'],
        authEndpoint: '/broadcasting/auth',
        withCredentials: true,
    });

    return echoInstance;
}
