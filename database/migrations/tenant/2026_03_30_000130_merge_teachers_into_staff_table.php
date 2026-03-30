<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('teachers') || ! Schema::hasTable('staff')) {
            return;
        }

        $teachers = DB::table('teachers')->get();

        foreach ($teachers as $teacher) {
            $existing = null;

            if (! empty($teacher->email)) {
                $existing = DB::table('staff')->where('email', $teacher->email)->first();
            }

            if (! $existing) {
                $existing = DB::table('staff')
                    ->where('name', $teacher->name)
                    ->where('subject', $teacher->subject)
                    ->where('mobile_no', $teacher->phone)
                    ->first();
            }

            $payload = [
                'name' => $teacher->name,
                'email' => $teacher->email,
                'mobile_no' => $teacher->phone,
                'subject' => $teacher->subject,
                'post' => 'Teacher',
                'updated_at' => now(),
            ];

            if ($existing) {
                DB::table('staff')->where('id', $existing->id)->update($payload);
                continue;
            }

            DB::table('staff')->insert([
                ...$payload,
                'created_at' => $teacher->created_at ?? now(),
            ]);
        }

        Schema::dropIfExists('teachers');
    }

    public function down(): void
    {
    }
};
