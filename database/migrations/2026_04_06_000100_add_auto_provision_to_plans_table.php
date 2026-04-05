<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('plans', function (Blueprint $table) {
            $table->boolean('auto_provision_on_payment')->default(false)->after('is_active');
            $table->string('default_theme_key')->nullable()->after('auto_provision_on_payment');
        });
    }

    public function down(): void
    {
        Schema::table('plans', function (Blueprint $table) {
            $table->dropColumn(['auto_provision_on_payment', 'default_theme_key']);
        });
    }
};
