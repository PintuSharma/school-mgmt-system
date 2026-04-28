import InputError from '@/components/input-error';
import { toKrutiDevCompatibility, transliterateHindiPhonetic } from '@/lib/hindi-input';
import React from 'react';

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

type Props = {
    label: string;
    englishValue: string;
    hindiValue: string;
    krutiValue: string;
    englishError?: string;
    hindiError?: string;
    krutiError?: string;
    onEnglishChange: (value: string) => void;
    onHindiChange: (value: string) => void;
    onKrutiChange: (value: string) => void;
    rows?: number;
};

export default function SectionLanguageFields({
    label,
    englishValue,
    hindiValue,
    krutiValue,
    englishError,
    hindiError,
    krutiError,
    onEnglishChange,
    onHindiChange,
    onKrutiChange,
    rows = 6,
}: Props) {
    const [phoneticValue, setPhoneticValue] = React.useState('');

    React.useEffect(() => {
        const nextValue = toKrutiDevCompatibility(hindiValue);

        if (nextValue !== krutiValue) {
            onKrutiChange(nextValue);
        }
    }, [hindiValue, krutiValue, onKrutiChange]);

    return (
        <div className="grid gap-4 xl:grid-cols-2">
            <div className="space-y-2">
                <label className="block text-sm font-semibold text-[var(--dashboard-heading)]">
                    {label} (English)
                </label>
                <textarea
                    className={inputClassName}
                    rows={rows}
                    value={englishValue}
                    onChange={(event) => onEnglishChange(event.target.value)}
                />
                <InputError className="mt-2" message={englishError} />
            </div>

            <div className="space-y-4">
                <div className="space-y-2 rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4">
                    <label className="block text-sm font-semibold text-[var(--dashboard-heading)]">
                        {label} Hindi phonetic helper
                    </label>
                    <textarea
                        className={inputClassName}
                        rows={3}
                        placeholder="Type like: rajasthan sarkar, pradhanacharya, jila shiksha adhikari"
                        value={phoneticValue}
                        onChange={(event) => {
                            const nextValue = event.target.value;
                            setPhoneticValue(nextValue);
                            onHindiChange(transliterateHindiPhonetic(nextValue));
                        }}
                    />
                    <p className="text-xs leading-5 text-[var(--dashboard-muted)]">
                        This helps users type Hindi with English letters. You can still edit the final Hindi text below.
                    </p>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[var(--dashboard-heading)]">
                        {label} (Hindi)
                    </label>
                    <textarea
                        className={inputClassName}
                        rows={rows}
                        value={hindiValue}
                        onChange={(event) => onHindiChange(event.target.value)}
                    />
                    <InputError className="mt-2" message={hindiError} />
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[var(--dashboard-heading)]">
                        {label} (Kruti Dev legacy field)
                    </label>
                    <textarea
                        className={inputClassName}
                        rows={3}
                        value={krutiValue}
                        onChange={(event) => onKrutiChange(event.target.value)}
                    />
                    <p className="text-xs leading-5 text-[var(--dashboard-muted)]">
                        PDF preview uses Unicode Hindi. This legacy field stays editable for offices that still copy content into a Kruti Dev environment.
                    </p>
                    <InputError className="mt-2" message={krutiError} />
                </div>
            </div>
        </div>
    );
}
