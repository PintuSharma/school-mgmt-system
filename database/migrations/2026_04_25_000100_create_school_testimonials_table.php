<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_testimonials', function (Blueprint $table) {
            $table->id();
            $table->string('tenant_id');
            $table->string('reviewer_name');
            $table->string('reviewer_role')->nullable();
            $table->string('title')->nullable();
            $table->text('review');
            $table->unsignedTinyInteger('rating');
            $table->string('status')->default('pending');
            $table->text('approval_notes')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('submitted_by_name')->nullable();
            $table->string('submitted_by_email')->nullable();
            $table->timestamps();

            $table->unique('tenant_id');
            $table->index(['status', 'approved_at']);
            $table->foreign('tenant_id')->references('id')->on('tenants')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('school_testimonials');
    }
};
