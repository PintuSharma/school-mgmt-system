<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use InvalidArgumentException;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;
use RuntimeException;
use SplFileInfo;
use Symfony\Component\Process\Process;

class DeveloperEditor
{
    /**
     * @var array<int, string>
     */
    protected array $allowedRoots = [
        'app',
        'bootstrap',
        'config',
        'database',
        'deploy',
        'resources/js',
        'resources/css',
        'resources/views',
        'routes',
        'tests',
        'public',
        'artisan',
        'composer.json',
        'package.json',
        'package-lock.json',
        'tsconfig.json',
        'vite.config.ts',
        'eslint.config.js',
        'phpunit.xml',
        'pint.json',
        '.env.example',
        '.gitignore',
    ];

    /**
     * @var array<int, string>
     */
    protected array $editableExtensions = [
        'ts',
        'tsx',
        'js',
        'jsx',
        'css',
        'scss',
        'json',
        'php',
        'blade.php',
        'html',
        'md',
        'svg',
        'txt',
    ];

    /**
     * @var array<int, string>
     */
    protected array $imageExtensions = [
        'png',
        'jpg',
        'jpeg',
        'gif',
        'webp',
        'ico',
    ];

    public function allowedRoots(): array
    {
        return collect($this->allowedRoots)
            ->map(fn (string $root): array => [
                'path' => $root,
                'label' => str($root)->replace('/', ' / ')->title()->toString(),
            ])
            ->values()
            ->all();
    }

    public function listFiles(): array
    {
        return collect($this->allowedRoots)
            ->flatMap(function (string $root): array {
                $absoluteRoot = base_path($root);

                if (is_file($absoluteRoot)) {
                    $relativePath = str_replace('\\', '/', Str::after($absoluteRoot, base_path().DIRECTORY_SEPARATOR));

                    return [$this->fileMetadata($relativePath, File::size($absoluteRoot), File::lastModified($absoluteRoot))];
                }

                if (! is_dir($absoluteRoot)) {
                    return [];
                }

                return collect(File::allFiles($absoluteRoot))
                    ->map(function (\SplFileInfo $file): ?array {
                        $relativePath = str_replace('\\', '/', Str::after($file->getPathname(), base_path().DIRECTORY_SEPARATOR));

                        return $this->fileMetadata($relativePath, $file->getSize(), $file->getMTime());
                    })
                    ->values()
                    ->all();
            })
            ->sortBy('path')
            ->values()
            ->all();
    }

    public function listDirectories(): array
    {
        return collect($this->allowedRoots)
            ->filter(fn (string $root): bool => is_dir(base_path($root)))
            ->flatMap(function (string $root): array {
                $absoluteRoot = base_path($root);

                $directories = [$absoluteRoot];
                $iterator = new RecursiveIteratorIterator(
                    new RecursiveDirectoryIterator($absoluteRoot, RecursiveDirectoryIterator::SKIP_DOTS),
                    RecursiveIteratorIterator::SELF_FIRST,
                );

                foreach ($iterator as $entry) {
                    if (! $entry instanceof SplFileInfo || ! $entry->isDir()) {
                        continue;
                    }

                    $directories[] = $entry->getPathname();
                }

                return collect($directories)
                    ->map(function (string $directory): string {
                        return str_replace(
                            '\\',
                            '/',
                            Str::after($directory, base_path().DIRECTORY_SEPARATOR),
                        );
                    })
                    ->values()
                    ->all();
            })
            ->unique()
            ->sort()
            ->values()
            ->all();
    }

    public function readFile(string $relativePath): array
    {
        $absolutePath = $this->resolveExistingPath($relativePath);
        $metadata = $this->fileMetadata(
            $relativePath,
            File::size($absolutePath),
            File::lastModified($absolutePath),
        );

        if ($metadata['type'] === 'text') {
            $metadata['content'] = File::get($absolutePath);
        }

        return $metadata;
    }

    public function readDirectory(string $relativePath): array
    {
        $absolutePath = $this->resolveExistingDirectory($relativePath);

        return [
            'path' => $relativePath,
            'root' => Str::before($relativePath, '/'),
            'name' => basename($relativePath),
            'directory' => Str::beforeLast($relativePath, '/'),
            'type' => 'directory',
        ];
    }

    public function saveFile(string $relativePath, string $content): array
    {
        $absolutePath = $this->resolveExistingPath($relativePath);

        if (! $this->isEditableTextFile($relativePath)) {
            throw new InvalidArgumentException('Only supported text-based project files can be edited here.');
        }

        File::put($absolutePath, $content);

        return $this->readFile($relativePath);
    }

    public function createFile(?string $directory, string $name, string $content = ''): array
    {
        $relativePath = $this->pathFromDirectoryAndName($directory, $name);
        $absolutePath = $this->resolveCreatablePath($relativePath);

        if (! $this->isEditableTextFile($relativePath)) {
            throw new InvalidArgumentException('Only supported text-based project files can be created here.');
        }

        File::put($absolutePath, $content);

        return $this->readFile($relativePath);
    }

    public function createDirectory(?string $directory, string $name): array
    {
        $relativePath = $this->pathFromDirectoryAndName($directory, $name);
        $absolutePath = $this->resolveCreatablePath($relativePath);

        if (! File::makeDirectory($absolutePath, 0755, true)) {
            throw new RuntimeException("Unable to create folder at {$relativePath}.");
        }

        if (! is_dir($absolutePath)) {
            throw new RuntimeException("Folder was not created at {$relativePath}.");
        }

        return ['path' => $relativePath];
    }

    public function renameEntry(string $relativePath, string $name): array
    {
        $targetPath = $this->pathFromDirectoryAndName(dirname($relativePath), $name);
        $absoluteTargetPath = $this->resolveCreatablePath($targetPath);

        if ($this->isDirectoryPath($relativePath)) {
            $absolutePath = $this->resolveExistingDirectory($relativePath);
            File::moveDirectory($absolutePath, $absoluteTargetPath);

            return ['path' => $targetPath, 'type' => 'directory'];
        }

        $absolutePath = $this->resolveExistingPath($relativePath);
        File::move($absolutePath, $absoluteTargetPath);

        return [
            'path' => $targetPath,
            'type' => 'file',
        ];
    }

    public function deleteEntry(string $relativePath): void
    {
        if ($this->isDirectoryPath($relativePath)) {
            $absolutePath = $this->resolveExistingDirectory($relativePath);
            File::deleteDirectory($absolutePath);

            return;
        }

        $absolutePath = $this->resolveExistingPath($relativePath);
        File::delete($absolutePath);
    }

    public function uploadPublicAsset(UploadedFile $asset, ?string $directory = null): array
    {
        $relativeDirectory = $this->normalizePublicDirectory($directory);
        $absoluteDirectory = base_path($relativeDirectory);

        File::ensureDirectoryExists($absoluteDirectory);

        $originalName = pathinfo($asset->getClientOriginalName(), PATHINFO_FILENAME);
        $extension = strtolower($asset->getClientOriginalExtension() ?: $asset->extension() ?: 'bin');
        $fileName = Str::slug($originalName) ?: 'asset';
        $finalName = $fileName.'-'.now()->format('YmdHis').'.'.$extension;

        $asset->move($absoluteDirectory, $finalName);

        $storedPath = trim($relativeDirectory.'/'.$finalName, '/');

        return $this->readFile($storedPath);
    }

    public function gitSnapshot(?string $relativePath = null): array
    {
        if (! is_dir(base_path('.git'))) {
            return [
                'available' => false,
                'branch' => null,
                'status' => [],
            ];
        }

        $pathArgs = $relativePath ? ['--', $this->normalizeRelativePath($relativePath)] : [];
        $branch = $this->runGit(['branch', '--show-current']);
        $status = $this->runGit(['status', '--short', ...$pathArgs]);

        return [
            'available' => true,
            'branch' => $branch['successful'] ? trim($branch['output']) : null,
            'status' => $status['successful']
                ? collect(preg_split("/\r\n|\n|\r/", trim($status['output'])))
                    ->filter(fn (?string $line) => filled($line))
                    ->values()
                    ->all()
                : [],
        ];
    }

    public function search(string $query, string $mode = 'all', int $limit = 80): array
    {
        $term = trim($query);

        if ($term === '') {
            return [];
        }

        $normalizedMode = in_array($mode, ['all', 'files', 'content'], true)
            ? $mode
            : 'all';

        $results = [];

        foreach ($this->listFiles() as $file) {
            $pathMatch = str_contains(Str::lower($file['path']), Str::lower($term));
            $nameMatch = str_contains(Str::lower($file['name']), Str::lower($term));

            if (($normalizedMode === 'all' || $normalizedMode === 'files') && ($pathMatch || $nameMatch)) {
                $results[] = [
                    'type' => 'file',
                    'path' => $file['path'],
                    'name' => $file['name'],
                    'language' => $file['language'],
                    'snippet' => $file['path'],
                    'line' => null,
                ];
            }

            if (
                count($results) >= $limit
                || ! $file['editable']
                || ! in_array($normalizedMode, ['all', 'content'], true)
            ) {
                if (count($results) >= $limit) {
                    break;
                }

                continue;
            }

            $absolutePath = $this->resolveExistingPath($file['path']);
            $lines = preg_split("/\r\n|\n|\r/", File::get($absolutePath)) ?: [];

            foreach ($lines as $index => $lineContent) {
                if (! str_contains(Str::lower($lineContent), Str::lower($term))) {
                    continue;
                }

                $results[] = [
                    'type' => 'content',
                    'path' => $file['path'],
                    'name' => $file['name'],
                    'language' => $file['language'],
                    'snippet' => trim($lineContent),
                    'line' => $index + 1,
                ];

                if (count($results) >= $limit) {
                    break 2;
                }
            }
        }

        return $results;
    }

    public function commitFile(string $relativePath, string $message): array
    {
        $path = $this->normalizeRelativePath($relativePath);
        $this->resolveExistingPath($path);

        if (! is_dir(base_path('.git'))) {
            throw new RuntimeException('Git is not available for this project.');
        }

        $this->runGitOrFail(['add', '--', $path], 'Unable to stage the selected file.');

        $cachedDiff = $this->runGit(['diff', '--cached', '--name-only', '--', $path]);

        if (! $cachedDiff['successful'] || trim($cachedDiff['output']) === '') {
            throw new RuntimeException('There are no staged changes for the selected file.');
        }

        $commit = $this->runGit(['commit', '--only', '-m', $message, '--', $path]);

        if (! $commit['successful']) {
            $error = trim($commit['error'] ?: $commit['output']);

            throw new RuntimeException($error !== '' ? $error : 'Git commit failed.');
        }

        return [
            'path' => $path,
            'output' => trim($commit['output']),
        ];
    }

    public function refreshRuntimeCaches(?string $relativePath = null): array
    {
        $results = [
            'artisan' => null,
            'frontend' => null,
        ];

        Log::info('DeveloperEditor refresh started.', [
            'path' => $relativePath,
            'environment' => app()->environment(),
            'frontend_hot' => File::exists(public_path('hot')),
            'live_dev_mode' => config('live-dev.enabled', false),
        ]);

        $artisan = new Process(['php', 'artisan', 'optimize:clear', '--no-interaction'], base_path());
        $artisan->setTimeout(120);
        $artisan->run();

        $results['artisan'] = [
            'successful' => $artisan->isSuccessful(),
            'output' => trim($artisan->getOutput()),
            'error' => trim($artisan->getErrorOutput()),
            'exit_code' => $artisan->getExitCode() ?? 1,
        ];

        if (! $results['artisan']['successful']) {
            Log::warning('DeveloperEditor backend refresh failed.', [
                'path' => $relativePath,
                'exit_code' => $results['artisan']['exit_code'],
                'error' => $results['artisan']['error'],
                'output' => $results['artisan']['output'],
            ]);
        } else {
            Log::info('DeveloperEditor backend refresh completed.', [
                'path' => $relativePath,
            ]);
        }

        if ($relativePath !== null) {
            $normalizedPath = $this->normalizeRelativePath($relativePath);

            if (
                $this->shouldRebuildFrontendAssets($normalizedPath)
                && ! $this->isLiveDevModeEnabled()
                && ! File::exists(public_path('hot'))
            ) {
                $frontend = new Process(['npm', 'run', 'build'], base_path());
                $frontend->setTimeout(300);
                $frontend->run();

                $results['frontend'] = [
                    'successful' => $frontend->isSuccessful(),
                    'output' => trim($frontend->getOutput()),
                    'error' => trim($frontend->getErrorOutput()),
                    'exit_code' => $frontend->getExitCode() ?? 1,
                ];

                if (! $results['frontend']['successful']) {
                    Log::error('DeveloperEditor frontend rebuild failed.', [
                        'path' => $normalizedPath,
                        'exit_code' => $results['frontend']['exit_code'],
                        'error' => $results['frontend']['error'],
                        'output' => $results['frontend']['output'],
                    ]);
                } else {
                    Log::info('DeveloperEditor frontend rebuild completed.', [
                        'path' => $normalizedPath,
                    ]);
                }
            }
        }

        Log::info('DeveloperEditor refresh finished.', [
            'path' => $relativePath,
            'backend_successful' => (bool) $results['artisan']['successful'],
            'frontend_successful' => $results['frontend'] === null ? null : (bool) $results['frontend']['successful'],
        ]);

        return $results;
    }

    protected function fileMetadata(string $relativePath, int $size, int $modifiedAt): array
    {
        $type = $this->fileType($relativePath);

        return [
            'path' => $relativePath,
            'root' => Str::before($relativePath, '/'),
            'name' => basename($relativePath),
            'directory' => Str::beforeLast($relativePath, '/'),
            'size' => $size,
            'modified_at' => $modifiedAt,
            'type' => $type,
            'editable' => $type === 'text',
            'language' => $this->languageFor($relativePath),
            'public_url' => str_starts_with($relativePath, 'public/')
                ? '/'.Str::after($relativePath, 'public/')
                : null,
        ];
    }

    protected function fileType(string $relativePath): string
    {
        if ($this->isEditableTextFile($relativePath)) {
            return 'text';
        }

        return in_array($this->extension($relativePath), $this->imageExtensions, true)
            ? 'image'
            : 'binary';
    }

    protected function isVisibleFile(string $relativePath): bool
    {
        return $this->isEditableTextFile($relativePath)
            || in_array($this->extension($relativePath), $this->imageExtensions, true);
    }

    protected function isEditableTextFile(string $relativePath): bool
    {
        $normalizedPath = $this->normalizeRelativePath($relativePath);

        return Str::endsWith($normalizedPath, '.blade.php')
            || in_array($this->extension($normalizedPath), $this->editableExtensions, true);
    }

    protected function extension(string $relativePath): string
    {
        $normalizedPath = $this->normalizeRelativePath($relativePath);

        return Str::endsWith($normalizedPath, '.blade.php')
            ? 'blade.php'
            : strtolower(pathinfo($normalizedPath, PATHINFO_EXTENSION));
    }

    protected function languageFor(string $relativePath): string
    {
        return match ($this->extension($relativePath)) {
            'ts', 'tsx' => 'typescript',
            'js', 'jsx' => 'javascript',
            'css', 'scss' => 'css',
            'json' => 'json',
            'php', 'blade.php' => 'php',
            'html' => 'html',
            'md' => 'markdown',
            'svg' => 'xml',
            default => 'plaintext',
        };
    }

    protected function resolveExistingPath(string $relativePath): string
    {
        $normalizedPath = $this->normalizeRelativePath($relativePath);
        $root = $this->matchingRoot($normalizedPath);

        if ($root === null) {
            throw new InvalidArgumentException('This path is outside the allowed developer editor roots.');
        }

        $absolutePath = base_path($normalizedPath);
        $realPath = realpath($absolutePath);
        $realRoot = realpath(base_path($root));

        if ($realPath === false || $realRoot === false || ! str_starts_with($realPath, $realRoot)) {
            throw new InvalidArgumentException('The requested file could not be resolved safely.');
        }

        if (! is_file($realPath)) {
            throw new InvalidArgumentException('The requested path is not a file.');
        }

        return $realPath;
    }

    protected function normalizePublicDirectory(?string $directory): string
    {
        $trimmed = trim((string) $directory);
        $relativePath = 'public';

        if ($trimmed !== '') {
            $sanitized = trim(str_replace('\\', '/', $trimmed), '/');

            if (str_contains($sanitized, '..')) {
                throw new InvalidArgumentException('Asset directory traversal is not allowed.');
            }

            $relativePath = $sanitized === 'public' || str_starts_with($sanitized, 'public/')
                ? $sanitized
                : 'public/'.$sanitized;
        }

        if ($relativePath !== 'public' && ! str_starts_with($relativePath, 'public/')) {
            throw new InvalidArgumentException('Assets can only be uploaded inside the public directory.');
        }

        return $relativePath;
    }

    protected function normalizeRelativePath(string $relativePath): string
    {
        $normalizedPath = trim(str_replace('\\', '/', $relativePath));
        $normalizedPath = ltrim($normalizedPath, '/');

        if ($normalizedPath === '' || str_contains($normalizedPath, '..')) {
            throw new InvalidArgumentException('Invalid file path.');
        }

        return $normalizedPath;
    }

    protected function resolveCreatablePath(string $relativePath): string
    {
        $normalizedPath = $this->normalizeRelativePath($relativePath);
        $root = $this->matchingRoot($normalizedPath);

        if ($root === null) {
            throw new InvalidArgumentException('This path is outside the allowed developer editor roots.');
        }

        $absolutePath = base_path($normalizedPath);

        if (file_exists($absolutePath)) {
            throw new InvalidArgumentException('A file or folder already exists at that path.');
        }

        $parentPath = dirname($absolutePath);
        $realParent = realpath($parentPath);
        $realRoot = realpath(base_path($root));

        if ($realParent === false || $realRoot === false || ! str_starts_with($realParent, $realRoot)) {
            throw new InvalidArgumentException('The requested path could not be resolved safely.');
        }

        return $absolutePath;
    }

    protected function resolveExistingDirectory(string $relativePath): string
    {
        $normalizedPath = $this->normalizeRelativePath($relativePath);
        $root = $this->matchingRoot($normalizedPath);

        if ($root === null) {
            throw new InvalidArgumentException('This path is outside the allowed developer editor roots.');
        }

        $absolutePath = base_path($normalizedPath);
        $realPath = realpath($absolutePath);
        $realRoot = realpath(base_path($root));

        if ($realPath === false || $realRoot === false || ! str_starts_with($realPath, $realRoot)) {
            throw new InvalidArgumentException('The requested folder could not be resolved safely.');
        }

        if (! is_dir($realPath)) {
            throw new InvalidArgumentException('The requested path is not a folder.');
        }

        return $realPath;
    }

    protected function pathFromDirectoryAndName(?string $directory, string $name): string
    {
        $trimmedDirectory = trim((string) $directory);
        $trimmedName = trim($name);

        if ($trimmedName === '') {
            throw new InvalidArgumentException('A file or folder name is required.');
        }

        return trim(
            ($trimmedDirectory !== '' && $trimmedDirectory !== '.'
                ? trim(str_replace('\\', '/', $trimmedDirectory), '/') . '/'
                : '')
            . $trimmedName,
            '/',
        );
    }

    protected function isDirectoryPath(string $relativePath): bool
    {
        $normalizedPath = $this->normalizeRelativePath($relativePath);
        $absolutePath = base_path($normalizedPath);

        return is_dir($absolutePath);
    }

    protected function matchingRoot(string $relativePath): ?string
    {
        foreach ($this->allowedRoots as $root) {
            if ($relativePath === $root || str_starts_with($relativePath, $root.'/')) {
                return $root;
            }
        }

        return null;
    }

    /**
     * @return array{successful: bool, output: string, error: string, exit_code: int}
     */
    protected function runGit(array $arguments): array
    {
        $process = new Process(['git', ...$arguments], base_path());
        $process->run();

        return [
            'successful' => $process->isSuccessful(),
            'output' => $process->getOutput(),
            'error' => $process->getErrorOutput(),
            'exit_code' => $process->getExitCode() ?? 1,
        ];
    }

    protected function runGitOrFail(array $arguments, string $fallbackMessage): void
    {
        $result = $this->runGit($arguments);

        if ($result['successful']) {
            return;
        }

        $error = trim($result['error'] ?: $result['output']);

        throw new RuntimeException($error !== '' ? $error : $fallbackMessage);
    }

    protected function shouldRebuildFrontendAssets(string $relativePath): bool
    {
        return str_starts_with($relativePath, 'resources/js/')
            || str_starts_with($relativePath, 'resources/css/')
            || str_starts_with($relativePath, 'resources/views/')
            || in_array($relativePath, [
                'package.json',
                'package-lock.json',
                'vite.config.ts',
                'tsconfig.json',
                'tailwind.config.js',
                'tailwind.config.ts',
                'postcss.config.js',
                'postcss.config.cjs',
                'postcss.config.mjs',
            ], true);
    }

    protected function isLiveDevModeEnabled(): bool
    {
        return (bool) config('live-dev.enabled', false);
    }
}
