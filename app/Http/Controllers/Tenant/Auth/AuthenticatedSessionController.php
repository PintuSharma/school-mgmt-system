<?php

namespace App\Http\Controllers\Tenant\Auth;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Student;
use App\Models\Tenant\User;
use App\Support\SchoolWebsiteData;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AuthenticatedSessionController extends Controller
{
    public function create(Request $request, SchoolWebsiteData $schoolWebsiteData)
    {
        $tenant = tenant();
        $website = $tenant
            ? $schoolWebsiteData->buildWebsite($request->getHost(), $tenant)
            : [];

        return Inertia::render('Tenant/Auth/Login', [
            'school' => $website['school'] ?? null,
            'sections' => $website['sections'] ?? null,
        ]);
    }

    public function store(Request $request)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        if (! Auth::guard('tenant')->attempt($credentials, $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => __('auth.failed'),
            ]);
        }

        $request->session()->regenerate();

        $user = Auth::guard('tenant')->user();

        if ($user instanceof User && $user->hasRole('student')) {
            $student = $this->resolveStudentForLogin($user);

            if (! $student || $student->trashed() || ! $student->is_active) {
                Auth::guard('tenant')->logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                throw ValidationException::withMessages([
                    'email' => 'This student account is inactive or has been deleted.',
                ]);
            }
        }

        $defaultRoute = $user && method_exists($user, 'can') && $user->can('tenant.dashboard.view')
            ? route('tenant.dashboard')
            : route('tenant.fees.index');

        return Redirect::intended($defaultRoute);
    }

    public function destroy(Request $request)
    {
        Auth::guard('tenant')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return Redirect::route('tenant.login');
    }

    protected function resolveStudentForLogin(User $user): ?Student
    {
        if ($user->student_id) {
            return Student::withTrashed()->find($user->student_id);
        }

        return Student::withTrashed()->firstWhere('email', $user->email);
    }
}
