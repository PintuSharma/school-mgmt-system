<?php

namespace Database\Seeders;

use App\Models\Central\Tenant;
use Illuminate\Database\Seeder;

class TenantIdCardBrandingSeeder extends Seeder
{
    public function run(): void
    {
        $tenant = Tenant::query()->find('ggsssmandar');

        if (! $tenant) {
            return;
        }

        $existing = is_array($tenant->getAttribute('id_card'))
            ? $tenant->getAttribute('id_card')
            : [];

        $tenant->id_card = array_merge($existing, [
            'school_name' => 'Government Girls Senior Secondary School, Mandar',
            'school_name_hi' => 'राजकीय बालिका उच्च माध्यमिक विद्यालय, मंडार',
            'school_address' => 'Mandar, Sirohi, Rajasthan',
            'school_address_hi' => 'मंडार, सिरोही, राजस्थान',
            'school_contact' => '+91 94140 22118',
            'academic_session' => '2026-27',
            'principal_name' => 'Mrs. Kavita Sharma',
            'principal_name_hi' => 'श्रीमती कविता शर्मा',
            'school_logo_url' => $existing['school_logo_url'] ?? null,
            'principal_signature_url' => $existing['principal_signature_url'] ?? null,
        ]);

        $tenant->save();
    }
}
