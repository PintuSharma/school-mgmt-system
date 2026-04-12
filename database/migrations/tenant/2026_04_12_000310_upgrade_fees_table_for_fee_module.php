<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fees', function (Blueprint $table) {
            $table->foreignId('fee_structure_id')->nullable()->after('id')->constrained('fee_structures')->nullOnDelete();
            $table->foreignId('session_id')->nullable()->after('fee_structure_id')->constrained('academic_sessions')->nullOnDelete();
            $table->foreignId('class_id')->nullable()->after('student_id')->constrained('classes')->nullOnDelete();
            $table->string('title')->nullable()->after('class_id');
            $table->decimal('base_amount', 10, 2)->default(0)->after('amount');
            $table->decimal('exempted_amount', 10, 2)->default(0)->after('base_amount');
            $table->decimal('paid_amount', 10, 2)->default(0)->after('exempted_amount');
            $table->string('payment_method', 30)->nullable()->after('status');
            $table->string('payment_reference')->nullable()->after('payment_method');
            $table->string('receipt_number')->nullable()->after('payment_reference');
            $table->text('exemption_reason')->nullable()->after('receipt_number');
            $table->foreignId('collected_by_user_id')->nullable()->after('exemption_reason')->constrained('users')->nullOnDelete();
            $table->timestamp('assigned_at')->nullable()->after('collected_by_user_id');
            $table->json('meta')->nullable()->after('notes');
        });
    }

    public function down(): void
    {
        Schema::table('fees', function (Blueprint $table) {
            $table->dropConstrainedForeignId('fee_structure_id');
            $table->dropConstrainedForeignId('session_id');
            $table->dropConstrainedForeignId('class_id');
            $table->dropConstrainedForeignId('collected_by_user_id');
            $table->dropColumn([
                'title',
                'base_amount',
                'exempted_amount',
                'paid_amount',
                'payment_method',
                'payment_reference',
                'receipt_number',
                'exemption_reason',
                'assigned_at',
                'meta',
            ]);
        });
    }
};
