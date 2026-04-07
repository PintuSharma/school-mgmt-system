<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_chat_messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('school_chat_id')->constrained()->cascadeOnDelete();
            $table->string('tenant_id');
            $table->string('sender_type');
            $table->foreignId('superadmin_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->unsignedBigInteger('tenant_user_id')->nullable();
            $table->string('sender_name');
            $table->text('body');
            $table->timestamp('read_at')->nullable();
            $table->timestamps();

            $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
            $table->index(['tenant_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_chat_messages');
    }
};
