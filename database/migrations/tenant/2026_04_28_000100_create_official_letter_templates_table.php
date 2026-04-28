<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('official_letter_templates')) {
            return;
        }

        Schema::create('official_letter_templates', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('language_mode', 32)->default('bilingual');
            $table->longText('header_en')->nullable();
            $table->longText('header_hi')->nullable();
            $table->longText('header_hi_kruti')->nullable();
            $table->longText('content_en')->nullable();
            $table->longText('content_hi')->nullable();
            $table->longText('content_hi_kruti')->nullable();
            $table->longText('footer_en')->nullable();
            $table->longText('footer_hi')->nullable();
            $table->longText('footer_hi_kruti')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['language_mode', 'created_at'], 'official_letter_templates_mode_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('official_letter_templates');
    }
};
