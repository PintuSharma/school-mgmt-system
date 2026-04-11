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
        Schema::create('academic_sessions', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->date('start_date');
            $table->date('end_date');
            $table->boolean('is_current')->default(false);
            $table->string('status', 32)->default('active');
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['is_current', 'status']);
        });

        $today = now();
        $startYear = (int) $today->format('n') >= 4
            ? (int) $today->format('Y')
            : (int) $today->copy()->subYear()->format('Y');
        $endYear = $startYear + 1;

        DB::table('academic_sessions')->insert([
            'name' => sprintf('%d-%02d', $startYear, $endYear % 100),
            'start_date' => sprintf('%d-04-01', $startYear),
            'end_date' => sprintf('%d-03-31', $endYear),
            'is_current' => true,
            'status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('academic_sessions');
    }
};
