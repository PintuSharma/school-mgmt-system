<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('staff', function (Blueprint $table) {
            if (! Schema::hasColumn('staff', 'user_id')) {
                $table->foreignId('user_id')->nullable()->after('id')->constrained('users')->nullOnDelete();
            }
        });

        if (! Schema::hasTable('staff') || ! Schema::hasTable('users')) {
            return;
        }

        $staffMembers = DB::table('staff')
            ->whereNull('user_id')
            ->whereNotNull('email')
            ->get();

        foreach ($staffMembers as $member) {
            $user = DB::table('users')->where('email', $member->email)->first();

            if (! $user) {
                continue;
            }

            DB::table('staff')->where('id', $member->id)->update([
                'user_id' => $user->id,
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('staff', function (Blueprint $table) {
            if (Schema::hasColumn('staff', 'user_id')) {
                $table->dropConstrainedForeignId('user_id');
            }
        });
    }
};
