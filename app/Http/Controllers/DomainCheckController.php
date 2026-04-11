<?php

namespace App\Http\Controllers;

use App\Models\Central\Domain;
use App\Services\Domains\GoDaddyDomainService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DomainCheckController extends Controller
{
    public function __construct(protected GoDaddyDomainService $goDaddyDomainService) {}

    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'domain' => ['nullable', 'string', 'max:255'],
        ]);

        $result = $this->goDaddyDomainService->inspect($validated['domain'] ?? null);
        $normalizedDomain = $result['normalized_domain'] ?? '';
        $assignedToTenant = $normalizedDomain !== ''
            && Domain::query()->where('domain', $normalizedDomain)->exists();
        $godaddyStatus = (string) ($result['status'] ?? '');
        $godaddyAllowsTenantUse = in_array($godaddyStatus, [
            'available',
            'registered',
            'not_configured',
            'unsupported',
        ], true);

        return response()->json([
            'result' => [
                ...$result,
                'assigned_to_tenant' => $assignedToTenant,
                'godaddy_allows_tenant_use' => $godaddyAllowsTenantUse,
                'can_use_for_tenant' => $normalizedDomain !== '' && ! $assignedToTenant && $godaddyAllowsTenantUse,
            ],
        ]);
    }
}
