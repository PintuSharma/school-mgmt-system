<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Central\SchoolChatMessage;
use App\Services\Central\SchoolChatService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use App\Models\Tenant\User;

class SchoolChatController extends Controller
{
    public function __construct(protected SchoolChatService $schoolChatService)
    {
    }

    public function index(Request $request): Response
    {
        $tenant = tenant();
        $chat = $this->schoolChatService->chatForTenant($tenant);
        $user = $request->user('tenant');

        SchoolChatMessage::query()
            ->where('school_chat_id', $chat->id)
            ->where('sender_type', 'superadmin')
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return Inertia::render('Tenant/Chat/Index', [
            'mode' => $user instanceof User && $user->hasRole('student') ? 'student' : 'manage',
            'tenantChat' => [
                'tenant_id' => $tenant->id,
                'tenant_name' => $tenant->displayName(),
            ],
            'messages' => $chat->messages()
                ->latest('created_at')
                ->take(100)
                ->get()
                ->reverse()
                ->values()
                ->map(fn (SchoolChatMessage $message) => $this->schoolChatService->payload($message)),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $this->schoolChatService->sendTenantMessage(
            tenant(),
            $request->user('tenant'),
            $validated['body'],
        );

        return back()->with('success', 'Message sent to superadmin.');
    }
}
