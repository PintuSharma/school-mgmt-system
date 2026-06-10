<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Support\DeveloperEditor;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class DeveloperEditorController extends Controller
{
    public function index(Request $request, DeveloperEditor $editor): Response
    {
        $files = $editor->listFiles();
        $requestedPath = trim((string) $request->query('path'));
        $searchQuery = trim((string) $request->query('q'));
        $searchMode = trim((string) $request->query('search_mode', 'all'));
        $selectedPath = $requestedPath !== '' ? $requestedPath : ($files[0]['path'] ?? null);
        $selectedFile = null;
        $selectedDirectory = null;
        $selectionError = null;

        if ($selectedPath !== null) {
            try {
                $selectedFile = $editor->readFile($selectedPath);
            } catch (Throwable $exception) {
                try {
                    $selectedDirectory = $editor->readDirectory($selectedPath);
                } catch (Throwable) {
                    $selectionError = $exception->getMessage();
                }
            }
        }

        return Inertia::render('Admin/DeveloperEditor/Index', [
            'allowedRoots' => $editor->allowedRoots(),
            'directories' => $editor->listDirectories(),
            'files' => $files,
            'selectedFile' => $selectedFile,
            'selectedDirectory' => $selectedDirectory,
            'git' => $editor->gitSnapshot($selectedFile['path'] ?? null),
            'selectionError' => $selectionError,
            'search' => [
                'query' => $searchQuery,
                'mode' => $searchMode !== '' ? $searchMode : 'all',
                'results' => $searchQuery !== '' ? $editor->search($searchQuery, $searchMode) : [],
            ],
            'suggestedUploadDirectory' => $selectedFile && str_starts_with($selectedFile['path'], 'public/')
                ? trim(dirname(str_replace('\\', '/', $selectedFile['path'])), './')
                : ($selectedDirectory && str_starts_with($selectedDirectory['path'], 'public/')
                    ? $selectedDirectory['path']
                    : 'public/demo/developer-assets'),
            'runtimeStatus' => [
                'environment' => config('app.env'),
                'refreshMode' => app()->environment('production')
                    ? (config('live-dev.enabled', false) ? 'production live dev mode' : 'production watcher')
                    : (File::exists(public_path('hot')) ? 'vite hmr' : 'local build fallback'),
                'productionWatcherConfigured' => app()->environment('production') && ! config('live-dev.enabled', false),
                'liveDevModeEnabled' => config('live-dev.enabled', false),
                'frontendHot' => File::exists(public_path('hot')),
                'backendRefresh' => true,
            ],
        ]);
    }

    public function updateFile(Request $request, DeveloperEditor $editor): RedirectResponse
    {
        $data = $request->validate([
            'path' => ['required', 'string'],
            'content' => ['present', 'string'],
        ]);

        try {
            $file = $editor->saveFile($data['path'], $data['content']);
            $editor->refreshRuntimeCaches($file['path']);
        } catch (Throwable $exception) {
            return redirect()
                ->route('admin.developer-editor.index', ['path' => $data['path']])
                ->with('error', $exception->getMessage());
        }

        return redirect()
            ->route('admin.developer-editor.index', ['path' => $file['path']])
            ->with('success', 'File saved. Backend caches were refreshed, and the production watcher will rebuild frontend assets when needed.');
    }

    public function storeEntry(Request $request, DeveloperEditor $editor): RedirectResponse
    {
        $data = $request->validate([
            'type' => ['required', 'in:file,folder'],
            'directory' => ['nullable', 'string'],
            'name' => ['required', 'string', 'max:255', 'not_regex:/[\/\\\\]/'],
            'content' => ['nullable', 'string'],
        ]);

        try {
            if ($data['type'] === 'folder') {
                $directory = $editor->createDirectory($data['directory'] ?? null, $data['name']);
                $editor->refreshRuntimeCaches($directory['path']);

                return redirect()
                    ->route('admin.developer-editor.index', ['path' => $directory['path']])
                    ->with('success', "Folder created at {$directory['path']}.");
            }

            $file = $editor->createFile(
                $data['directory'] ?? null,
                $data['name'],
                $data['content'] ?? '',
            );
            $editor->refreshRuntimeCaches($file['path']);
        } catch (Throwable $exception) {
            return redirect()
                ->route('admin.developer-editor.index', [
                    'path' => filled($data['directory'] ?? null) ? trim((string) $data['directory'], '/') : null,
                ])
                ->with('error', $exception->getMessage());
        }

        return redirect()
            ->route('admin.developer-editor.index', ['path' => $file['path']])
            ->with('success', "Created {$file['path']}.");
    }

    public function renameEntry(Request $request, DeveloperEditor $editor): RedirectResponse
    {
        $data = $request->validate([
            'path' => ['required', 'string'],
            'name' => ['required', 'string', 'max:255', 'not_regex:/[\/\\\\]/'],
        ]);

        try {
            $entry = $editor->renameEntry($data['path'], $data['name']);
            $editor->refreshRuntimeCaches($entry['path']);
        } catch (Throwable $exception) {
            return redirect()
                ->route('admin.developer-editor.index', ['path' => $data['path']])
                ->with('error', $exception->getMessage());
        }

        return redirect()
            ->route('admin.developer-editor.index', ['path' => $entry['path']])
            ->with('success', ucfirst($entry['type']).' renamed to '.$data['name'].'.');
    }

    public function destroyEntry(Request $request, DeveloperEditor $editor): RedirectResponse
    {
        $data = $request->validate([
            'path' => ['required', 'string'],
        ]);

        try {
            $editor->deleteEntry($data['path']);
            $editor->refreshRuntimeCaches($data['path']);
        } catch (Throwable $exception) {
            return redirect()
                ->route('admin.developer-editor.index', ['path' => $data['path']])
                ->with('error', $exception->getMessage());
        }

        return redirect()
            ->route('admin.developer-editor.index')
            ->with('success', 'Entry deleted.');
    }

    public function uploadAsset(Request $request, DeveloperEditor $editor): RedirectResponse
    {
        $data = $request->validate([
            'asset' => ['required', 'file', 'max:5120', 'mimes:png,jpg,jpeg,gif,webp,svg,css,js,ico,woff,woff2,ttf,otf'],
            'directory' => ['nullable', 'string', 'max:255'],
        ]);

        try {
            $file = $editor->uploadPublicAsset($data['asset'], $data['directory'] ?? null);
            $editor->refreshRuntimeCaches($file['path']);
        } catch (Throwable $exception) {
            return redirect()
                ->route('admin.developer-editor.index')
                ->with('error', $exception->getMessage());
        }

        return redirect()
            ->route('admin.developer-editor.index', ['path' => $file['path']])
            ->with('success', 'Asset uploaded to public and ready to use from the frontend.');
    }

    public function commitFile(Request $request, DeveloperEditor $editor): RedirectResponse
    {
        $data = $request->validate([
            'path' => ['required', 'string'],
            'message' => ['required', 'string', 'min:5', 'max:180'],
        ]);

        try {
            $editor->commitFile($data['path'], $data['message']);
        } catch (Throwable $exception) {
            return redirect()
                ->route('admin.developer-editor.index', ['path' => $data['path']])
                ->with('error', $exception->getMessage());
        }

        return redirect()
            ->route('admin.developer-editor.index', ['path' => $data['path']])
            ->with('success', 'Git commit created for the selected file.');
    }
}
