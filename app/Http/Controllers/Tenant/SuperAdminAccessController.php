<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;

class SuperAdminAccessController extends Controller
{
    public function __invoke(Request $request)
    {
        if (! $request->hasValidSignature(false)) {
            abort(403);
        }

        $user = User::role('admin', 'tenant')->orderBy('id')->first()
            ?? User::orderBy('id')->first();

        if (! $user) {
            return Redirect::route('tenant.login')
                ->with('error', 'No tenant login account is available for this school yet.');
        }

        Auth::guard('tenant')->logout();
        Auth::guard('tenant')->login($user);

        $request->session()->regenerate();

        return Redirect::route('tenant.dashboard')
            ->with('success', 'Signed in to the school dashboard from superadmin.');
    }
}
