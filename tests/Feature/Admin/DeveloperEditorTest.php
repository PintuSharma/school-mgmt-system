<?php

use App\Models\User;
use App\Support\PermissionCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;

uses(RefreshDatabase::class);

beforeEach(function () {
    PermissionCatalog::seedGuard('web', PermissionCatalog::centralRoles());
    $this->withHeader('Host', 'localhost');
});

test('developer admin can open the developer editor', function () {
    $user = User::factory()->create();
    $user->syncRoles(['developer-admin']);

    $response = $this->actingAs($user)->get('/admin/developer-editor');

    $response->assertOk();
});

test('users without permission cannot open the developer editor', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/admin/developer-editor');

    $response->assertForbidden();
});

test('developer admin can save an allowed text file', function () {
    $user = User::factory()->create();
    $user->syncRoles(['developer-admin']);

    $relativePath = 'resources/css/developer-editor-test.css';
    $absolutePath = base_path($relativePath);

    File::put($absolutePath, "body {\n    color: #111111;\n}\n");

    try {
        $response = $this->actingAs($user)->patch('/admin/developer-editor/file', [
            'path' => $relativePath,
            'content' => "body {\n    color: #222222;\n}\n",
        ]);

        $response->assertRedirect('/admin/developer-editor?path='.urlencode($relativePath));
        expect(File::get($absolutePath))->toContain('#222222');
    } finally {
        File::delete($absolutePath);
    }
});

test('developer admin can create an allowed text file', function () {
    $user = User::factory()->create();
    $user->syncRoles(['developer-admin']);

    $relativePath = 'resources/css/developer-editor-created.css';
    $absolutePath = base_path($relativePath);

    try {
        $response = $this->actingAs($user)->post('/admin/developer-editor/entries', [
            'type' => 'file',
            'directory' => 'resources/css',
            'name' => 'developer-editor-created.css',
            'content' => "body {\n    color: #123456;\n}\n",
        ]);

        $response->assertRedirect('/admin/developer-editor?path='.urlencode($relativePath));
        expect(File::exists($absolutePath))->toBeTrue();
        expect(File::get($absolutePath))->toContain('#123456');
    } finally {
        File::delete($absolutePath);
    }
});

test('developer admin can create a folder', function () {
    $user = User::factory()->create();
    $user->syncRoles(['developer-admin']);

    $relativePath = 'resources/css/developer-editor-folder';
    $absolutePath = base_path($relativePath);

    try {
        $response = $this->actingAs($user)->post('/admin/developer-editor/entries', [
            'type' => 'folder',
            'directory' => 'resources/css',
            'name' => 'developer-editor-folder',
        ]);

        $response->assertRedirect('/admin/developer-editor');
        expect(File::isDirectory($absolutePath))->toBeTrue();
    } finally {
        File::deleteDirectory($absolutePath);
    }
});
