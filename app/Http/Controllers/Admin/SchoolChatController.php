<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\SchoolChat;
use App\Models\Central\SchoolChatMessage;
use App\Models\Central\Tenant;
use App\Services\Central\SchoolChatService;
use App\Support\YajraDataTableResponder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Yajra\DataTables\Facades\DataTables;

class SchoolChatController extends Controller
{
    public function __construct(protected SchoolChatService $schoolChatService)
    {
    }

    public function index(Request $request): Response|JsonResponse
    {
        $baseQuery = Tenant::query()->with('domains');

        $transformTenant = function (Tenant $tenant): array {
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
                'id' => $tenant->id,
                'tenant_id' => $tenant->id,
                'tenant_name' => $tenant->displayName(),
                'tenant_domain' => $tenant->domains->first()?->domain,
                'plan' => $tenant->plan,
                'last_message' => $lastMessage?->body,
                'last_message_at' => $lastMessage?->created_at?->toDateTimeString(),
                'unread_count' => $unreadCount,
            ];
        };

        if ($request->has('draw')) {
            $dataTable = DataTables::eloquent($baseQuery)
                ->filterColumn('name', function ($q, string $keyword): void {
                    $q->where(function ($sub) use ($keyword): void {
                        $sub->where('name', 'like', "%{$keyword}%")
                            ->orWhere('id', 'like', "%{$keyword}%")
                            ->orWhere('email', 'like', "%{$keyword}%");
                    });
                })
                ->filterColumn('tenant_domain', function ($q, string $keyword): void {
                    $q->whereHas('domains', fn ($d) => $d->where('domain', 'like', "%{$keyword}%"));
                });

            return YajraDataTableResponder::make($dataTable, $transformTenant);
        }

        $initialTenantId = (string) $request->query('tenant', '');
        $initialTenant = $initialTenantId !== ''
            ? Tenant::query()->with('domains')->find($initialTenantId)
            : null;

        return Inertia::render('Admin/Chat/Index', [
            'stats' => [
                'total_schools' => Tenant::query()->count(),
                'open_threads' => SchoolChat::query()->count(),
                'unread_messages' => SchoolChatMessage::query()
                    ->where('sender_type', 'tenant')
                    ->whereNull('read_at')
                    ->count(),
            ],
            'initialTenant' => $initialTenant ? [
                'id' => $initialTenant->id,
                'name' => $initialTenant->displayName(),
                'domain' => $initialTenant->domains->first()?->domain,
            ] : null,
        ]);
    }

    public function messages(Tenant $tenant): JsonResponse
    {
        $tenant->loadMissing('domains');
        $chat = $this->schoolChatService->chatForTenant($tenant);

        SchoolChatMessage::query()
            ->where('school_chat_id', $chat->id)
            ->where('sender_type', 'tenant')
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        $messages = $chat->messages()
            ->latest('created_at')
            ->take(100)
            ->get()
            ->reverse()
            ->values()
            ->map(fn (SchoolChatMessage $message) => $this->schoolChatService->payload($message));

        return response()->json([
            'tenant' => [
                'id' => $tenant->id,
                'name' => $tenant->displayName(),
                'domain' => $tenant->domains->first()?->domain,
            ],
            'messages' => $messages,
        ]);
    }

    public function store(Request $request, Tenant $tenant): RedirectResponse|JsonResponse
    {
        $validated = $request->validate([
            'body' => ['required', 'string', 'max:5000'],
        ]);

        $message = $this->schoolChatService->sendSuperadminMessage(
            $tenant,
            $request->user(),
            $validated['body'],
        );

        if ($request->expectsJson()) {
            return response()->json([
                'message' => $this->schoolChatService->payload($message),
            ]);
        }

        return back()->with('success', 'Message sent to the school.');
    }
}
