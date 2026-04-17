<?php

use App\Support\SchoolThemeCatalog;

test('school theme catalog loads tenant themes from theme folders', function () {
    $themes = SchoolThemeCatalog::all();

    expect($themes)->toHaveKeys([
        'ocean',
        'sunrise',
        'forest',
        'royal',
        'rose',
    ]);

    expect($themes['ocean'])->toMatchArray([
        'key' => 'ocean',
        'name' => 'Campus Classic',
    ]);

    expect($themes['royal']['description'])->not->toBe('');

    expect(SchoolThemeCatalog::labels())->toMatchArray([
        'ocean' => 'Campus Classic',
        'sunrise' => 'Sunrise Editorial',
        'forest' => 'Forest Horizon',
        'royal' => 'Royal Glass',
        'rose' => 'Rose Spotlight',
    ]);
});
