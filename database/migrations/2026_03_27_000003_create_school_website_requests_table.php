<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_website_requests', function (Blueprint $table) {
            $table->id();
            $table->string('requester_name');
            $table->string('requester_email');
            $table->string('requester_phone')->nullable();
            $table->string('school_name');
            $table->string('school_email')->nullable();
            $table->string('school_phone')->nullable();
            $table->string('board')->nullable();
            $table->string('location')->nullable();
            $table->string('desired_domain')->nullable();
            $table->text('message')->nullable();
            $table->string('status')->default('pending');
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('approved_tenant_id')->nullable()->unique();
            $table->json('approval_payload')->nullable();
            $table->timestamps();

            $table->foreign('approved_tenant_id')
                ->references('id')
                ->on('tenants')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_website_requests');
    }
};
