<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::connection('tenant')->table('timetables', function (Blueprint $table): void {
            $table->string('school_name_en')->nullable()->after('title_hi');
            $table->string('school_name_hi')->nullable()->after('school_name_en');
        });
    }

    public function down(): void
    {
        Schema::connection('tenant')->table('timetables', function (Blueprint $table): void {
            $table->dropColumn(['school_name_en', 'school_name_hi']);
        });
    }
};
