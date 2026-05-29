export function initShalaDarpanThemeBehavior() {
    if (typeof window === 'undefined') {
        return;
    }

    const run = () => {
        document.documentElement.dataset.shalaDarpanTheme = 'true';
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run, { once: true });
    } else {
        run();
    }
}

initShalaDarpanThemeBehavior();

if (import.meta.hot) {
    import.meta.hot.accept();
}
