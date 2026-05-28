function setTickerState(paused: boolean) {
    const tickers = document.querySelectorAll<HTMLElement>(
        '[data-shala-darpan-ticker]',
    );

    tickers.forEach((ticker) => {
        ticker.style.animationPlayState = paused ? 'paused' : 'running';
    });
}

export function initShalaDarpanThemeBehavior() {
    if (typeof window === 'undefined') {
        return;
    }

    const run = () => {
        const root = document.documentElement;
        root.dataset.shalaDarpanTheme = 'true';

        setTickerState(false);

        document
            .querySelectorAll<HTMLElement>('[data-shala-darpan-ticker]')
            .forEach((ticker) => {
                if (ticker.dataset.shalaDarpanBound === 'true') {
                    return;
                }

                ticker.dataset.shalaDarpanBound = 'true';
                ticker.addEventListener('mouseenter', () => setTickerState(true));
                ticker.addEventListener('mouseleave', () => setTickerState(false));
            });
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', run, { once: true });
    } else {
        run();
    }
}

initShalaDarpanThemeBehavior();
