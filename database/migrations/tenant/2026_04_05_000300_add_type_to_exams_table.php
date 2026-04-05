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
        if (! Schema::hasTable('exams')) {
            return;
        }

        $addedTypeColumn = false;

        if (! Schema::hasColumn('exams', 'type')) {
            Schema::table('exams', function (Blueprint $table): void {
                $table->string('type', 50)->default('general')->after('name');
            });

            $addedTypeColumn = true;
        }

        DB::table('exams')
            ->whereIn('name', ['First Shift', 'Second Shift', 'प्रथम पारी', 'द्वितीय पारी'])
            ->update(['type' => 'datesheet']);

        DB::table('exams')
            ->where('name', 'Annual Examination')
            ->update(['type' => 'question_paper']);

        DB::table('exams')
            ->whereNull('type')
            ->orWhere('type', '')
            ->update(['type' => 'general']);

        if ($addedTypeColumn) {
            Schema::table('exams', function (Blueprint $table): void {
                $table->index('type');
            });
        }
    }

    public function down(): void
    {
        if (! Schema::hasTable('exams') || ! Schema::hasColumn('exams', 'type')) {
            return;
        }

        Schema::table('exams', function (Blueprint $table): void {
            $table->dropIndex(['type']);
            $table->dropColumn('type');
        });
    }
};
