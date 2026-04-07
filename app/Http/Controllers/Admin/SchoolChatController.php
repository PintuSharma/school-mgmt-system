<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\SchoolChat;
use App\Models\Central\SchoolChatMessage;
use App\Models\Central\Tenant;
use App\Services\Central\SchoolChatService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SchoolChatController extends Controller
{
    public function __construct(protected SchoolChatService $schoolChatService)
    {
    }

    public function index(Request $request): Response
    {
        $tenants = Tenant::query()
            ->with('domains')
            ->orderBy('created_at')
            ->get();

        $selectedTenantId = (string) ($request->query('tenant') ?: $tenants->first()?->id);
        $selectedTenant = $tenants->firstWhere('id', $selectedTenantId);

        $chat = $selectedTenant
            ? $this->schoolChatService->chatForTenant($selectedTenant)
            : null;

        if ($chat) {
            SchoolChatMessage::query()
                ->where('school_chat_id', $chat->id)
                ->where('sender_type', 'tenant')
                ->whereNull('read_at')
                ->update(['read_at' => now()]);
        }

        $conversationSummaries = $tenants->map(function (Tenant $tenant) {
            $chat = SchoolChat::query()->where('tenant_id', $tenant->id)->first();
            $lastMessage = $chat?->messages()->latest('created_at')->first();
            $unreadCount = $chat
                ? SchoolChatMessage::query()
                    ->where('school_chat_id', $chat->id)
                    ->where('sender_type', 'tenant')
                    ->whereNull('read_at')
                    ->count()
                : 0;

            return [
                'tenant_id' => $tenant->id,
                'tenant_name' => $tenant->data['name'] ?? $tenant->id,
                'tenant_domain' => $tenant->domains->first()?->domain,
                'last_message' => $lastMessage?->body,
                'last_message_at' => $lastMessage?->created_at?->toDateTimeString(),
                'unread_count' => $unreadCount,
            ];
        });

        return Inertia::render('Admin/Chat/Index', [
            'selectedTenant' => $selectedTenant ? [
                'id' => $selectedTenant->id,
                'name' => $selectedTenant->data['name'] ?? $selectedTenant->id,
                'domain' => $selectedTenant->domains->first()?->domain,
            ] : null,
            'conversations' => $conversationSummaries,
            'messages' => $chat
                ? $chat->messages()
                    ->latest('created_at')
                    ->take(100)
                    ->get()
                    ->reverse()
                    ->values()
                    ->map(fn (SchoolChatMessage $message) => $this->schoolChatService->payload($message))
                : [],
        ]);
    }

    public function store(Request $request, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $this->schoolChatService->sendSuperadminMessage(
            $tenant,
            $request->user(),
            $validated['body'],
        );

        return back()->with('success', 'Message sent to the school.');
    }
}
