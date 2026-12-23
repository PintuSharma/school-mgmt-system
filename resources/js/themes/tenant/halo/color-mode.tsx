import * as React from 'react';

export type HaloColorMode = 'dark' | 'light';

type HaloColorModeContextValue = {
    mode: HaloColorMode;
    setMode: (mode: HaloColorMode) => void;
    toggleMode: () => void;
};

const HaloColorModeContext = React.createContext<HaloColorModeContextValue>({
    mode: 'dark',
    setMode: () => {},
    toggleMode: () => {},
});

const STORAGE_KEY = 'halo-atelier-color-mode';

export function HaloColorModeProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const [mode, setModeState] = React.useState<HaloColorMode>(() => {
        if (typeof window === 'undefined') {
            return 'dark';
        }

        const saved = window.localStorage.getItem(STORAGE_KEY);

        return saved === 'light' || saved === 'dark' ? saved : 'dark';
    });

    const setMode = React.useCallback((next: HaloColorMode) => {
        setModeState(next);

        if (typeof window !== 'undefined') {
            window.localStorage.setItem(STORAGE_KEY, next);
        }
    }, []);

    const toggleMode = React.useCallback(() => {
        setMode(mode === 'dark' ? 'light' : 'dark');
    }, [mode, setMode]);

    const value = React.useMemo(
        () => ({ mode, setMode, toggleMode }),
        [mode, setMode, toggleMode],
    );

    return (
        <HaloColorModeContext.Provider value={value}>
            {children}
        </HaloColorModeContext.Provider>
    );
}

export function useHaloColorMode() {
    return React.useContext(HaloColorModeContext);
}
