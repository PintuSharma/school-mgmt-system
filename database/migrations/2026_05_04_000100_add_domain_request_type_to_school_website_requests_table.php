<?php

use App\Support\DomainRequestType;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->string('domain_request_type')
                ->default(DomainRequestType::OWNED_DOMAIN)
                ->after('desired_domain');
        });
    }

    public function down(): void
    {
        Schema::table('school_website_requests', function (Blueprint $table) {
            $table->dropColumn('domain_request_type');
        });
    }
};
