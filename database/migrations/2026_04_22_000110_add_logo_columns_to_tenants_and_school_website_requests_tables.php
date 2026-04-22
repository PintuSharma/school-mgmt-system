<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->string('logo_url')->nullable()->after('admission_note');
        });

        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->string('logo_url')->nullable()->after('location');
        });
    }

    public function down(): void
    {
        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->dropColumn('logo_url');
        });

        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn('logo_url');
        });
    }
};
