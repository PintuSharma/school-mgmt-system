<?php

namespace App\Models\Central;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasFactory;
    use HasDatabase;
    use HasDomains;

    protected $connection = 'central';

    protected $casts = [
        'data' => 'array',
        'latitude' => 'float',
        'longitude' => 'float',
    ];

    public static function getCustomColumns(): array
    {
        return [
            'id',
            'tenancy_db_name',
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
            'logo_url',
            'created_at',
            'updated_at',
        ];
    }

    public function displayName(): string
    {
        return (string) ($this->name ?? data_get($this->data, 'name') ?? $this->id);
    }

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function approvedWebsiteRequest(): HasOne
    {
        return $this->hasOne(SchoolWebsiteRequest::class, 'approved_tenant_id');
    }

    public function testimonial(): HasOne
    {
        return $this->hasOne(SchoolTestimonial::class);
    }

    public function paymentTransactions(): HasMany
    {
        return $this->hasMany(PaymentTransaction::class);
    }

    public function schoolChats(): HasMany
    {
        return $this->hasMany(SchoolChat::class);
    }

    public function eContents(): HasMany
    {
        return $this->hasMany(AdminEContent::class, 'tenant_id');
    }
}
