<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->string('name')->nullable()->after('tenancy_db_name');
            $table->string('plan')->nullable()->after('name');
            $table->string('theme_key')->nullable()->after('plan');
            $table->text('address')->nullable()->after('theme_key');
            $table->string('board')->nullable()->after('address');
            $table->decimal('latitude', 10, 7)->nullable()->after('board');
            $table->decimal('longitude', 11, 8)->nullable()->after('latitude');
            $table->string('principal')->nullable()->after('longitude');
            $table->string('phone')->nullable()->after('principal');
            $table->string('email')->nullable()->after('phone');
            $table->string('slogan')->nullable()->after('email');
            $table->string('established')->nullable()->after('slogan');
            $table->text('overview')->nullable()->after('established');
            $table->string('hero_title')->nullable()->after('overview');
            $table->text('hero_description')->nullable()->after('hero_title');
            $table->text('admission_note')->nullable()->after('hero_description');
        });

        $this->backfillTenantProfileColumns();
    }

    public function down(): void
    {
        Schema::table('tenants', function (Blueprint $table) {
            $table->dropColumn([
                'name',
                'plan',
                'theme_key',
                'address',
                'board',
                'latitude',
                'longitude',
                'principal',
                'phone',
                'email',
                'slogan',
                'established',
                'overview',
                'hero_title',
                'hero_description',
                'admission_note',
            ]);
        });
    }

    protected function backfillTenantProfileColumns(): void
    {
        DB::table('tenants')
            ->select(['id', 'data', 'tenancy_db_name', 'created_at', 'updated_at'])
            ->orderBy('id')
            ->get()
            ->each(function (object $tenant): void {
                $data = $this->decodeTenantData($tenant->data ?? null);

                if ($data === []) {
                    return;
                }

                $updates = array_filter([
                    'tenancy_db_name' => $tenant->tenancy_db_name ?: $this->stringValue($data, 'tenancy_db_name'),
                    'name' => $this->stringValue($data, 'name'),
                    'plan' => $this->stringValue($data, 'plan'),
                    'theme_key' => $this->stringValue($data, 'theme_key'),
                    'address' => $this->stringValue($data, 'address', 'location'),
                    'board' => $this->stringValue($data, 'board'),
                    'latitude' => $this->numericValue($data, 'latitude'),
                    'longitude' => $this->numericValue($data, 'longitude'),
                    'principal' => $this->stringValue($data, 'principal'),
                    'phone' => $this->stringValue($data, 'phone'),
                    'email' => $this->stringValue($data, 'email'),
                    'slogan' => $this->stringValue($data, 'slogan'),
                    'established' => $this->stringValue($data, 'established'),
                    'overview' => $this->stringValue($data, 'overview'),
                    'hero_title' => $this->stringValue($data, 'hero_title'),
                    'hero_description' => $this->stringValue($data, 'hero_description'),
                    'admission_note' => $this->stringValue($data, 'admission_note'),
                    'created_at' => $tenant->created_at ?: $this->stringValue($data, 'created_at'),
                    'updated_at' => $tenant->updated_at ?: $this->stringValue($data, 'updated_at'),
                ], fn ($value) => $value !== null);

                if ($updates === []) {
                    return;
                }

                DB::table('tenants')
                    ->where('id', $tenant->id)
                    ->update($updates);
            });
    }

    /**
     * @return array<string, mixed>
     */
    protected function decodeTenantData(mixed $value): array
    {
        if (is_array($value)) {
            return $value;
        }

        if (! is_string($value) || $value === '') {
            return [];
        }

        $decoded = json_decode($value, true);

        return is_array($decoded) ? $decoded : [];
    }

    protected function stringValue(array $data, string ...$keys): ?string
    {
        foreach ($keys as $key) {
            $value = $data[$key] ?? null;

            if (is_string($value)) {
                $trimmed = trim($value);

                if ($trimmed !== '') {
                    return $trimmed;
                }
            }

            if (is_numeric($value)) {
                return (string) $value;
            }
        }

        return null;
    }

    protected function numericValue(array $data, string $key): ?float
    {
        $value = $data[$key] ?? null;

        return is_numeric($value) ? (float) $value : null;
    }
};
