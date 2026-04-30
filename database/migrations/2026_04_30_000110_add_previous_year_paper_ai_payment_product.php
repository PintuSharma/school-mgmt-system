<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::table('payment_products')->updateOrInsert(
            ['code' => 'previous-year-paper-ai'],
            [
                'name' => 'Previous Year Paper AI Answers',
                'description' => 'Unlock AI-generated answers for previous year papers after the free answer limit is used.',
                'price' => 99,
                'currency' => 'INR',
                'is_active' => true,
                'settings' => json_encode([
                    'badge' => 'Student AI unlock',
                    'category' => 'student-ai',
                    'free_answers_count' => 3,
                ], JSON_THROW_ON_ERROR),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        );
    }

    public function down(): void
    {
        DB::table('payment_products')->where('code', 'previous-year-paper-ai')->delete();
    }
};
