<?php

use App\Support\SchoolThemeCatalog;

test('school theme catalog loads tenant themes from theme folders', function () {
    $themes = SchoolThemeCatalog::all();

    expect($themes)->toHaveKeys([
        'ocean',
        'sunrise',
        'forest',
        'royal',
        'lavender',
        'edura',
        'rose',
    ]);

    expect($themes['ocean'])->toMatchArray([
        'key' => 'ocean',
        'name' => 'Campus Classic',
    ]);

    expect($themes['lavender'])->toMatchArray([
        'key' => 'lavender',
        'access' => 'paid',
        'unlock_mode' => 'product',
        'payment_product_code' => 'website-theme-lavender',
    ]);

    expect(SchoolThemeCatalog::requiresPaidPlan('lavender'))->toBeFalse();
    expect(SchoolThemeCatalog::requiresSeparatePurchase('lavender'))->toBeTrue();
    expect(SchoolThemeCatalog::paymentProductCode('lavender'))
        ->toBe('website-theme-lavender');

    expect($themes['edura'])->toMatchArray([
        'key' => 'edura',
        'access' => 'paid',
        'unlock_mode' => 'product',
        'payment_product_code' => 'website-theme-edura',
    ]);

    expect(SchoolThemeCatalog::requiresPaidPlan('edura'))->toBeFalse();
    expect(SchoolThemeCatalog::requiresSeparatePurchase('edura'))->toBeTrue();
    expect(SchoolThemeCatalog::paymentProductCode('edura'))
        ->toBe('website-theme-edura');

    expect($themes['royal']['description'])->not->toBe('');

    expect(SchoolThemeCatalog::labels())->toMatchArray([
        'ocean' => 'Campus Classic (Free)',
        'sunrise' => 'Sunrise Editorial (Free)',
        'forest' => 'Forest Horizon (Free)',
        'royal' => 'Royal Glass (Free)',
        'lavender' => 'Lavender Learn (Paid)',
        'edura' => 'Edura Academy (Paid)',
        'rose' => 'Rose Spotlight (Free)',
    ]);
});
