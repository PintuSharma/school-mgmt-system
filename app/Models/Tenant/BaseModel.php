<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Model;

abstract class BaseModel extends Model
{
    protected $connection = 'tenant';
}
