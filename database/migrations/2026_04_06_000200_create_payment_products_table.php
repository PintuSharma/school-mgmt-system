<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_products', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->decimal('price', 10, 2)->default(0);
            $table->string('currency', 3)->default('INR');
            $table->boolean('is_active')->default(true);
            $table->json('settings')->nullable();
            $table->timestamps();
        });

        DB::table('payment_products')->insert([
            'code' => 'student-id-card-download',
            'name' => 'Student ID Card Download',
            'description' => 'Unlock bulk student ID card PDF downloads for the school with a preview watermark before purchase.',
            'price' => 399,
            'currency' => 'INR',
            'is_active' => true,
            'settings' => json_encode([
                'badge' => 'One-time module unlock',
                'category' => 'student-module',
                'watermark_text' => 'Preview Only',
            ], JSON_THROW_ON_ERROR),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_products');
    }
};
