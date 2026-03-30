<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('staff', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('employee_id')->nullable()->unique();
            $table->string('father_name')->nullable();
            $table->string('gender', 32)->nullable();
            $table->date('dob')->nullable();
            $table->string('post')->nullable();
            $table->string('subject')->nullable();
            $table->date('date_of_joining')->nullable();
            $table->text('address')->nullable();
            $table->string('aadhar_no', 32)->nullable();
            $table->string('pan_no', 32)->nullable();
            $table->string('mobile_no', 32)->nullable();
            $table->string('blood_group', 10)->nullable();
            $table->string('email')->nullable();
            $table->timestamps();

            $table->index('name');
            $table->index('post');
            $table->index('subject');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('staff');
    }
};
