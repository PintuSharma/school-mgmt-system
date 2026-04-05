<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->foreignId('plan_id')->nullable()->after('desired_domain')->constrained()->nullOnDelete();
            $table->string('theme_key')->nullable()->after('plan_id');
            $table->string('payment_status')->default('unpaid')->after('status');
        });
    }

    public function down(): void
    {
        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->dropConstrainedForeignId('plan_id');
            $table->dropColumn(['theme_key', 'payment_status']);
        });
    }
};
