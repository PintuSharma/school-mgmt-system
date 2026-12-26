import { Editor } from '@tinymce/tinymce-react';
import { Mic, MicOff } from 'lucide-react';
import React from 'react';
import InputError from '@/components/input-error';
import TypingSuggestions from '@/Components/OfficialLetters/TypingSuggestions';
import {
    transliterateHindiExact,
    transliterateHindiPhonetic,
} from '@/lib/hindi-input';
import {
    englishLetterSuggestions,
    hindiLetterSuggestions,
    matchHindiInputSuggestions,
    matchWordSuggestions,
} from '@/lib/letter-suggestions';

type TinyMCEEditor = Parameters<
    NonNullable<React.ComponentProps<typeof Editor>['onInit']>
>[1];

type Props = {
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    placeholder?: string;
    minHeightClassName?: string;
    height?: number;
    language?: 'english' | 'hindi';
    placeholders?: Array<{ label: string; value: string }>;
};

type SpeechRecognitionConstructor = new () => {
    continuous: boolean;
    interimResults: boolean;
    lang: string;
    onresult:
        | ((event: {
              resultIndex: number;
              results: ArrayLike<ArrayLike<{ transcript: string }>>;
          }) => void)
        | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
};

export default function RichTextEditor({
    label,
    value,
    onChange,
    error,
    placeholder,
    minHeightClassName = 'min-h-[180px]',
    height,
    language = 'english',
    placeholders = [],
}: Props) {
    const editorRef = React.useRef<TinyMCEEditor | null>(null);
    const [suggestions, setSuggestions] = React.useState<string[]>([]);
    const [selectedSuggestionIndex, setSelectedSuggestionIndex] =
        React.useState(0);
    const [isListening, setIsListening] = React.useState(false);
    const recognitionRef = React.useRef<{
        start: () => void;
        stop: () => void;
    } | null>(null);

    const suggestionsRef = React.useRef<string[]>(suggestions);
    const selectedIndexRef = React.useRef<number>(selectedSuggestionIndex);
    const languageRef = React.useRef<'english' | 'hindi'>(language);
    const onChangeRef = React.useRef(onChange);

    React.useEffect(() => {
        suggestionsRef.current = suggestions;
    }, [suggestions]);

    React.useEffect(() => {
        selectedIndexRef.current = selectedSuggestionIndex;
    }, [selectedSuggestionIndex]);

    React.useEffect(() => {
        languageRef.current = language;
    }, [language]);

    React.useEffect(() => {
        onChangeRef.current = onChange;
    }, [onChange]);

    const editorHeight =
        height ??
        (minHeightClassName.includes('500')
            ? 520
            : minHeightClassName.includes('340')
              ? 480
              : minHeightClassName.includes('240')
                ? 320
                : minHeightClassName.includes('140')
                  ? 200
                  : 260);

    const updateSuggestionsFromEditor = React.useCallback(
        (editor: TinyMCEEditor | null) => {
            if (!editor) {
                setSuggestions([]);

                return;
            }

            const rng = editor.selection?.getRng();
            const anchorNode = rng?.startContainer;

            if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
                setSuggestions([]);

                return;
            }

            const text = anchorNode.textContent ?? '';
            const offset = rng.startOffset;
            const left = text.slice(0, offset);
            const normalizedLeft = left.replace(/\s+/g, ' ').trimStart();
            const latinWord = left.match(/([A-Za-z]{2,})$/)?.[1] ?? '';
            const devanagariWord =
                left.match(/([\u0900-\u097F]{2,})$/)?.[1] ?? '';
            const romanPhrase =
                normalizedLeft.match(
                    /([A-Za-z]+(?:\s+[A-Za-z]+){0,3})$/,
                )?.[1] ?? '';
            let nextSuggestions: string[] = [];

            if (languageRef.current === 'hindi') {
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
        },
        [],
    );

    const insertSuggestion = React.useCallback(
        (suggestion: string) => {
            const editor = editorRef.current;

            if (!editor) {
                return;
            }

            const rng = editor.selection?.getRng();
            const anchorNode = rng?.startContainer;

            if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
                return;
            }

            const textNode = anchorNode as Text;
            const text = textNode.textContent ?? '';
            const offset = rng.startOffset;
            const left = text.slice(0, offset);
            const right = text.slice(offset);
            const pattern =
                languageRef.current === 'hindi'
                    ? // eslint-disable-next-line no-misleading-character-class
                      /([A-Za-z\u0900-\u097F]+(?:\s+[A-Za-z\u0900-\u097F]+){0,3})$/
                    : /([A-Za-z]+)$/;
            const match = left.match(pattern);

            if (!match) {
                return;
            }

            const start = offset - match[1].length;
            const finalSuggestion =
                languageRef.current === 'hindi' && /[A-Za-z]/.test(suggestion)
                    ? transliterateHindiPhonetic(suggestion)
                    : suggestion;

            textNode.textContent =
                text.slice(0, start) + finalSuggestion + right;

            const newRng = editor.dom.createRng();
            newRng.setStart(textNode, start + finalSuggestion.length);
            newRng.collapse(true);
            editor.selection.setRng(newRng);

            setSuggestions([]);
            setSelectedSuggestionIndex(0);
            onChangeRef.current(editor.getContent());
        },
        [],
    );

    const convertTrailingRomanWord = React.useCallback(
        (editor: TinyMCEEditor) => {
            if (languageRef.current !== 'hindi') {
                return false;
            }

            const rng = editor.selection?.getRng();
            const anchorNode = rng?.startContainer;

            if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
                return false;
            }

            const textNode = anchorNode as Text;
            const text = textNode.textContent ?? '';
            const offset = rng.startOffset;
            const left = text.slice(0, offset);
            const right = text.slice(offset);
            const match = left.match(/([A-Za-z]+(?:\s+[A-Za-z]+){0,3})$/);

            if (!match) {
                return false;
            }

            const converted = transliterateHindiPhonetic(match[1]);
            const start = offset - match[1].length;
            textNode.textContent = text.slice(0, start) + converted + right;

            const newRng = editor.dom.createRng();
            newRng.setStart(textNode, start + converted.length);
            newRng.collapse(true);
            editor.selection.setRng(newRng);

            setSuggestions([]);
            setSelectedSuggestionIndex(0);
            onChangeRef.current(editor.getContent());

            return true;
        },
        [],
    );

    const convertExactRomanInputAtCursor = React.useCallback(
        (editor: TinyMCEEditor) => {
            if (languageRef.current !== 'hindi') {
                return false;
            }

            const rng = editor.selection?.getRng();
            const anchorNode = rng?.startContainer;

            if (!anchorNode || anchorNode.nodeType !== Node.TEXT_NODE) {
                return false;
            }

            const textNode = anchorNode as Text;
            const text = textNode.textContent ?? '';
            const offset = rng.startOffset;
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

            const newRng = editor.dom.createRng();
            newRng.setStart(textNode, start + converted.length);
            newRng.collapse(true);
            editor.selection.setRng(newRng);

            onChangeRef.current(editor.getContent());
            updateSuggestionsFromEditor(editor);

            return true;
        },
        [updateSuggestionsFromEditor],
    );

    const insertPlainTextAtCursor = React.useCallback(
        (text: string) => {
            const editor = editorRef.current;

            if (!editor) {
                return;
            }

            editor.focus();
            editor.insertContent(text);
            onChangeRef.current(editor.getContent());
        },
        [],
    );

    const toggleSpeechToText = React.useCallback(() => {
        const SpeechRecognitionApi =
            (
                window as Window & {
                    SpeechRecognition?: SpeechRecognitionConstructor;
                    webkitSpeechRecognition?: SpeechRecognitionConstructor;
                }
            ).SpeechRecognition ??
            (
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
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="block text-sm font-semibold text-[var(--dashboard-heading)]">
                    {label}
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                    {language === 'hindi' ? (
                        <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--dashboard-line)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--dashboard-heading)] shadow-sm"
                            onClick={toggleSpeechToText}
                            title={
                                isListening
                                    ? 'Stop voice typing'
                                    : 'Speak to type'
                            }
                        >
                            {isListening ? (
                                <>
                                    <MicOff className="size-3.5 text-rose-600" />
                                    Stop Voice
                                </>
                            ) : (
                                <>
                                    <Mic className="size-3.5" />
                                    Voice Type
                                </>
                            )}
                        </button>
                    ) : null}
                    {placeholders.map((token) => (
                        <button
                            key={token.value}
                            type="button"
                            className="rounded-[10px] border border-dashed border-[var(--dashboard-line)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--dashboard-heading)] shadow-sm hover:bg-slate-50"
                            onClick={() => insertPlainTextAtCursor(token.value)}
                            title={`Insert ${token.label}`}
                        >
                            +{token.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="official-letter-tinymce overflow-hidden rounded-[16px] border border-[var(--dashboard-line)] bg-white">
                <Editor
                    apiKey={
                        import.meta.env.VITE_TINYMCE_API_KEY || 'no-api-key'
                    }
                    onInit={(_evt, editor) => {
                        editorRef.current = editor;
                    }}
                    value={value || ''}
                    onEditorChange={(content) => {
                        onChange(content);
                    }}
                    init={{
                        height: editorHeight,
                        menubar: true,
                        branding: false,
                        promotion: false,
                        toolbar_mode: 'wrap',
                        placeholder:
                            placeholder ??
                            (language === 'hindi'
                                ? 'Type in Google Hindi Input or Hinglish (auto-converts to Kruti Dev)...'
                                : 'Type here...'),
                        plugins: [
                            'advlist',
                            'autolink',
                            'lists',
                            'link',
                            'image',
                            'charmap',
                            'preview',
                            'anchor',
                            'searchreplace',
                            'visualblocks',
                            'visualchars',
                            'code',
                            'fullscreen',
                            'insertdatetime',
                            'media',
                            'table',
                            'wordcount',
                            'help',
                            'pagebreak',
                            'nonbreaking',
                            'directionality',
                        ],
                        toolbar:
                            'undo redo | blocks fontfamily fontsize | bold italic underline strikethrough | forecolor backcolor | alignleft aligncenter alignright alignjustify | lineheight | bullist numlist outdent indent | table link image media charmap hr pagebreak | blockquote removeformat | searchreplace visualblocks code fullscreen preview help',
                        font_family_formats:
                            'Default=-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Noto Sans Devanagari","Lohit Devanagari",sans-serif; Kruti Dev 010=Kruti Dev 010,serif; Lohit Devanagari=Lohit Devanagari,sans-serif; Arial=arial,helvetica,sans-serif; Times New Roman=times new roman,times,serif; Georgia=georgia,palatino,serif; Verdana=verdana,geneva,sans-serif; Courier New=courier new,courier,monospace',
                        font_size_formats:
                            '8pt 9pt 10pt 11pt 12pt 13pt 14pt 16pt 18pt 20pt 24pt 28pt 36pt',
                        line_height_formats: '1.0 1.15 1.2 1.4 1.5 1.7 2.0',
                        table_default_attributes: {
                            class: 'official-letter-table',
                            border: '1',
                        },
                        table_default_styles: {
                            'border-collapse': 'collapse',
                            width: '100%',
                        },
                        content_style: `
                            body {
                                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Noto Sans Devanagari", "Lohit Devanagari", sans-serif;
                                font-size: 14px;
                                line-height: 1.7;
                                color: #0f172a;
                                margin: 12px 14px;
                            }
                            table.official-letter-table, table {
                                border-collapse: collapse;
                                width: 100%;
                                margin: 10px 0;
                            }
                            table td, table th {
                                border: 1px solid #334155;
                                padding: 6px 8px;
                                vertical-align: top;
                            }
                            p {
                                margin: 0 0 8px;
                            }
                        `,
                        setup: (editor: TinyMCEEditor) => {
                            editor.on('input', () => {
                                if (!convertExactRomanInputAtCursor(editor)) {
                                    onChangeRef.current(editor.getContent());
                                }

                                updateSuggestionsFromEditor(editor);
                            });

                            editor.on('compositionend', () => {
                                onChangeRef.current(editor.getContent());
                                updateSuggestionsFromEditor(editor);
                            });

                            editor.on('keyup click', () => {
                                updateSuggestionsFromEditor(editor);
                            });

                            editor.on('blur', () => {
                                window.setTimeout(() => {
                                    setSuggestions([]);
                                    setSelectedSuggestionIndex(0);
                                }, 120);
                            });

                            editor.on('keydown', (event: KeyboardEvent) => {
                                const currentSuggestions =
                                    suggestionsRef.current;

                                if (currentSuggestions.length > 0) {
                                    if (
                                        event.key === 'ArrowRight' ||
                                        event.key === 'ArrowDown'
                                    ) {
                                        event.preventDefault();
                                        setSelectedSuggestionIndex(
                                            (current) =>
                                                (current + 1) %
                                                currentSuggestions.length,
                                        );

                                        return;
                                    }

                                    if (
                                        event.key === 'ArrowLeft' ||
                                        event.key === 'ArrowUp'
                                    ) {
                                        event.preventDefault();
                                        setSelectedSuggestionIndex((current) =>
                                            current === 0
                                                ? currentSuggestions.length - 1
                                                : current - 1,
                                        );

                                        return;
                                    }

                                    if (
                                        event.key === 'Tab' ||
                                        event.key === 'Enter'
                                    ) {
                                        event.preventDefault();
                                        insertSuggestion(
                                            currentSuggestions[
                                                selectedIndexRef.current
                                            ],
                                        );

                                        return;
                                    }

                                    if (event.key === 'Escape') {
                                        setSuggestions([]);
                                        setSelectedSuggestionIndex(0);

                                        return;
                                    }
                                }

                                if (
                                    languageRef.current === 'hindi' &&
                                    (event.key === ' ' ||
                                        event.key === 'Spacebar' ||
                                        event.key === 'Enter')
                                ) {
                                    convertTrailingRomanWord(editor);
                                }
                            });
                        },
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
