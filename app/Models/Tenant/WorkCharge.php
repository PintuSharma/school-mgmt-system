<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class WorkCharge extends BaseModel
{
    protected $table = 'work_charges';

    protected $fillable = ['group_name_en', 'group_name_hi', 'name_en', 'name_hi', 'sort_order'];

    protected $casts = ['sort_order' => 'integer'];

    public function staff(): BelongsToMany
    {
        return $this->belongsToMany(Staff::class, 'staff_work_charge', 'work_charge_id', 'staff_id')
            ->withTimestamps();
    }
}
