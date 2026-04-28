import RichTextEditor from '@/Components/OfficialLetters/RichTextEditor';
import { toKrutiDevCompatibility } from '@/lib/hindi-input';
import { previewHtml, resolveOfficialLetterPlaceholders } from '@/lib/official-letter';
import React from 'react';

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
    showEnglish?: boolean;
    showHindi?: boolean;
    placeholders?: Array<{ label: string; value: string }>;
    placeholderContext?: {
        issued_on?: string | null;
        subject_en?: string | null;
        subject_hi?: string | null;
        recipient_en?: string | null;
        recipient_hi?: string | null;
    };
};

export default function SectionLanguageFields({
    label,
    englishValue,
    hindiValue,
    krutiValue,
    englishError,
    hindiError,
    onEnglishChange,
    onHindiChange,
    onKrutiChange,
    rows = 6,
    showEnglish = true,
    showHindi = true,
    placeholders = [],
    placeholderContext,
}: Props) {
    React.useEffect(() => {
        const nextValue = toKrutiDevCompatibility(hindiValue);

        if (nextValue !== krutiValue) {
            onKrutiChange(nextValue);
        }
    }, [hindiValue, krutiValue, onKrutiChange]);

    return (
        <div className="grid gap-4 xl:grid-cols-2">
            {showEnglish ? (
                <div className="space-y-2">
                    <RichTextEditor
                        label={`${label} (English)`}
                        value={englishValue}
                        onChange={onEnglishChange}
                        error={englishError}
                        minHeightClassName={
                            rows >= 8 ? 'min-h-[240px]' : 'min-h-[180px]'
                        }
                        language="english"
                        placeholders={placeholders}
                    />
                </div>
            ) : null}

            {showHindi ? (
                <div className="space-y-4">
                    <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/50 p-4">
                        <RichTextEditor
                            label={`${label} (Hindi)`}
                            value={hindiValue}
                            onChange={onHindiChange}
                            error={hindiError}
                            minHeightClassName={
                                rows >= 8 ? 'min-h-[240px]' : 'min-h-[180px]'
                            }
                            language="hindi"
                            placeholder="Type in Hindi or Hinglish here. Suggestions and voice typing work in the same editor."
                            placeholders={placeholders}
                        />
                    </div>
                    <div className="rounded-[20px] border border-amber-200 bg-amber-50/70 p-4">
                        <div className="text-xs font-bold tracking-[0.18em] text-amber-700 uppercase">
                            Kruti Dev Preview
                        </div>
                        <div
                            className="official-letter-kruti letter-rich mt-3 min-h-20 rounded-[14px] border border-amber-100 bg-white px-4 py-3 text-sm leading-7 text-slate-900"
                            dangerouslySetInnerHTML={{
                                __html:
                                    previewHtml(
                                        resolveOfficialLetterPlaceholders(
                                            krutiValue,
                                            placeholderContext ?? {},
                                        ),
                                    ) || '&nbsp;',
                            }}
                        />
                    </div>

                </div>
            ) : null}
        </div>
    );
}
