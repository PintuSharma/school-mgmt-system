<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Fee;
use Inertia\Inertia;

class FeeController extends Controller
{
    public function index()
    {
        $fees = Fee::latest('due_date')->paginate(15);

        return Inertia::render('Tenant/Fees/Index', [
            'fees' => $fees,
        ]);
    }
}
