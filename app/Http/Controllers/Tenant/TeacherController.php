<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\RedirectResponse;

class TeacherController extends Controller
{
    public function index(): RedirectResponse
    {
        return redirect()->route('tenant.staff.index');
    }
}
