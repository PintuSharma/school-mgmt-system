import clsx from 'clsx';
import React from 'react';

type Props = {
    title: string;
    suggestions: string[];
    selectedIndex: number;
    onSelect: (suggestion: string) => void;
};

export default function TypingSuggestions({
    title,
    suggestions,
    selectedIndex,
    onSelect,
}: Props) {
    if (suggestions.length === 0) {
        return null;
    }

    return (
        <div className="rounded-[16px] border border-[var(--dashboard-line)] bg-white/95 p-3 shadow-lg">
            <div className="mb-2 text-[11px] font-bold tracking-[0.16em] text-[var(--dashboard-muted)] uppercase">
                {title}
            </div>
            <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion, index) => (
                    <button
                        key={`${title}-${suggestion}-${index}`}
                        type="button"
                        className={clsx(
                            'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                            selectedIndex === index
                                ? 'border-violet-400 bg-violet-50 text-violet-700'
                                : 'border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] text-[var(--dashboard-heading)]',
                        )}
                        onMouseDown={(event) => {
                            event.preventDefault();
                            onSelect(suggestion);
                        }}
                    >
                        {suggestion}
                    </button>
                ))}
            </div>
        </div>
    );
}
