<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    protected string $productCode = 'website-theme-lavender';

    public function up(): void
    {
        DB::table('payment_products')->updateOrInsert(
            ['code' => $this->productCode],
            [
                'name' => 'Lavender Learn Theme',
                'description' => 'Unlock the Lavender Learn website theme for this school with a one-time payment. Preview stays available before purchase.',
                'price' => 699,
                'currency' => 'INR',
                'is_active' => true,
                'settings' => json_encode([
                    'badge' => 'One-time theme unlock',
                    'category' => 'website-theme',
                    'theme_key' => 'lavender',
                ], JSON_THROW_ON_ERROR),
                'updated_at' => now(),
                'created_at' => now(),
            ],
        );
    }

    public function down(): void
    {
        DB::table('payment_products')
            ->where('code', $this->productCode)
            ->delete();
    }
};
