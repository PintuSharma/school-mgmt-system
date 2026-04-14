<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('users', 'student_id')) {
            return;
        }

        Schema::table('users', function (Blueprint $table) {
            $column = $table->foreignId('student_id')
                ->nullable();

            if (Schema::hasColumn('users', 'phone')) {
                $column->after('phone');
            }

            $column->constrained('students')
                ->nullOnDelete()
                ->unique();
        });
    }

    public function down(): void
    {
        if (! Schema::hasColumn('users', 'student_id')) {
            return;
        }

        Schema::table('users', function (Blueprint $table) {
            $table->dropConstrainedForeignId('student_id');
        });
    }
};
