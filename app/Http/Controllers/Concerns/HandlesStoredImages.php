<?php

namespace App\Http\Controllers\Concerns;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

trait HandlesStoredImages
{
    protected function replaceStoredImage(mixed $uploadedFile, ?string $currentUrl, string $folder): ?string
    {
        if (! $uploadedFile instanceof UploadedFile) {
            return $this->normalizeStoredImageUrl($currentUrl);
        }

        if ($currentUrl) {
            $this->deleteStoredImage($currentUrl);
        }

        return '/storage/'.$this->storeUploadedImage($uploadedFile, $folder);
    }

    protected function copyStoredImage(?string $imageUrl, string $folder): ?string
    {
        $imageUrl = $this->normalizeStoredImageUrl($imageUrl);

        if ($imageUrl === null) {
            return null;
        }

        $sourcePath = $this->pathFromStoredImageUrl($imageUrl);

        if ($sourcePath === null || ! Storage::disk('public')->exists($sourcePath)) {
            return $imageUrl;
        }

        $extension = pathinfo($sourcePath, PATHINFO_EXTENSION) ?: 'jpg';
        $targetPath = trim($folder, '/').'/'.Str::uuid()->toString().'.'.$extension;

        Storage::disk('public')->copy($sourcePath, $targetPath);

        return '/storage/'.$targetPath;
    }

    protected function storeUploadedImage(UploadedFile $uploadedImage, string $folder): string
    {
        $extension = $uploadedImage->getClientOriginalExtension() ?: $uploadedImage->extension() ?: 'jpg';
        $filename = Str::uuid()->toString().'.'.$extension;

        return $uploadedImage->storeAs(trim($folder, '/'), $filename, 'public');
    }

    protected function deleteStoredImage(string $imageUrl): void
    {
        $path = $this->pathFromStoredImageUrl($imageUrl);

        if ($path === null) {
            return;
        }

        Storage::disk('public')->delete($path);
    }

    protected function pathFromStoredImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = $this->normalizeStoredImageUrl($imageUrl);

        if ($imageUrl === null || ! str_starts_with($imageUrl, '/storage/')) {
            return null;
        }

        return ltrim(Str::after($imageUrl, '/storage/'), '/');
    }

    protected function normalizeStoredImageUrl(?string $imageUrl): ?string
    {
        $imageUrl = trim((string) $imageUrl);

        return $imageUrl !== '' ? $imageUrl : null;
    }
}
