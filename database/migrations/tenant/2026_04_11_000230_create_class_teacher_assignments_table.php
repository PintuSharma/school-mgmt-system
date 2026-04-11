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
        Schema::create('class_teacher_assignments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('class_id')->constrained('classes')->cascadeOnDelete();
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->timestamps();

            $table->unique('class_id');
            $table->unique(['class_id', 'staff_id']);
            $table->index('staff_id');
        });

        $classes = DB::table('classes')
            ->whereNotNull('teacher_id')
            ->get(['id', 'teacher_id']);

        foreach ($classes as $class) {
            if (! DB::table('staff')->where('id', $class->teacher_id)->exists()) {
                continue;
            }

            DB::table('class_teacher_assignments')->updateOrInsert(
                ['class_id' => $class->id],
                [
                    'staff_id' => $class->teacher_id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
            );
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('class_teacher_assignments');
    }
};
