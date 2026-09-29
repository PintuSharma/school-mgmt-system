<?php

namespace App\Models\Tenant;

use Illuminate\Support\Collection;

class WorkChargeGroup
{
    public function __construct(public string $nameEn, public string $nameHi, public Collection $charges) {}
}
