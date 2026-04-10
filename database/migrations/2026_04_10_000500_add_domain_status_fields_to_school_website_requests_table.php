<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->string('domain_lookup_domain')->nullable()->after('desired_domain');
            $table->string('domain_status')->nullable()->after('domain_lookup_domain');
            $table->timestamp('domain_checked_at')->nullable()->after('domain_status');
            $table->timestamp('domain_expires_at')->nullable()->after('domain_checked_at');
            $table->string('domain_renewal_url')->nullable()->after('domain_expires_at');
            $table->json('domain_status_meta')->nullable()->after('domain_renewal_url');
        });
    }

    public function down(): void
    {
        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->dropColumn([
                'domain_lookup_domain',
                'domain_status',
                'domain_checked_at',
                'domain_expires_at',
                'domain_renewal_url',
                'domain_status_meta',
            ]);
        });
    }
};
