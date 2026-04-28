import InputError from '@/components/input-error';
import TypingSuggestions from '@/Components/OfficialLetters/TypingSuggestions';
import {
    englishLetterSuggestions,
    hindiLetterSuggestions,
    matchHindiInputSuggestions,
    matchWordSuggestions,
} from '@/lib/letter-suggestions';
import {
    transliterateHindiExact,
    transliterateHindiPhonetic,
} from '@/lib/hindi-input';
import {
    AlignCenter,
    AlignLeft,
    AlignRight,
    Bold,
    Italic,
    List,
    ListOrdered,
    Mic,
    MicOff,
    RemoveFormatting,
    Table2,
    Underline,
} from 'lucide-react';
import React from 'react';

const editorClassName =
    'min-h-[180px] rounded-b-[16px] border border-t-0 border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none dark:bg-white/5';

type Props = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    placeholder?: string;
    minHeightClassName?: string;
    language?: 'english' | 'hindi';
    placeholders?: Array<{ label: string; value: string }>;
};

type SpeechRecognitionConstructor = new () => {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult: ((event: {
        resultIndex: number;
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
    }) => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
};

const actions = [
    { command: 'bold', icon: Bold, label: 'Bold' },
    { command: 'italic', icon: Italic, label: 'Italic' },
    { command: 'underline', icon: Underline, label: 'Underline' },
    { command: 'insertUnorderedList', icon: List, label: 'Bullet list' },
    { command: 'insertOrderedList', icon: ListOrdered, label: 'Number list' },
];

const alignmentActions = [
    { command: 'justifyLeft', icon: AlignLeft, label: 'Align left' },
    { command: 'justifyCenter', icon: AlignCenter, label: 'Align center' },
    { command: 'justifyRight', icon: AlignRight, label: 'Align right' },
];

export default function RichTextEditor({
    label,
    value,
    onChange,
    error,
    placeholder,
    minHeightClassName = 'min-h-[180px]',
    language = 'english',
    placeholders = [],
}: Props) {
    const editorRef = React.useRef<HTMLDivElement | null>(null);
    const [suggestions, setSuggestions] = React.useState<string[]>([]);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] =
        React.useState(0);
    const [isListening, setIsListening] = React.useState(false);
    const recognitionRef = React.useRef<{
        start: () => void;
        stop: () => void;
    } | null>(null);

    React.useEffect(() => {
        if (!editorRef.current) {
            return;
        }

        if (editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value || '';
        }
    }, [value]);

    const runCommand = (command: string) => {
        editorRef.current?.focus();
        document.execCommand(command);
        onChange(editorRef.current?.innerHTML ?? '');
    };

    const insertPlainTextAtCursor = React.useCallback(
        (text: string) => {
            editorRef.current?.focus();
            document.execCommand('insertText', false, text);
            onChange(editorRef.current?.innerHTML ?? '');
        },
        [onChange],
    );

    const insertHtmlAtCursor = React.useCallback(
        (html: string) => {
            editorRef.current?.focus();
            document.execCommand('insertHTML', false, html);
            onChange(editorRef.current?.innerHTML ?? '');
        },
        [onChange],
    );

    const insertTable = React.useCallback(() => {
        const rowInput = window.prompt('Number of rows', '3');
        const columnInput = window.prompt('Number of columns', '4');
        const rows = Math.max(1, Number(rowInput || '3'));
        const columns = Math.max(1, Number(columnInput || '4'));

        if (!Number.isFinite(rows) || !Number.isFinite(columns)) {
            return;
        }

        const bodyRows = Array.from({ length: rows }, () =>
            `<tr>${Array.from({ length: columns }, () => '<td>&nbsp;</td>').join('')}</tr>`,
        ).join('');

        insertHtmlAtCursor(
            `<table class="official-letter-table"><tbody>${bodyRows}</tbody></table><p></p>`,
        );
    }, [insertHtmlAtCursor]);

    const applyLineHeight = React.useCallback(
        (lineHeight: string) => {
            const selection = window.getSelection();
            const anchorNode = selection?.anchorNode ?? null;
            const anchorElement =
                anchorNode instanceof Element
                    ? anchorNode
                    : anchorNode?.parentElement ?? null;
            const block = anchorElement?.closest('p, div, li, td, th');

            if (block && editorRef.current?.contains(block)) {
                (block as HTMLElement).style.lineHeight = lineHeight;
            } else if (editorRef.current) {
                editorRef.current.style.lineHeight = lineHeight;
            }

            onChange(editorRef.current?.innerHTML ?? '');
        },
        [onChange],
    );

    const updateSuggestionsFromSelection = React.useCallback(() => {
        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            setSuggestions([]);
            return;
        }

        const anchorNode = selection.anchorNode;

        if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
            setSuggestions([]);
            return;
        }

        const text = anchorNode.textContent ?? '';
        const offset = selection.anchorOffset;
        const left = text.slice(0, offset);
        const normalizedLeft = left.replace(/\s+/g, ' ').trimStart();
        const latinWord = left.match(/([A-Za-z]{2,})$/)?.[1] ?? '';
        const devanagariWord =
            left.match(/([\u0900-\u097F]{2,})$/)?.[1] ?? '';
        const romanPhrase =
            normalizedLeft.match(/([A-Za-z]+(?:\s+[A-Za-z]+){0,3})$/)?.[1] ??
            '';
        let nextSuggestions: string[] = [];

        if (language === 'hindi') {
            if (romanPhrase) {
                nextSuggestions = matchHindiInputSuggestions(romanPhrase);
            } else if (devanagariWord) {
                nextSuggestions = matchWordSuggestions(
                    devanagariWord,
                    hindiLetterSuggestions,
                );
            }
        } else {
            nextSuggestions = matchWordSuggestions(
                latinWord,
                englishLetterSuggestions,
            );
        }

        setSuggestions(nextSuggestions);
        setSelectedSuggestionIndex(0);
    }, [language]);

    const insertSuggestion = React.useCallback(
        (suggestion: string) => {
            const selection = window.getSelection();

            if (!selection || selection.rangeCount === 0) {
                return;
            }

            const anchorNode = selection.anchorNode;

            if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
                return;
            }

            const textNode = anchorNode as Text;
            const text = textNode.textContent ?? '';
            const offset = selection.anchorOffset;
            const left = text.slice(0, offset);
            const right = text.slice(offset);
            const pattern = language === 'hindi'
                ? /([A-Za-z\u0900-\u097F]+(?:\s+[A-Za-z\u0900-\u097F]+){0,3})$/
                : /([A-Za-z]+)$/;
            const match = left.match(pattern);

            if (!match) {
                return;
            }

            const start = offset - match[1].length;
            const finalSuggestion =
                language === 'hindi' && /[A-Za-z]/.test(suggestion)
                    ? transliterateHindiPhonetic(suggestion)
                    : suggestion;
            textNode.textContent =
                text.slice(0, start) + finalSuggestion + right;

            const range = document.createRange();
            range.setStart(textNode, start + finalSuggestion.length);
            range.collapse(true);
            selection.removeAllRanges();
            selection.addRange(range);

            setSuggestions([]);
            setSelectedSuggestionIndex(0);
            onChange(editorRef.current?.innerHTML ?? '');
        },
        [language, onChange],
    );

    const convertTrailingRomanWord = React.useCallback(() => {
        if (language !== 'hindi') {
            return false;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return false;
        }

        const anchorNode = selection.anchorNode;

        if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
            return false;
        }

        const textNode = anchorNode as Text;
        const text = textNode.textContent ?? '';
        const offset = selection.anchorOffset;
        const left = text.slice(0, offset);
        const right = text.slice(offset);
        const match = left.match(/([A-Za-z]+(?:\s+[A-Za-z]+){0,3})$/);

        if (!match) {
            return false;
        }

        const converted = transliterateHindiPhonetic(match[1]);
        const start = offset - match[1].length;
        textNode.textContent = text.slice(0, start) + converted + right;

        const range = document.createRange();
        range.setStart(textNode, start + converted.length);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);

        onChange(editorRef.current?.innerHTML ?? '');
        setSuggestions([]);
        setSelectedSuggestionIndex(0);

        return true;
    }, [language, onChange]);

    const convertExactRomanInputAtCursor = React.useCallback(() => {
        if (language !== 'hindi') {
            return false;
        }

        const selection = window.getSelection();

        if (!selection || selection.rangeCount === 0) {
            return false;
        }

        const anchorNode = selection.anchorNode;

        if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
            return false;
        }

        const textNode = anchorNode as Text;
        const text = textNode.textContent ?? '';
        const offset = selection.anchorOffset;
        const left = text.slice(0, offset);
        const right = text.slice(offset);
        const match = left.match(/([A-Za-z]+(?:\s+[A-Za-z]+){0,3})$/);

        if (!match) {
            return false;
        }

        const converted = transliterateHindiExact(match[1]);

        if (!converted) {
            return false;
        }

        const start = offset - match[1].length;
        textNode.textContent = text.slice(0, start) + converted + right;

        const range = document.createRange();
        range.setStart(textNode, start + converted.length);
        range.collapse(true);
        selection.removeAllRanges();
        selection.addRange(range);

        onChange(editorRef.current?.innerHTML ?? '');
        updateSuggestionsFromSelection();

        return true;
    }, [language, onChange, updateSuggestionsFromSelection]);

    const toggleSpeechToText = React.useCallback(() => {
        const SpeechRecognitionApi = (
            window as Window & {
                SpeechRecognition?: SpeechRecognitionConstructor;
                webkitSpeechRecognition?: SpeechRecognitionConstructor;
            }
        ).SpeechRecognition
            ?? (
                window as Window & {
                    webkitSpeechRecognition?: SpeechRecognitionConstructor;
                }
            ).webkitSpeechRecognition;

        if (!SpeechRecognitionApi) {
            window.alert('Speech to text is not supported in this browser.');
            return;
        }

        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            return;
        }

        const recognition = new SpeechRecognitionApi();
        recognition.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.onresult = (event) => {
            let transcript = '';

            for (
                let index = event.resultIndex;
                index < event.results.length;
                index += 1
            ) {
                transcript += event.results[index][0]?.transcript ?? '';
            }

            insertPlainTextAtCursor(transcript);
        };
        recognition.onend = () => {
            setIsListening(false);
        };

        recognitionRef.current = recognition;
        setIsListening(true);
        recognition.start();
    }, [insertPlainTextAtCursor, isListening, language]);

    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            <div className="official-letter-editor rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35">
                <div className="flex flex-wrap gap-2 rounded-t-[16px] border-b border-[var(--dashboard-line)] px-3 py-3">
                    {actions.map((action) => {
                        const Icon = action.icon;

                        return (
                            <button
                                key={action.command}
                                type="button"
                                className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-[var(--dashboard-heading)] shadow-sm"
                                onClick={() => runCommand(action.command)}
                                title={action.label}
                            >
                                <Icon className="size-4" />
                            </button>
                        );
                    })}
                    {alignmentActions.map((action) => {
                        const Icon = action.icon;

                        return (
                            <button
                                key={action.command}
                                type="button"
                                className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-[var(--dashboard-heading)] shadow-sm"
                                onClick={() => runCommand(action.command)}
                                title={action.label}
                            >
                                <Icon className="size-4" />
                            </button>
                        );
                    })}
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-[var(--dashboard-heading)] shadow-sm"
                        onClick={insertTable}
                        title="Insert table"
                    >
                        <Table2 className="size-4" />
                    </button>
                    <button
                        type="button"
                        className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-[var(--dashboard-heading)] shadow-sm"
                        onClick={() => {
                            editorRef.current?.focus();
                            document.execCommand('removeFormat');
                            onChange(editorRef.current?.innerHTML ?? '');
                        }}
                        title="Clear formatting"
                    >
                        <RemoveFormatting className="size-4" />
                    </button>
                    {language === 'hindi' ? (
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-[var(--dashboard-heading)] shadow-sm"
                            onClick={toggleSpeechToText}
                            title={
                                isListening
                                    ? 'Stop voice typing'
                                    : 'Speak to type'
                            }
                        >
                            {isListening ? (
                                <MicOff className="size-4 text-rose-600" />
                            ) : (
                                <Mic className="size-4" />
                            )}
                        </button>
                    ) : null}
                    <select
                        className="rounded-[12px] border border-[var(--dashboard-line)] bg-white px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-sm outline-none"
                        defaultValue="1.7"
                        onChange={(event) =>
                            applyLineHeight(event.target.value)
                        }
                        title="Line spacing"
                    >
                        <option value="1.4">Line 1.4</option>
                        <option value="1.7">Line 1.7</option>
                        <option value="2">Line 2.0</option>
                    </select>
                    {placeholders.map((token) => (
                        <button
                            key={token.value}
                            type="button"
                            className="rounded-[12px] border border-dashed border-[var(--dashboard-line)] bg-white px-3 py-2 text-xs font-semibold text-[var(--dashboard-heading)] shadow-sm"
                            onClick={() => insertPlainTextAtCursor(token.value)}
                            title={`Insert ${token.label}`}
                        >
                            {token.label}
                        </button>
                    ))}
                </div>

                <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    className={`${editorClassName} ${minHeightClassName}`}
                    style={{ lineHeight: 1.7 }}
                    data-placeholder={placeholder}
                    onInput={(event) => {
                        const target = event.currentTarget as HTMLDivElement;

                        if (!convertExactRomanInputAtCursor()) {
                            onChange(target.innerHTML);
                        }

                        updateSuggestionsFromSelection();
                    }}
                    onKeyUp={() => updateSuggestionsFromSelection()}
                    onClick={() => updateSuggestionsFromSelection()}
                    onBlur={() => {
                        window.setTimeout(() => {
                            setSuggestions([]);
                            setSelectedSuggestionIndex(0);
                        }, 120);
                    }}
                    onKeyDown={(event) => {
                        if (suggestions.length === 0) {
                            return;
                        }

                        if (
                            event.key === 'ArrowRight' ||
                            event.key === 'ArrowDown'
                        ) {
                            event.preventDefault();
                            setSelectedSuggestionIndex((current) =>
                                (current + 1) % suggestions.length,
                            );
                        }

                        if (
                            event.key === 'ArrowLeft' ||
                            event.key === 'ArrowUp'
                        ) {
                            event.preventDefault();
                            setSelectedSuggestionIndex((current) =>
                                current === 0
                                    ? suggestions.length - 1
                                    : current - 1,
                            );
                        }

                        if (event.key === 'Tab' || event.key === 'Enter') {
                            event.preventDefault();
                            insertSuggestion(
                                suggestions[selectedSuggestionIndex],
                            );
                            return;
                        }

                        if (
                            language === 'hindi' &&
                            (event.key === ' ' ||
                                event.key === 'Spacebar' ||
                                event.key === 'Enter')
                        ) {
                            const converted = convertTrailingRomanWord();

                            if (converted && event.key !== 'Enter') {
                                window.setTimeout(() => {
                                    insertPlainTextAtCursor(' ');
                                }, 0);
                            }
                        }

                        if (event.key === 'Escape') {
                            setSuggestions([]);
                            setSelectedSuggestionIndex(0);
                        }
                    }}
                />
            </div>
            <div className="mt-3">
                <TypingSuggestions
                    title={
                        language === 'hindi'
                            ? 'Hinglish suggestions'
                            : 'Word suggestions'
                    }
                    suggestions={suggestions}
                    selectedIndex={selectedSuggestionIndex}
                    onSelect={insertSuggestion}
                />
            </div>
            <InputError className="mt-2" message={error} />
        </div>
    );
}
