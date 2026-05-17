<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('vocabulary_words') || Schema::hasTable('tenant_vocabulary_words')) {
            return;
        }

        if (Schema::hasTable('student_vocabulary_progress')) {
            Schema::table('student_vocabulary_progress', function (Blueprint $table): void {
                $table->dropForeign(['vocabulary_word_id']);
            });
        }

        if (Schema::hasTable('student_vocabulary_attempts')) {
            Schema::table('student_vocabulary_attempts', function (Blueprint $table): void {
                $table->dropForeign(['vocabulary_word_id']);
            });
        }

        Schema::rename('vocabulary_words', 'tenant_vocabulary_words');

        if (Schema::hasTable('student_vocabulary_progress')) {
            Schema::table('student_vocabulary_progress', function (Blueprint $table): void {
                $table->foreign('vocabulary_word_id')
                    ->references('id')
                    ->on('tenant_vocabulary_words')
                    ->cascadeOnDelete();
            });
        }

        if (Schema::hasTable('student_vocabulary_attempts')) {
            Schema::table('student_vocabulary_attempts', function (Blueprint $table): void {
                $table->foreign('vocabulary_word_id')
                    ->references('id')
                    ->on('tenant_vocabulary_words')
                    ->cascadeOnDelete();
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('tenant_vocabulary_words') || Schema::hasTable('vocabulary_words')) {
            return;
        }

        if (Schema::hasTable('student_vocabulary_progress')) {
            Schema::table('student_vocabulary_progress', function (Blueprint $table): void {
                $table->dropForeign(['vocabulary_word_id']);
            });
        }

        if (Schema::hasTable('student_vocabulary_attempts')) {
            Schema::table('student_vocabulary_attempts', function (Blueprint $table): void {
                $table->dropForeign(['vocabulary_word_id']);
            });
        }

        Schema::rename('tenant_vocabulary_words', 'vocabulary_words');

        if (Schema::hasTable('student_vocabulary_progress')) {
            Schema::table('student_vocabulary_progress', function (Blueprint $table): void {
                $table->foreign('vocabulary_word_id')
                    ->references('id')
                    ->on('vocabulary_words')
                    ->cascadeOnDelete();
            });
        }

        if (Schema::hasTable('student_vocabulary_attempts')) {
            Schema::table('student_vocabulary_attempts', function (Blueprint $table): void {
                $table->foreign('vocabulary_word_id')
                    ->references('id')
                    ->on('vocabulary_words')
                    ->cascadeOnDelete();
            });
        }
    }
};
