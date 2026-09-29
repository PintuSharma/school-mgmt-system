<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('work_charges', function (Blueprint $table): void {
            $table->id();
            $table->string('group_name_en');
            $table->string('group_name_hi');
            $table->string('name_en');
            $table->string('name_hi');
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
            $table->index(['group_name_en', 'sort_order']);
        });

        Schema::create('staff_work_charge', function (Blueprint $table): void {
            $table->foreignId('staff_id')->constrained('staff')->cascadeOnDelete();
            $table->foreignId('work_charge_id')->constrained('work_charges')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['staff_id', 'work_charge_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('staff_work_charge');
        Schema::dropIfExists('work_charges');
    }
};
