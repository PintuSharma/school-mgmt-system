<?php

namespace App\Models\Tenant;

use App\Models\Tenant\BaseModel;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

use App\Models\Tenant\SchoolClass;

class Subject extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'name',
        'name_en',
        'name_hi',
        'code',
        'code_en',
        'code_hi',
        'credits',
        'class_id',
    ];

    public function schoolClass(): BelongsTo
    {
        return $this->belongsTo(SchoolClass::class, 'class_id');
    }
}
