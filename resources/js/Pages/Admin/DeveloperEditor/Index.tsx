import { Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronRight,
    FilePenLine,
    FilePlus2,
    FileCode2,
    FileImage,
    FileJson2,
    FileSearch,
    FileText,
    Folder,
    FolderPlus,
    FolderOpen,
    LogOut,
    Palette,
    Trash2,
    Redo2,
    RotateCcw,
    Save,
    Search,
    Undo2,
    Upload,
} from 'lucide-react';
import Prism from 'prismjs';
import React from 'react';
import Editor from 'react-simple-code-editor';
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

type SearchResult = {
    type: 'file' | 'content';
    path: string;
    name: string;
    language: string;
    snippet: string;
    line: number | null;
};

type SearchState = {
    query: string;
    mode: 'all' | 'files' | 'content';
    results: SearchResult[];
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
    directories: string[];
    files: EditorFile[];
    selectedFile: EditorFile | null;
    selectedDirectory: {
        path: string;
        root: string;
        name: string;
        directory: string;
        type: 'directory';
    } | null;
    git: GitState;
    selectionError: string | null;
    suggestedUploadDirectory: string;
    search: SearchState;
    runtimeStatus: {
        environment: string;
        refreshMode: string;
        productionWatcherConfigured: boolean;
        liveDevModeEnabled: boolean;
        frontendHot: boolean;
        backendRefresh: boolean;
    };
};

type FlashProps = {
    flash?: {
        success?: string;
        error?: string;
    };
};

const panelClassName =
    'overflow-hidden rounded-[18px] border border-slate-800 bg-[#111827] shadow-[0_18px_40px_rgba(15,23,42,0.38)]';

const subtleButtonClassName =
    'inline-flex items-center gap-2 rounded-[10px] border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800';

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

function buildFileTree(
    files: EditorFile[],
    directories: string[],
): FileTreeNode[] {
    const roots: FileTreeNode[] = [];

    const ensureDirectory = (path: string) => {
        const segments = path.split('/');
        let currentLevel = roots;

        segments.forEach((segment, index) => {
            const partialPath = segments.slice(0, index + 1).join('/');
            let existing = currentLevel.find((node) => node.path === partialPath);

            if (!existing) {
                existing = {
                    name: segment,
                    path: partialPath,
                    type: 'directory',
                    children: [],
                };
                currentLevel.push(existing);
            }

            currentLevel = existing.children;
        });
    };

    for (const directory of directories) {
        ensureDirectory(directory);
    }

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

function filterFileTree(
    nodes: FileTreeNode[],
    term: string,
): FileTreeNode[] {
    if (term === '') {
        return nodes;
    }

    return nodes.flatMap((node) => {
        const matchesNode = node.path.toLowerCase().includes(term)
            || node.name.toLowerCase().includes(term);

        if (node.type === 'file') {
            return matchesNode ? [node] : [];
        }

        if (matchesNode) {
            return [node];
        }

        const filteredChildren = filterFileTree(node.children, term);

        if (filteredChildren.length === 0) {
            return [];
        }

        return [
            {
                ...node,
                children: filteredChildren,
            },
        ];
    });
}

function countFilesInTree(nodes: FileTreeNode[]): number {
    return nodes.reduce((count, node) => {
        if (node.type === 'file') {
            return count + 1;
        }

        return count + countFilesInTree(node.children);
    }, 0);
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

function fileIcon(file?: EditorFile): React.ReactNode {
    if (file?.type === 'image') {
        return <FileImage className="h-4 w-4 text-sky-400" />;
    }

    if (file?.language === 'php') {
        return <FileCode2 className="h-4 w-4 text-indigo-400" />;
    }

    if (file?.language === 'typescript' || file?.language === 'javascript') {
        return <FileCode2 className="h-4 w-4 text-blue-400" />;
    }

    if (file?.language === 'css') {
        return <Palette className="h-4 w-4 text-emerald-400" />;
    }

    if (file?.language === 'json') {
        return <FileJson2 className="h-4 w-4 text-amber-400" />;
    }

    return <FileText className="h-4 w-4 text-slate-400" />;
}

function statusChipClassName(tone: 'emerald' | 'sky' | 'amber' | 'slate'): string {
    switch (tone) {
        case 'emerald':
            return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200';
        case 'sky':
            return 'border-sky-500/30 bg-sky-500/10 text-sky-200';
        case 'amber':
            return 'border-amber-500/30 bg-amber-500/10 text-amber-200';
        default:
            return 'border-slate-700 bg-slate-900 text-slate-300';
    }
}

export default function DeveloperEditorIndex({
    allowedRoots,
    directories,
    files,
    selectedFile,
    selectedDirectory,
    git,
    selectionError,
    suggestedUploadDirectory,
    search,
    runtimeStatus,
}: DeveloperEditorPageProps) {
    const { flash } = usePage<FlashProps>().props;
    const previousSelectedPathRef = React.useRef<string | null>(null);
    const historyShortcutGuardRef = React.useRef(false);
    const selectedTargetPath = selectedDirectory?.path ?? selectedFile?.path ?? '';
    const selectedTargetDirectory =
        selectedDirectory?.path
        ?? selectedFile?.directory
        ?? allowedRoots[0]?.path
        ?? '';
    const selectedTargetName = selectedDirectory?.name ?? selectedFile?.name ?? '';
    const selectedTargetType = selectedDirectory ? 'folder' : selectedFile ? 'file' : null;
    const [expandedFolders, setExpandedFolders] = React.useState<string[]>(() =>
        collectExpandedPaths(selectedTargetPath),
    );
    const [explorerFilter, setExplorerFilter] = React.useState('');
    const [searchQuery, setSearchQuery] = React.useState(search.query);
    const [searchMode, setSearchMode] = React.useState<SearchState['mode']>(
        search.mode,
    );
    const [historyState, setHistoryState] = React.useState<{
        entries: string[];
        index: number;
    }>({
        entries: [selectedFile?.content ?? ''],
        index: 0,
    });
    const [createType, setCreateType] = React.useState<'file' | 'folder'>('file');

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

    const createForm = useForm({
        type: 'file' as 'file' | 'folder',
        directory: selectedTargetDirectory,
        name: '',
        content: '',
    });

    const renameForm = useForm({
        path: selectedTargetPath,
        name: selectedTargetName,
    });

    const deleteForm = useForm({
        path: selectedTargetPath,
    });

    const syncSelectedFileForms = React.useEffectEvent(
        (file: EditorFile | null) => {
            saveForm.setData({
                path: file?.path ?? '',
                content: file?.content ?? '',
            });
            commitForm.setData({
                path: file?.path ?? '',
                message: file
                    ? `feat: update ${file.name}`
                    : 'feat: update frontend asset',
            });
            setHistoryState({
                entries: [file?.content ?? ''],
                index: 0,
            });
        },
    );

    const syncUploadDirectory = React.useEffectEvent((directory: string) => {
        uploadForm.setData('directory', directory);
    });

    React.useEffect(() => {
        const nextPath = selectedFile?.path ?? null;
        const selectedFileChanged = previousSelectedPathRef.current !== nextPath;

        if (selectedFileChanged) {
            syncSelectedFileForms(selectedFile);
            previousSelectedPathRef.current = nextPath;
        }

        syncUploadDirectory(suggestedUploadDirectory);
    }, [selectedFile, suggestedUploadDirectory]);

    React.useEffect(() => {
        createForm.setData(
            'directory',
            selectedTargetDirectory,
        );
        renameForm.setData({
            path: selectedTargetPath,
            name: selectedTargetName,
        });
        deleteForm.setData('path', selectedTargetPath);
    }, [
        createForm,
        deleteForm,
        renameForm,
        selectedTargetDirectory,
        selectedTargetName,
        selectedTargetPath,
    ]);

    React.useEffect(() => {
        setExpandedFolders((current) => [
            ...new Set([...current, ...collectExpandedPaths(selectedTargetPath)]),
        ]);
    }, [selectedTargetPath]);

    React.useEffect(() => {
        setSearchQuery(search.query);
        setSearchMode(search.mode);
    }, [search.mode, search.query]);

    const normalizedExplorerFilter = explorerFilter.trim().toLowerCase();

    const fileTree = React.useMemo(
        () => buildFileTree(files, directories),
        [directories, files],
    );

    const visibleFileTree = React.useMemo(
        () => filterFileTree(fileTree, normalizedExplorerFilter),
        [fileTree, normalizedExplorerFilter],
    );

    const visibleFileCount = React.useMemo(
        () => countFilesInTree(visibleFileTree),
        [visibleFileTree],
    );

    const canUndo = historyState.index > 0;
    const canRedo = historyState.index < historyState.entries.length - 1;
    const hasUnsavedChanges =
        (selectedFile?.content ?? '') !== saveForm.data.content;
    const selectedTextFile =
        selectedFile?.type === 'text' ? selectedFile : null;

    const applyHistoryContent = React.useCallback(
        (content: string) => {
            historyShortcutGuardRef.current = true;
            saveForm.setData('content', content);
            queueMicrotask(() => {
                historyShortcutGuardRef.current = false;
            });
        },
        [saveForm],
    );

    const handleCodeChange = React.useCallback(
        (code: string) => {
            saveForm.setData('content', code);

            if (historyShortcutGuardRef.current) {
                return;
            }

            setHistoryState((current) => {
                if (current.entries[current.index] === code) {
                    return current;
                }

                return {
                    entries: [...current.entries.slice(0, current.index + 1), code],
                    index: current.index + 1,
                };
            });
        },
        [saveForm],
    );

    const undoChange = React.useCallback(() => {
        setHistoryState((current) => {
            if (current.index === 0) {
                return current;
            }

            const nextIndex = current.index - 1;
            applyHistoryContent(current.entries[nextIndex] ?? '');

            return {
                ...current,
                index: nextIndex,
            };
        });
    }, [applyHistoryContent]);

    const redoChange = React.useCallback(() => {
        setHistoryState((current) => {
            if (current.index >= current.entries.length - 1) {
                return current;
            }

            const nextIndex = current.index + 1;
            applyHistoryContent(current.entries[nextIndex] ?? '');

            return {
                ...current,
                index: nextIndex,
            };
        });
    }, [applyHistoryContent]);

    const discardChanges = React.useCallback(() => {
        const originalContent = selectedFile?.content ?? '';
        saveForm.setData('content', originalContent);
        setHistoryState({
            entries: [originalContent],
            index: 0,
        });
    }, [saveForm, selectedFile?.content]);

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

    const runSearch = React.useCallback(() => {
        router.get(
            '/admin/developer-editor',
            {
                path: selectedTargetPath || undefined,
                q: searchQuery || undefined,
                search_mode: searchMode,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    }, [searchMode, searchQuery, selectedTargetPath]);

    const runCreate = React.useCallback(() => {
        const trimmedDirectory = createForm.data.directory.trim();
        const trimmedName = createForm.data.name.trim();

        createForm.clearErrors();

        if (trimmedDirectory === '') {
            createForm.setError(
                'directory',
                'Select a file or folder first so the editor knows where to create it.',
            );

            return;
        }

        if (trimmedName === '') {
            createForm.setError(
                'name',
                `Enter a ${createType === 'file' ? 'file' : 'folder'} name before creating it.`,
            );

            return;
        }

        const createdPath = [trimmedDirectory, trimmedName]
            .filter(Boolean)
            .join('/');

        createForm.transform((data) => ({
            ...data,
            directory: trimmedDirectory,
            name: trimmedName,
            type: createType,
        }));

        createForm.post('/admin/developer-editor/entries', {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                createForm.clearErrors();
                createForm.setData((current) => ({
                    ...current,
                    name: '',
                    content: '',
                }));
                setExpandedFolders((current) => [
                    ...new Set([
                        ...current,
                        ...collectExpandedPaths(createdPath),
                    ]),
                ]);
            },
        });
    }, [createForm, createType]);

    const runRename = React.useCallback(() => {
        renameForm.patch('/admin/developer-editor/entries', {
            preserveScroll: true,
            preserveState: false,
        });
    }, [renameForm]);

    const runDelete = React.useCallback(() => {
        if (!deleteForm.data.path) {
            return;
        }

        deleteForm.delete('/admin/developer-editor/entries', {
            preserveScroll: true,
            preserveState: false,
        });
    }, [deleteForm]);

    function renderTree(
        nodes: FileTreeNode[],
        depth = 0,
    ): React.ReactNode {
        return nodes.map((node) => {
            if (node.type === 'directory') {
                const expanded =
                    normalizedExplorerFilter !== ''
                        ? true
                        : expandedFolders.includes(node.path);
                const active = selectedDirectory?.path === node.path;

                return (
                    <div key={node.path}>
                        <div
                            className={`flex items-center rounded-[8px] text-[13px] transition ${
                                active
                                    ? 'bg-amber-500/15 ring-1 ring-amber-500/30'
                                    : 'hover:bg-white/6'
                            }`}
                            style={{ paddingLeft: `${8 + depth * 14}px` }}
                        >
                            <button
                                type="button"
                                onClick={() => toggleFolder(node.path)}
                                className="flex h-8 w-7 items-center justify-center text-slate-500"
                            >
                                {expanded ? (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                ) : (
                                    <ChevronRight className="h-3.5 w-3.5" />
                                )}
                            </button>
                            <Link
                                href={`/admin/developer-editor?path=${encodeURIComponent(node.path)}${
                                    search.query
                                        ? `&q=${encodeURIComponent(search.query)}&search_mode=${search.mode}`
                                        : ''
                                }`}
                                preserveState
                                preserveScroll
                                className="flex min-w-0 flex-1 items-center gap-2 px-1 py-1.5 text-slate-200 no-underline"
                            >
                                <span className="flex w-4 justify-center">
                                    {expanded ? (
                                        <FolderOpen className="h-4 w-4 text-amber-400" />
                                    ) : (
                                        <Folder className="h-4 w-4 text-amber-500" />
                                    )}
                                </span>
                                <span className="truncate font-medium uppercase tracking-[0.04em]">
                                    {node.name}
                                </span>
                            </Link>
                        </div>

                        {expanded ? renderTree(node.children, depth + 1) : null}
                    </div>
                );
            }

            const active = selectedFile?.path === node.path;

            return (
                <Link
                    key={node.path}
                    href={`/admin/developer-editor?path=${encodeURIComponent(node.path)}${
                        search.query
                            ? `&q=${encodeURIComponent(search.query)}&search_mode=${search.mode}`
                            : ''
                    }`}
                    preserveState
                    preserveScroll
                    className={`flex items-center gap-2 rounded-[8px] px-2 py-1 text-[13px] no-underline transition ${
                        active
                            ? 'bg-sky-500/15 text-white ring-1 ring-sky-500/30'
                            : 'text-slate-300 hover:bg-white/6 hover:text-white'
                    }`}
                    style={{ paddingLeft: `${28 + depth * 14}px` }}
                >
                    <span className="flex w-4 justify-center">
                        {fileIcon(node.file)}
                    </span>
                    <span className="truncate">{node.name}</span>
                </Link>
            );
        });
    }

    return (
        <div className="min-h-screen bg-[#0d1117] text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-5 py-2 text-xs text-slate-400">
                <div>File Edit Selection View Go Run Terminal Help</div>
                <button
                    type="button"
                    onClick={() => router.post('/admin/logout')}
                    className="inline-flex items-center gap-2 rounded-[8px] border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                </button>
            </div>

            <div className="flex min-h-[calc(100vh-33px)] gap-3 p-3">
                <aside className="sticky top-3 h-[calc(100vh-57px)] w-[320px] shrink-0 min-h-0">
                    <section className={`${panelClassName} flex h-full min-h-0 flex-col`}>
                    <div className="border-b border-slate-800 px-4 py-3">
                        <div className="text-[11px] font-semibold tracking-[0.22em] text-slate-500 uppercase">
                            Explorer
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-3">
                            <div>
                                <div className="text-sm font-semibold text-slate-100">
                                    SCHOOL-MGMT-SYSTEM
                                </div>
                                <div className="text-xs text-slate-500">
                                    Developer dashboard
                                </div>
                            </div>
                            <div className="text-[11px] text-slate-500">
                                {visibleFileCount} files
                            </div>
                        </div>
                        <div className="mt-3 flex gap-2">
                            <button
                                type="button"
                                onClick={() => setCreateType('file')}
                                className={`inline-flex items-center gap-2 rounded-[8px] px-3 py-2 text-xs font-semibold transition ${
                                    createType === 'file'
                                        ? 'bg-sky-600 text-white'
                                        : 'border border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-900'
                                }`}
                            >
                                <FilePlus2 className="h-3.5 w-3.5" />
                                New file
                            </button>
                            <button
                                type="button"
                                onClick={() => setCreateType('folder')}
                                className={`inline-flex items-center gap-2 rounded-[8px] px-3 py-2 text-xs font-semibold transition ${
                                    createType === 'folder'
                                        ? 'bg-amber-600 text-white'
                                        : 'border border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-900'
                                }`}
                            >
                                <FolderPlus className="h-3.5 w-3.5" />
                                New folder
                            </button>
                        </div>
                    </div>

                    <div className="border-b border-slate-800 px-3 py-3">
                        <input
                            className="block w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
                            placeholder="Filter file tree"
                            value={explorerFilter}
                            onChange={(event) =>
                                setExplorerFilter(event.target.value)
                            }
                        />
                    </div>

                    <form
                        className="border-b border-slate-800 px-3 py-3 space-y-2"
                        onSubmit={(event) => {
                            event.preventDefault();
                            runCreate();
                        }}
                    >
                        <div className="rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-400">
                            Create in:
                            <span className="ml-2 font-mono text-slate-200">
                                {createForm.data.directory || 'Select a file or folder first'}
                            </span>
                        </div>
                        <input
                            className="block w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
                            value={createForm.data.name}
                            onChange={(event) =>
                                createForm.setData('name', event.target.value)
                            }
                            placeholder={
                                createType === 'file'
                                    ? 'example.tsx'
                                    : 'new-folder'
                            }
                        />
                        {createType === 'file' ? (
                            <textarea
                                className="block min-h-[90px] w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
                                value={createForm.data.content}
                                onChange={(event) =>
                                    createForm.setData('content', event.target.value)
                                }
                                placeholder="Optional starter content"
                            />
                        ) : null}
                        {createForm.errors.directory ? (
                            <div className="text-xs text-rose-300">
                                {createForm.errors.directory}
                            </div>
                        ) : null}
                        {createForm.errors.name ? (
                            <div className="text-xs text-rose-300">
                                {createForm.errors.name}
                            </div>
                        ) : null}
                        <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-white"
                            disabled={createForm.processing || !createForm.data.directory}
                        >
                            {createType === 'file' ? (
                                <FilePlus2 className="h-4 w-4" />
                            ) : (
                                <FolderPlus className="h-4 w-4" />
                            )}
                            {createType === 'file' ? 'Create file' : 'Create folder'}
                        </button>
                    </form>

                    <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
                        {visibleFileTree.length > 0 ? (
                            <div className="space-y-0.5">{renderTree(visibleFileTree)}</div>
                        ) : (
                            <div className="rounded-[10px] border border-dashed border-slate-700 px-3 py-6 text-center text-xs text-slate-500">
                                No files or folders match this filter.
                            </div>
                        )}
                    </div>
                    </section>
                </aside>

                <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr),320px] gap-3">
                <section className={panelClassName}>
                    <div className="border-b border-slate-800 bg-[#181818] px-4 py-0">
                        <div className="flex items-end gap-1 overflow-x-auto pt-2">
                            <div className="border-b-2 border-sky-500 bg-[#1f1f1f] px-4 py-2 text-sm text-slate-100">
                                {selectedFile?.name ?? 'No file selected'}
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-slate-800 px-4 py-3">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <div className="text-sm font-semibold text-slate-100">
                                    {selectedTargetPath || 'Select a file or folder from the explorer'}
                                </div>
                                <div className="mt-1 text-xs text-slate-500">
                                    Allowed roots: {allowedRoots.map((root) => root.path).join(', ')}
                                </div>
                            </div>
                            <div className="text-right text-xs text-slate-500">
                                <div>{git.available ? git.branch ?? 'unknown' : 'no git'}</div>
                                <div>{selectedFile ? formatBytes(selectedFile.size) : selectedDirectory ? 'folder' : 'ready'}</div>
                            </div>
                        </div>
                    </div>

                    <div className="border-b border-slate-800 px-4 py-3">
                        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr),140px,120px]">
                            <div className="relative">
                                <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-500" />
                                <input
                                    className="block w-full rounded-[8px] border border-slate-700 bg-slate-950 pr-3 pl-10 py-2 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15"
                                    placeholder="Search file name, code, class, function"
                                    value={searchQuery}
                                    onChange={(event) =>
                                        setSearchQuery(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            event.preventDefault();
                                            runSearch();
                                        }
                                    }}
                                />
                            </div>
                            <select
                                className="rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-sky-500"
                                value={searchMode}
                                onChange={(event) =>
                                    setSearchMode(
                                        event.target.value as SearchState['mode'],
                                    )
                                }
                            >
                                <option value="all">All</option>
                                <option value="files">File names</option>
                                <option value="content">Code content</option>
                            </select>
                            <button
                                type="button"
                                onClick={runSearch}
                                className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500"
                            >
                                <FileSearch className="h-4 w-4" />
                                Search
                            </button>
                        </div>

                        {search.query ? (
                            <div className="mt-3 max-h-44 space-y-2 overflow-y-auto rounded-[12px] border border-slate-800 bg-slate-950/60 p-3">
                                <div className="text-[11px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                    Search results
                                </div>
                                {search.results.length > 0 ? (
                                    search.results.map((result, index) => (
                                        <Link
                                            key={`${result.path}-${result.line ?? 'file'}-${index}`}
                                            href={`/admin/developer-editor?path=${encodeURIComponent(result.path)}&q=${encodeURIComponent(search.query)}&search_mode=${search.mode}`}
                                            preserveState
                                            preserveScroll
                                            className="block rounded-[10px] border border-slate-800 bg-[#111827] px-3 py-2 no-underline transition hover:border-slate-700 hover:bg-slate-900"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="truncate text-sm font-medium text-slate-100">
                                                    {result.path}
                                                </div>
                                                <div className="text-[11px] uppercase tracking-[0.12em] text-slate-500">
                                                    {result.type}
                                                    {result.line ? ` : ${result.line}` : ''}
                                                </div>
                                            </div>
                                            <div className="mt-1 truncate text-xs text-slate-400">
                                                {result.snippet || result.name}
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="text-sm text-slate-500">
                                        No matches found.
                                    </div>
                                )}
                            </div>
                        ) : null}
                    </div>

                    <div className="border-b border-slate-800 px-4 py-3">
                        <div className="relative overflow-hidden rounded-[16px] border border-slate-700 bg-[linear-gradient(135deg,rgba(15,23,42,0.95),rgba(17,24,39,0.92))] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent" />
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-[10px] font-semibold tracking-[0.22em] text-sky-200 uppercase">
                                        Live sync
                                        <span className="h-1.5 w-1.5 rounded-full bg-sky-300 shadow-[0_0_0_4px_rgba(56,189,248,0.12)]" />
                                    </div>
                                    <div className="mt-3 text-lg font-semibold text-slate-50">
                                        {runtimeStatus.refreshMode}
                                    </div>
                                    <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-400">
                                        File saves clear the runtime cache immediately. Frontend files follow the active sync path, so the editor stays honest about what the server is doing.
                                    </p>
                                </div>
                                <div className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${statusChipClassName(runtimeStatus.productionWatcherConfigured ? 'emerald' : runtimeStatus.liveDevModeEnabled || runtimeStatus.frontendHot ? 'sky' : 'amber')}`}>
                                    {runtimeStatus.productionWatcherConfigured
                                        ? 'Production watcher active'
                                        : runtimeStatus.liveDevModeEnabled
                                            ? 'Live dev mode active'
                                            : runtimeStatus.frontendHot
                                            ? 'Vite HMR active'
                                            : 'Build fallback active'}
                                </div>
                            </div>

                            <div className="mt-4 grid gap-3 md:grid-cols-3">
                                <div className="rounded-[14px] border border-slate-800 bg-slate-950/70 px-4 py-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                            Environment
                                        </div>
                                        <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${statusChipClassName('slate')}`}>
                                            {runtimeStatus.environment}
                                        </span>
                                    </div>
                                    <div className="mt-2 text-sm text-slate-300">
                                        Confirms which runtime rules are active right now.
                                    </div>
                                </div>

                                <div className="rounded-[14px] border border-slate-800 bg-slate-950/70 px-4 py-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                            Frontend
                                        </div>
                                        <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${statusChipClassName(runtimeStatus.productionWatcherConfigured ? 'emerald' : runtimeStatus.liveDevModeEnabled || runtimeStatus.frontendHot ? 'sky' : 'amber')}`}>
                                            {runtimeStatus.productionWatcherConfigured
                                                ? 'Watcher'
                                                : runtimeStatus.liveDevModeEnabled
                                                    ? 'Live dev'
                                                    : runtimeStatus.frontendHot
                                                    ? 'Hot reload'
                                                    : 'Build on save'}
                                    </span>
                                </div>
                                <div className="mt-2 text-sm text-slate-300">
                                    {runtimeStatus.productionWatcherConfigured
                                        ? 'Production listens for disk changes and rebuilds assets automatically.'
                                        : runtimeStatus.liveDevModeEnabled
                                            ? 'Vite is serving live updates directly to the browser from the production server.'
                                        : runtimeStatus.frontendHot
                                            ? 'Vite is serving live updates directly to the browser.'
                                            : 'When Vite is offline, the editor rebuilds frontend assets after edits.'}
                                </div>
                                </div>

                                <div className="rounded-[14px] border border-slate-800 bg-slate-950/70 px-4 py-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                                            Backend
                                        </div>
                                        <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${statusChipClassName(runtimeStatus.backendRefresh ? 'emerald' : 'amber')}`}>
                                            {runtimeStatus.backendRefresh ? 'Refresh on save' : 'Manual refresh'}
                                        </span>
                                    </div>
                                    <div className="mt-2 text-sm text-slate-300">
                                        {runtimeStatus.backendRefresh
                                            ? 'Laravel caches are cleared immediately after save so controllers, routes, and config stay in sync.'
                                            : 'Backend refresh is currently disabled, so changes may require a manual cache clear.'}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                                <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1">
                                    Production = Supervisor + inotify
                                </span>
                                <span className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1">
                                    Local = cache clear + HMR/build fallback
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="p-4">
                        {flash?.success ? (
                            <div className="mb-4 rounded-[12px] border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                                {flash.success}
                            </div>
                        ) : null}

                        {flash?.error ? (
                            <div className="mb-4 rounded-[12px] border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                                {flash.error}
                            </div>
                        ) : null}

                        {selectionError ? (
                            <div className="mb-4 rounded-[12px] border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                                {selectionError}
                            </div>
                        ) : null}

                        {!selectedFile && !selectedDirectory ? (
                            <div className="rounded-[14px] border border-dashed border-slate-700 px-5 py-14 text-center text-sm text-slate-500">
                                Select a file from the explorer.
                            </div>
                        ) : selectedDirectory ? (
                            <div className="space-y-4">
                                <div className="rounded-[14px] border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-300">
                                    Folder selected: <span className="font-mono text-xs">{selectedDirectory.path}</span>
                                </div>
                                <div className="rounded-[14px] border border-dashed border-slate-700 px-5 py-14 text-center text-sm text-slate-500">
                                    Create new files or folders inside this selected folder from the explorer panel.
                                </div>
                            </div>
                        ) : selectedTextFile ? (
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    saveForm.patch('/admin/developer-editor/file', {
                                        preserveState: false,
                                        preserveScroll: true,
                                        onSuccess: () => {
                                            const savedContent =
                                                saveForm.data.content;

                                            setHistoryState({
                                                entries: [savedContent],
                                                index: 0,
                                            });

                                            router.reload({
                                                preserveState: true,
                                                only: [
                                                    'allowedRoots',
                                                    'directories',
                                                    'files',
                                                    'git',
                                                    'search',
                                                    'selectionError',
                                                    'selectedDirectory',
                                                    'selectedFile',
                                                    'suggestedUploadDirectory',
                                                ],
                                            });
                                        },
                                    });
                                }}
                            >
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                                    <div className="space-y-1 text-xs text-slate-500">
                                        <div>{selectedTextFile.path}</div>
                                        {saveForm.errors.path ? (
                                            <div className="text-rose-300">
                                                {saveForm.errors.path}
                                            </div>
                                        ) : null}
                                        {saveForm.errors.content ? (
                                            <div className="text-rose-300">
                                                {saveForm.errors.content}
                                            </div>
                                        ) : null}
                                        {saveForm.processing ? (
                                            <div className="text-sky-300">
                                                Saving...
                                            </div>
                                        ) : null}
                                        {saveForm.recentlySuccessful ? (
                                            <div className="text-emerald-300">
                                                Saved successfully.
                                            </div>
                                        ) : null}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={undoChange}
                                            className={subtleButtonClassName}
                                            disabled={!canUndo || saveForm.processing}
                                        >
                                            <Undo2 className="h-4 w-4" />
                                            Undo
                                        </button>
                                        <button
                                            type="button"
                                            onClick={redoChange}
                                            className={subtleButtonClassName}
                                            disabled={!canRedo || saveForm.processing}
                                        >
                                            <Redo2 className="h-4 w-4" />
                                            Redo
                                        </button>
                                        <button
                                            type="button"
                                            onClick={discardChanges}
                                            className={subtleButtonClassName}
                                            disabled={!hasUnsavedChanges || saveForm.processing}
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                            Discard
                                        </button>
                                        <button
                                            type="submit"
                                            className="inline-flex items-center gap-2 rounded-[8px] bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-500"
                                            disabled={saveForm.processing || !hasUnsavedChanges}
                                        >
                                            <Save className="h-4 w-4" />
                                            Save
                                        </button>
                                        {selectedTextFile.public_url ? (
                                            <a
                                                href={selectedTextFile.public_url}
                                                target="_blank"
                                                rel="noreferrer"
                                                className={subtleButtonClassName}
                                            >
                                                Open URL
                                            </a>
                                        ) : null}
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-[14px] border border-slate-800 bg-[#0f172a]">
                                    <div className="flex items-center justify-between border-b border-slate-800 bg-[#111827] px-4 py-3 text-xs text-slate-500">
                                        <span>Syntax editor</span>
                                        <span>{selectedTextFile.language}</span>
                                    </div>

                                    <Editor
                                        value={saveForm.data.content}
                                        onValueChange={handleCodeChange}
                                        highlight={highlightCode}
                                        padding={20}
                                        textareaId="developer-editor-code"
                                        textareaClassName="focus:outline-none"
                                        preClassName="!m-0"
                                        className="min-h-[62vh] font-mono text-[13px] leading-6 text-slate-100"
                                        style={{
                                            fontFamily:
                                                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace',
                                            background: '#0f172a',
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
                                    .token.comment,.token.prolog,.token.doctype,.token.cdata { color: #7f8ea3; }
                                    .token.punctuation { color: #9fb3c8; }
                                    .token.property,.token.tag,.token.constant,.token.symbol,.token.deleted { color: #f472b6; }
                                    .token.boolean,.token.number { color: #f59e0b; }
                                    .token.selector,.token.attr-name,.token.string,.token.char,.token.builtin,.token.inserted { color: #7dd3fc; }
                                    .token.operator,.token.entity,.token.url,.language-css .token.string,.style .token.string { color: #c4b5fd; }
                                    .token.atrule,.token.attr-value,.token.keyword { color: #60a5fa; }
                                    .token.function,.token.class-name { color: #facc15; }
                                    .token.regex,.token.important,.token.variable { color: #fb7185; }
                                `}</style>
                            </form>
                        ) : (
                            <div className="space-y-4">
                                <div className="rounded-[14px] border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-400">
                                    This file is preview-only here.
                                </div>
                                {selectedFile?.public_url ? (
                                    <div className="overflow-hidden rounded-[14px] border border-slate-800 bg-white">
                                        <img
                                            src={selectedFile.public_url}
                                            alt={selectedFile.name}
                                            className="max-h-[62vh] w-full object-contain"
                                        />
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>
                </section>

                <aside className="space-y-3">
                    

                    <section className={panelClassName}>
                        <div className="border-b border-slate-800 px-4 py-3">
                            <div className="text-sm font-semibold text-slate-100">
                                Selected entry
                            </div>
                        </div>
                        <div className="space-y-3 p-4">
                            <div className="rounded-[12px] border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs text-slate-400">
                                {selectedTargetPath || 'No file or folder selected.'}
                            </div>
                            <form
                                className="space-y-3"
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    runRename();
                                }}
                            >
                                <input
                                    className="block w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none"
                                    value={renameForm.data.name}
                                    onChange={(event) =>
                                        renameForm.setData('name', event.target.value)
                                    }
                                    placeholder="Rename selected entry"
                                />
                                {renameForm.errors.name ? (
                                    <div className="text-xs text-rose-300">
                                        {renameForm.errors.name}
                                    </div>
                                ) : null}
                                <button
                                    type="submit"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-500"
                                    disabled={!selectedTargetPath || renameForm.processing}
                                >
                                    <FilePenLine className="h-4 w-4" />
                                    Rename {selectedTargetType ?? 'entry'}
                                </button>
                            </form>
                            <button
                                type="button"
                                onClick={runDelete}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
                                disabled={!selectedTargetPath || deleteForm.processing}
                            >
                                <Trash2 className="h-4 w-4" />
                                Delete {selectedTargetType ?? 'entry'}
                            </button>
                        </div>
                    </section>

                    <section className={panelClassName}>
                        <div className="border-b border-slate-800 px-4 py-3">
                            <div className="text-sm font-semibold text-slate-100">
                                Upload assets
                            </div>
                        </div>
                        <form
                            className="space-y-3 p-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                uploadForm.post('/admin/developer-editor/assets', {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            <input
                                className="block w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none"
                                value={uploadForm.data.directory}
                                onChange={(event) =>
                                    uploadForm.setData('directory', event.target.value)
                                }
                                placeholder="public/demo/developer-assets"
                            />
                            <input
                                type="file"
                                className="block w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none"
                                onChange={(event) =>
                                    uploadForm.setData(
                                        'asset',
                                        event.target.files?.[0] ?? null,
                                    )
                                }
                            />
                            <button
                                type="submit"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500"
                                disabled={uploadForm.processing}
                            >
                                <Upload className="h-4 w-4" />
                                Upload
                            </button>
                        </form>
                    </section>

                    <section className={panelClassName}>
                        <div className="border-b border-slate-800 px-4 py-3">
                            <div className="text-sm font-semibold text-slate-100">
                                Git
                            </div>
                        </div>
                        <form
                            className="space-y-3 p-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                commitForm.post('/admin/developer-editor/commit', {
                                    preserveScroll: true,
                                });
                            }}
                        >
                            <input
                                className="block w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none"
                                value={commitForm.data.path}
                                readOnly
                            />
                            <textarea
                                className="block min-h-[100px] w-full rounded-[8px] border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none"
                                value={commitForm.data.message}
                                onChange={(event) =>
                                    commitForm.setData('message', event.target.value)
                                }
                            />
                            <button
                                type="submit"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500"
                                disabled={commitForm.processing || !commitForm.data.path}
                            >
                                Commit file
                            </button>
                            <div className="rounded-[12px] border border-slate-800 bg-slate-950/60 px-4 py-3">
                                <div className="text-xs font-semibold tracking-[0.16em] text-slate-500 uppercase">
                                    Status
                                </div>
                                <div className="mt-2 space-y-1 font-mono text-xs text-slate-300">
                                    {git.status.length > 0 ? (
                                        git.status.map((line) => (
                                            <div key={line}>{line}</div>
                                        ))
                                    ) : (
                                        <div className="text-slate-500">
                                            {git.available
                                                ? 'No pending changes for the selected file.'
                                                : 'Git metadata unavailable.'}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </form>
                    </section>
                </aside>
                </div>
            </div>
        </div>
    );
}

DeveloperEditorIndex.layout = (page: React.ReactNode) => page;

if (import.meta.hot) {
    import.meta.hot.accept();
}
