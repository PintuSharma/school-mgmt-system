<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    protected string $productCode = 'website-theme-prism-3d';

    public function up(): void
    {
        DB::table('payment_products')->updateOrInsert(
            ['code' => $this->productCode],
            [
                'name' => 'Prism 3D Theme',
                'description' => 'Premium 3D school website theme with layered hero sections, glossy gradients, and elevated admissions-first layouts.',
                'price' => 1999.00,
                'currency' => 'INR',
                'is_active' => true,
                'settings' => json_encode([
                    'category' => 'website-theme',
                    'theme_key' => 'prism',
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
