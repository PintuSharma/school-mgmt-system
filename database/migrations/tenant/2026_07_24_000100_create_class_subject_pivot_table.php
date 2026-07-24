<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('class_subject', function (Blueprint $table) {
            $table->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->timestamps();

            $table->primary(['class_id', 'subject_id']);
        });

        DB::table('subjects')
            ->whereNotNull('class_id')
            ->select(['class_id', 'id as subject_id'])
            ->orderBy('id')
            ->each(function (object $subject): void {
                DB::table('class_subject')->insertOrIgnore([
                    'class_id' => $subject->class_id,
                    'subject_id' => $subject->subject_id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            });
    }

    public function down(): void
    {
        Schema::dropIfExists('class_subject');
    }
};
