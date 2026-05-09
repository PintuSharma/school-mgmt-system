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
