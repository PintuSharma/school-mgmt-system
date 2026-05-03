<?php

namespace App\Http\Controllers;

use App\Models\Central\Domain;
use App\Services\Domains\GoDaddyDomainService;
use App\Support\DomainRequestType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DomainCheckController extends Controller
{
    public function __construct(protected GoDaddyDomainService $goDaddyDomainService) {}

    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'domain' => ['nullable', 'string', 'max:255'],
            'domain_request_type' => ['nullable', 'string', 'in:'.implode(',', DomainRequestType::values())],
        ]);

        $requestType = $validated['domain_request_type'] ?? DomainRequestType::OWNED_DOMAIN;
        $result = $this->goDaddyDomainService->inspect($validated['domain'] ?? null);
        $normalizedDomain = $result['normalized_domain'] ?? '';
        $assignedToTenant = $normalizedDomain !== ''
            && Domain::query()->where('domain', $normalizedDomain)->exists();
        $canUseOwnedDomain = DomainRequestType::canUseOwnedDomain($result, $assignedToTenant);
        $canUseNewDomain = DomainRequestType::canUseNewDomain($result, $assignedToTenant);

        return response()->json([
            'result' => [
                ...$result,
                'domain_request_type' => $requestType,
                'domain_request_type_label' => DomainRequestType::label($requestType),
                'valid_domain' => DomainRequestType::isValidDomain($result),
                'assigned_to_tenant' => $assignedToTenant,
                'can_use_for_owned_domain' => $canUseOwnedDomain,
                'can_use_for_new_domain' => $canUseNewDomain,
                'can_submit_request' => DomainRequestType::canSubmit($requestType, $result, $assignedToTenant),
            ],
        ]);
    }
}
