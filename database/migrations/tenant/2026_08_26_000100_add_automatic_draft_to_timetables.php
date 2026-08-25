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
            $table->json('automatic_draft_payload')->nullable()->after('intervals');
        });
    }

    public function down(): void
    {
        Schema::connection('tenant')->table('timetables', function (Blueprint $table): void {
            $table->dropColumn('automatic_draft_payload');
        });
    }
};
