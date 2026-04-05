<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->string('contact_number', 32)->nullable()->after('mother_name');
            $table->string('student_nic_code')->nullable()->unique()->after('contact_number');
            $table->string('apaar_id')->nullable()->after('student_nic_code');
            $table->string('photo_url')->nullable()->after('apaar_id');
        });
    }

    public function down(): void
    {
        Schema::table('students', function (Blueprint $table) {
            $table->dropUnique(['student_nic_code']);
            $table->dropColumn([
                'contact_number',
                'student_nic_code',
                'apaar_id',
                'photo_url',
            ]);
        });
    }
};
