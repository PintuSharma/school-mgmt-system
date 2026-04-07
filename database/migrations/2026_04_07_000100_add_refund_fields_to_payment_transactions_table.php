<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payment_transactions', function (Blueprint $table) {
            $table->string('refund_status')->default('not_refunded')->after('fulfillment_status');
            $table->decimal('refund_amount', 10, 2)->nullable()->after('fulfilled_at');
            $table->string('refund_reference')->nullable()->after('refund_amount');
            $table->json('refund_payload')->nullable()->after('refund_reference');
            $table->text('refund_reason')->nullable()->after('refund_payload');
            $table->text('refund_error')->nullable()->after('refund_reason');
            $table->foreignId('refunded_by')->nullable()->after('refund_error')->constrained('users')->nullOnDelete();
            $table->timestamp('refunded_at')->nullable()->after('refunded_by');
        });
    }

    public function down(): void
    {
        Schema::table('payment_transactions', function (Blueprint $table) {
            $table->dropConstrainedForeignId('refunded_by');
            $table->dropColumn([
                'refund_status',
                'refund_amount',
                'refund_reference',
                'refund_payload',
                'refund_reason',
                'refund_error',
                'refunded_at',
            ]);
        });
    }
};
