import { Link, useForm } from '@inertiajs/react';
import Prism from 'prismjs';
import React from 'react';
import Editor from 'react-simple-code-editor';
import AdminLayout from '@/Layouts/AdminLayout';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-markup-templating';
import 'prismjs/components/prism-php';
import 'prismjs/components/prism-tsx';
import 'prismjs/components/prism-typescript';

type EditorFile = {
    path: string;
    root: string;
    name: string;
    directory: string;
    size: number;
    modified_at: number;
    type: 'text' | 'image' | 'binary';
    editable: boolean;
    language: string;
    public_url: string | null;
    content?: string;
};

type AllowedRoot = {
    path: string;
    label: string;
};

type GitState = {
    available: boolean;
    branch: string | null;
    status: string[];
};

type FileTreeNode = {
    name: string;
    path: string;
    type: 'directory' | 'file';
    file?: EditorFile;
    children: FileTreeNode[];
};

type DeveloperEditorPageProps = {
    allowedRoots: AllowedRoot[];
    files: EditorFile[];
    selectedFile: EditorFile | null;
    git: GitState;
    selectionError: string | null;
    suggestedUploadDirectory: string;
};

const buttonClassName =
    'inline-flex items-center justify-center rounded-[16px] px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60';

const fieldClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-[var(--dashboard-button)] focus:ring-2 focus:ring-[color:var(--dashboard-button)]/15 dark:bg-white/5';

function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function toPrismLanguage(language: string): string {
    switch (language) {
        case 'typescript':
            return 'typescript';
        case 'javascript':
            return 'jsx';
        case 'css':
            return 'css';
        case 'json':
            return 'json';
        case 'php':
            return 'php';
        case 'html':
        case 'xml':
            return 'markup';
        case 'markdown':
            return 'markdown';
        default:
            return 'clike';
    }
}

function buildFileTree(files: EditorFile[]): FileTreeNode[] {
    const roots: FileTreeNode[] = [];

    for (const file of files) {
        const segments = file.path.split('/');
        let currentLevel = roots;

        segments.forEach((segment, index) => {
            const path = segments.slice(0, index + 1).join('/');
            const isFile = index === segments.length - 1;
            let existing = currentLevel.find((node) => node.path === path);

            if (!existing) {
                existing = {
                    name: segment,
                    path,
                    type: isFile ? 'file' : 'directory',
                    file: isFile ? file : undefined,
                    children: [],
                };
                currentLevel.push(existing);
            }

            currentLevel = existing.children;
        });
    }

    const sortNodes = (nodes: FileTreeNode[]): FileTreeNode[] =>
        [...nodes]
            .sort((left, right) => {
                if (left.type !== right.type) {
                    return left.type === 'directory' ? -1 : 1;
                }

                return left.name.localeCompare(right.name);
            })
            .map((node) => ({
                ...node,
                children: sortNodes(node.children),
            }));

    return sortNodes(roots);
}

function collectExpandedPaths(path?: string | null): string[] {
    if (!path) {
        return [];
    }

    const segments = path.split('/');

    return segments
        .slice(0, -1)
        .map((_, index) => segments.slice(0, index + 1).join('/'));
}

export default function DeveloperEditorIndex({
    allowedRoots,
    files,
    selectedFile,
    git,
    selectionError,
    suggestedUploadDirectory,
}: DeveloperEditorPageProps) {
    const [search, setSearch] = React.useState('');
    const [expandedFolders, setExpandedFolders] = React.useState<string[]>(() =>
        collectExpandedPaths(selectedFile?.path),
    );

    const saveForm = useForm({
        path: selectedFile?.path ?? '',
        content: selectedFile?.content ?? '',
    });

    const uploadForm = useForm({
        directory: suggestedUploadDirectory,
        asset: null as File | null,
    });

    const commitForm = useForm({
        path: selectedFile?.path ?? '',
        message: selectedFile
            ? `feat: update ${selectedFile.name}`
            : 'feat: update frontend asset',
    });

    React.useEffect(() => {
        saveForm.setData({
            path: selectedFile?.path ?? '',
            content: selectedFile?.content ?? '',
        });
        commitForm.setData({
            path: selectedFile?.path ?? '',
            message: selectedFile
                ? `feat: update ${selectedFile.name}`
                : 'feat: update frontend asset',
        });
        uploadForm.setData('directory', suggestedUploadDirectory);
    }, [
        commitForm,
        saveForm,
        selectedFile,
        suggestedUploadDirectory,
        uploadForm,
    ]);

    React.useEffect(() => {
        setExpandedFolders((current) => [
            ...new Set([...current, ...collectExpandedPaths(selectedFile?.path)]),
        ]);
    }, [selectedFile?.path]);

    const filteredFiles = React.useMemo(() => {
        const term = search.trim().toLowerCase();

        if (term === '') {
            return files;
        }

        return files.filter((file) =>
            file.path.toLowerCase().includes(term),
        );
    }, [files, search]);

    const fileTree = React.useMemo(
        () => buildFileTree(filteredFiles),
        [filteredFiles],
    );

    const highlightCode = React.useCallback(
        (code: string) => {
            const prismLanguage = toPrismLanguage(
                selectedFile?.language ?? 'plaintext',
            );
            const grammar =
                Prism.languages[prismLanguage] ?? Prism.languages.clike;

            return Prism.highlight(code, grammar, prismLanguage);
        },
        [selectedFile?.language],
    );

    const toggleFolder = React.useCallback((path: string) => {
        setExpandedFolders((current) =>
            current.includes(path)
                ? current.filter((item) => item !== path)
                : [...current, path],
        );
    }, []);

    function renderTree(
        nodes: FileTreeNode[],
        depth = 0,
    ): React.ReactNode {
        return nodes.map((node) => {
            if (node.type === 'directory') {
                const expanded = expandedFolders.includes(node.path);

                return (
                    <div key={node.path}>
                        <button
                            type="button"
                            onClick={() => toggleFolder(node.path)}
                            className="flex w-full items-center gap-2 rounded-[14px] px-3 py-2 text-left text-sm text-[var(--dashboard-heading)] transition hover:bg-[var(--dashboard-chip)]/45"
                            style={{ paddingLeft: `${12 + depth * 16}px` }}
                        >
                            <span className="w-4 text-xs text-[var(--dashboard-muted)]">
                                {expanded ? '▾' : '▸'}
                            </span>
                            <span className="text-amber-500">📁</span>
                            <span className="truncate font-medium">
                                {node.name}
                            </span>
                        </button>

                        {expanded ? renderTree(node.children, depth + 1) : null}
                    </div>
                );
            }

            const active = selectedFile?.path === node.path;
            const icon =
                node.file?.type === 'image'
                    ? '🖼️'
                    : node.file?.language === 'php'
                      ? '🐘'
                      : node.file?.language === 'typescript'
                        ? '🔷'
                        : node.file?.language === 'css'
                          ? '🎨'
                          : '📄';

            return (
                <Link
                    key={node.path}
                    href={`/admin/developer-editor?path=${encodeURIComponent(node.path)}`}
                    preserveScroll
                    className={`flex items-center gap-2 rounded-[14px] px-3 py-2 text-sm no-underline transition ${
                        active
                            ? 'bg-[var(--dashboard-button)]/10 text-[var(--dashboard-heading)]'
                            : 'text-[var(--dashboard-muted)] hover:bg-[var(--dashboard-chip)]/45 hover:text-[var(--dashboard-heading)]'
                    }`}
                    style={{ paddingLeft: `${32 + depth * 16}px` }}
                >
                    <span>{icon}</span>
                    <span className="truncate">{node.name}</span>
                </Link>
            );
        });
    }

    return (
        <div className="space-y-4">
            <div className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)]/90 p-6 shadow-sm">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <div className="text-[11px] font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                            Developer Workspace
                        </div>
                        <h1 className="mt-2 text-2xl font-semibold text-[var(--dashboard-heading)]">
                            Project file editor
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--dashboard-muted)]">
                            Edit React, CSS, Blade, and public assets directly in this admin panel. When
                            `npm run dev` is running, Vite should hot-refresh frontend design changes after each save.
                        </p>
                    </div>
                    <div className="rounded-[20px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-3 text-sm text-[var(--dashboard-muted)]">
                        <div>Allowed roots: {allowedRoots.map((root) => root.path).join(', ')}</div>
                        <div className="mt-1">
                            Git branch: {git.available ? git.branch ?? 'unknown' : 'not available'}
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-[320px,minmax(0,1fr),320px]">
                <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)]/90 p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-[var(--dashboard-heading)]">Files</h2>
                            <p className="text-xs text-[var(--dashboard-muted)]">
                                Frontend source and public assets
                            </p>
                        </div>
                        <div className="text-xs text-[var(--dashboard-muted)]">
                            {filteredFiles.length} shown
                        </div>
                    </div>

                    <input
                        className={`${fieldClassName} mt-4`}
                        placeholder="Search by path"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    <div className="mt-4 max-h-[70vh] space-y-2 overflow-y-auto pr-1">
                        <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/25 py-2">
                            {renderTree(fileTree)}
                        </div>

                        {filteredFiles.length === 0 ? (
                            <div className="rounded-[18px] border border-dashed border-[var(--dashboard-line)] px-4 py-6 text-sm text-[var(--dashboard-muted)]">
                                No files matched your search.
                            </div>
                        ) : null}
                    </div>
                </section>

                <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)]/90 p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-[var(--dashboard-heading)]">Editor</h2>
                            <p className="text-xs text-[var(--dashboard-muted)]">
                                Save directly into the repo working tree
                            </p>
                        </div>
                        {selectedFile ? (
                            <div className="text-right text-xs text-[var(--dashboard-muted)]">
                                <div>{selectedFile.language}</div>
                                <div>{formatBytes(selectedFile.size)}</div>
                            </div>
                        ) : null}
                    </div>

                    {selectionError ? (
                        <div className="mt-4 rounded-[18px] border border-amber-300/70 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                            {selectionError}
                        </div>
                    ) : null}

                    {!selectedFile ? (
                        <div className="mt-4 rounded-[20px] border border-dashed border-[var(--dashboard-line)] px-5 py-12 text-center text-sm text-[var(--dashboard-muted)]">
                            Select a file from the left panel to start editing.
                        </div>
                    ) : selectedFile.type === 'text' ? (
                        <form
                            className="mt-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                saveForm.patch('/admin/developer-editor/file', {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            <div className="mb-3 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-3 text-xs text-[var(--dashboard-muted)]">
                                <div className="font-semibold text-[var(--dashboard-heading)]">
                                    {selectedFile.path}
                                </div>
                                <div className="mt-1">
                                    Changes save to the real file. Vite hot reload will only kick in if your dev server is running.
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-[22px] border border-[var(--dashboard-line)] bg-[#101827] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                                <div className="flex items-center justify-between border-b border-slate-800 bg-[linear-gradient(180deg,#172033,#101827)] px-4 py-3">
                                    <div className="text-xs font-semibold tracking-[0.18em] text-slate-300 uppercase">
                                        Syntax editor
                                    </div>
                                    <div className="text-xs text-slate-400">
                                        {selectedFile.language}
                                    </div>
                                </div>

                                <Editor
                                    value={saveForm.data.content}
                                    onValueChange={(code) =>
                                        saveForm.setData('content', code)
                                    }
                                    highlight={highlightCode}
                                    padding={20}
                                    textareaId="developer-editor-code"
                                    textareaClassName="focus:outline-none"
                                    preClassName="!m-0"
                                    className="min-h-[62vh] font-mono text-[13px] leading-6 text-slate-100"
                                    style={{
                                        fontFamily:
                                            'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace',
                                        background: '#101827',
                                        color: '#e5eefc',
                                        whiteSpace: 'pre-wrap',
                                        overflowWrap: 'break-word',
                                    }}
                                />
                            </div>

                            <style>{`
                                #developer-editor-code,
                                #developer-editor-code + pre {
                                    min-height: 62vh;
                                    white-space: pre-wrap !important;
                                    word-break: break-word;
                                }

                                .token.comment,
                                .token.prolog,
                                .token.doctype,
                                .token.cdata {
                                    color: #7f8ea3;
                                }

                                .token.punctuation {
                                    color: #9fb3c8;
                                }

                                .token.property,
                                .token.tag,
                                .token.constant,
                                .token.symbol,
                                .token.deleted {
                                    color: #f472b6;
                                }

                                .token.boolean,
                                .token.number {
                                    color: #f59e0b;
                                }

                                .token.selector,
                                .token.attr-name,
                                .token.string,
                                .token.char,
                                .token.builtin,
                                .token.inserted {
                                    color: #7dd3fc;
                                }

                                .token.operator,
                                .token.entity,
                                .token.url,
                                .language-css .token.string,
                                .style .token.string {
                                    color: #c4b5fd;
                                }

                                .token.atrule,
                                .token.attr-value,
                                .token.keyword {
                                    color: #60a5fa;
                                }

                                .token.function,
                                .token.class-name {
                                    color: #facc15;
                                }

                                .token.regex,
                                .token.important,
                                .token.variable {
                                    color: #fb7185;
                                }
                            `}</style>

                            <div className="mt-4 flex flex-wrap gap-3">
                                <button
                                    type="submit"
                                    className={`${buttonClassName} bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)] shadow-lg`}
                                    disabled={saveForm.processing}
                                >
                                    Save file
                                </button>
                                {selectedFile.public_url ? (
                                    <a
                                        href={selectedFile.public_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className={`${buttonClassName} border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 text-[var(--dashboard-heading)] no-underline`}
                                    >
                                        Open asset URL
                                    </a>
                                ) : null}
                            </div>
                        </form>
                    ) : (
                        <div className="mt-4 space-y-4">
                            <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-3 text-sm text-[var(--dashboard-muted)]">
                                This file is preview-only here. Use the asset uploader on the right to add more files into
                                `public/`, or open a text-based source file to edit code.
                            </div>

                            {selectedFile.public_url ? (
                                <div className="overflow-hidden rounded-[24px] border border-[var(--dashboard-line)] bg-white">
                                    <img
                                        src={selectedFile.public_url}
                                        alt={selectedFile.name}
                                        className="max-h-[62vh] w-full object-contain"
                                    />
                                </div>
                            ) : null}
                        </div>
                    )}
                </section>

                <aside className="space-y-4">
                    <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)]/90 p-5 shadow-sm">
                        <h2 className="text-lg font-semibold text-[var(--dashboard-heading)]">Developer account</h2>
                        <p className="mt-1 text-xs leading-5 text-[var(--dashboard-muted)]">
                            Seed with `php artisan db:seed --class=Database\\Seeders\\DeveloperAdminSeeder`. Defaults can be overridden with
                            `DEVELOPER_ADMIN_NAME`, `DEVELOPER_ADMIN_EMAIL`, and `DEVELOPER_ADMIN_PASSWORD`.
                        </p>

                        <div className="mt-4 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-3 font-mono text-xs text-[var(--dashboard-heading)]">
                            <div>Email: developer@example.com</div>
                            <div className="mt-1">Password: password</div>
                        </div>
                    </section>

                    <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)]/90 p-5 shadow-sm">
                        <h2 className="text-lg font-semibold text-[var(--dashboard-heading)]">Public uploads</h2>
                        <p className="mt-1 text-xs leading-5 text-[var(--dashboard-muted)]">
                            Add images, fonts, scripts, or stylesheets into `public/` and use them immediately from React or Blade.
                        </p>

                        <form
                            className="mt-4 space-y-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                uploadForm.post('/admin/developer-editor/assets', {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            <input
                                className={fieldClassName}
                                value={uploadForm.data.directory}
                                onChange={(event) =>
                                    uploadForm.setData('directory', event.target.value)
                                }
                                placeholder="public/demo/developer-assets"
                            />
                            <input
                                type="file"
                                className={fieldClassName}
                                onChange={(event) =>
                                    uploadForm.setData(
                                        'asset',
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                            <button
                                type="submit"
                                className={`${buttonClassName} w-full bg-[var(--dashboard-button)] text-[var(--dashboard-button-foreground)] shadow-lg`}
                                disabled={uploadForm.processing}
                            >
                                Upload asset
                            </button>
                        </form>
                    </section>

                    <section className="rounded-[28px] border border-[var(--dashboard-line)] bg-[var(--dashboard-surface)]/90 p-5 shadow-sm">
                        <h2 className="text-lg font-semibold text-[var(--dashboard-heading)]">Git commit</h2>
                        <p className="mt-1 text-xs leading-5 text-[var(--dashboard-muted)]">
                            Commit the currently selected file after saving. This keeps the scope tight instead of sweeping in unrelated changes.
                        </p>

                        <form
                            className="mt-4 space-y-3"
                            onSubmit={(event) => {
                                event.preventDefault();
                                commitForm.post('/admin/developer-editor/commit', {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            <input
                                className={fieldClassName}
                                value={commitForm.data.path}
                                readOnly
                            />
                            <textarea
                                className={`${fieldClassName} min-h-[110px]`}
                                value={commitForm.data.message}
                                onChange={(event) =>
                                    commitForm.setData('message', event.target.value)
                                }
                            />
                            <button
                                type="submit"
                                className={`${buttonClassName} w-full border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 text-[var(--dashboard-heading)]`}
                                disabled={commitForm.processing || !commitForm.data.path}
                            >
                                Commit selected file
                            </button>
                        </form>

                        <div className="mt-4 rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/35 px-4 py-3">
                            <div className="text-xs font-semibold tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                Current git status
                            </div>
                            <div className="mt-3 space-y-2 font-mono text-xs text-[var(--dashboard-heading)]">
                                {git.status.length > 0 ? (
                                    git.status.map((line) => (
                                        <div key={line}>{line}</div>
                                    ))
                                ) : (
                                    <div className="text-[var(--dashboard-muted)]">
                                        {git.available
                                            ? 'No pending changes for the selected file.'
                                            : 'Git metadata is not available in this environment.'}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
}

DeveloperEditorIndex.layout = (page: React.ReactNode) => (
    <AdminLayout>{page}</AdminLayout>
);
