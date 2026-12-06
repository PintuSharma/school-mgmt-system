<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('staff_work_charge', function (Blueprint $table): void {
            $table->string('assignment_type')->default('in_charge')->after('work_charge_id');
        });
    }

    public function down(): void
    {
        Schema::table('staff_work_charge', function (Blueprint $table): void {
            $table->dropColumn('assignment_type');
        });
    }
};
