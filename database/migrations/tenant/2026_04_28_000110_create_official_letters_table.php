<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('official_letters')) {
            return;
        }

        Schema::create('official_letters', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('template_id')->nullable()->constrained('official_letter_templates')->nullOnDelete();
            $table->string('title');
            $table->string('language_mode', 32)->default('bilingual');
            $table->string('status', 32)->default('draft');
            $table->string('reference_no', 120)->nullable();
            $table->date('issued_on')->nullable();
            $table->string('subject')->nullable();
            $table->string('subject_en')->nullable();
            $table->string('subject_hi')->nullable();
            $table->text('recipient')->nullable();
            $table->text('recipient_en')->nullable();
            $table->text('recipient_hi')->nullable();
            $table->longText('header_en')->nullable();
            $table->longText('header_hi')->nullable();
            $table->longText('header_hi_kruti')->nullable();
            $table->longText('content_en')->nullable();
            $table->longText('content_hi')->nullable();
            $table->longText('content_hi_kruti')->nullable();
            $table->longText('footer_en')->nullable();
            $table->longText('footer_hi')->nullable();
            $table->longText('footer_hi_kruti')->nullable();
            $table->json('meta')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'issued_on'], 'official_letters_status_issued_idx');
            $table->index(['language_mode', 'created_at'], 'official_letters_mode_created_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('official_letters');
    }
};
