<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendance_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->nullable()->constrained('students')->cascadeOnDelete();
            $table->foreignId('session_id')->nullable()->constrained('academic_sessions')->cascadeOnDelete();
            $table->foreignId('attendance_id')->nullable()->constrained('attendance')->nullOnDelete();
            $table->foreignId('sent_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('type', 64);
            $table->string('channel', 32)->default('whatsapp');
            $table->string('recipient_phone', 32)->nullable();
            $table->date('attendance_date')->nullable();
            $table->unsignedTinyInteger('report_month')->nullable();
            $table->unsignedSmallInteger('report_year')->nullable();
            $table->unsignedInteger('absence_streak_days')->nullable();
            $table->string('status', 32)->default('pending');
            $table->text('message')->nullable();
            $table->json('response_payload')->nullable();
            $table->timestamps();

            $table->index(['type', 'attendance_date']);
            $table->index(['student_id', 'session_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance_notifications');
    }
};
