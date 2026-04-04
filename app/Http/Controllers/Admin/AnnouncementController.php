<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Central\AdminAnnouncement;
use App\Models\Central\Tenant;
use App\Services\Tenant\AnnouncementSender;
use App\Support\PlatformCommunicationSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function __construct(protected AnnouncementSender $sender)
    {
    }

    public function index(): Response
    {
        $tenants = Tenant::query()
            ->with('domains')
            ->orderBy('id')
            ->get();
        $platformCommunication = PlatformCommunicationSettings::current();

        return Inertia::render('Admin/Announcements/Index', [
            'form_defaults' => [
                'title' => '',
                'message' => '',
                'channel' => 'email',
                'recipient_scope' => 'all-schools',
            ],
            'school_summary' => [
                'total' => $tenants->count(),
                'email_ready' => $tenants->filter(fn (Tenant $tenant) => filled($this->schoolEmail($tenant)))->count(),
                'sms_ready' => $tenants->filter(fn (Tenant $tenant) => filled($this->schoolPhone($tenant)))->count(),
                'whatsapp_ready' => $tenants->filter(fn (Tenant $tenant) => filled($this->schoolWhatsappPhone($tenant)))->count(),
            ],
            'platform_settings' => [
                'sender_name' => $platformCommunication['sender_name'],
                'email_enabled' => $platformCommunication['email']['enabled'] ?? false,
                'sms_enabled' => $platformCommunication['twilio']['enabled'] ?? false,
                'whatsapp_enabled' => ($platformCommunication['whatsapp']['enabled'] ?? false) || ($platformCommunication['twilio']['enabled'] ?? false),
            ],
            'schools' => $tenants->map(fn (Tenant $tenant): array => [
                'id' => $tenant->id,
                'name' => $tenant->data['name'] ?? $tenant->id,
                'domain' => $tenant->domains->pluck('domain')->first(),
                'email' => $this->schoolEmail($tenant),
                'phone' => $this->schoolPhone($tenant),
                'whatsapp_phone' => $this->schoolWhatsappPhone($tenant),
            ])->values()->all(),
            'recent_announcements' => AdminAnnouncement::query()
                ->latest()
                ->limit(15)
                ->get()
                ->map(fn (AdminAnnouncement $announcement): array => [
                    'id' => $announcement->id,
                    'title' => $announcement->title,
                    'channel' => $announcement->channel,
                    'recipient_scope' => $announcement->recipient_scope,
                    'school_count' => $announcement->school_count,
                    'success_count' => $announcement->success_count,
                    'failed_count' => $announcement->failed_count,
                    'status' => $announcement->status,
                    'created_at' => optional($announcement->created_at)?->format('d M Y h:i A'),
                ])
                ->values()
                ->all(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'message' => ['required', 'string', 'max:2000'],
            'channel' => ['required', Rule::in(['email', 'sms', 'whatsapp'])],
            'recipient_scope' => ['required', Rule::in(['all-schools'])],
        ]);

        $tenants = Tenant::query()->with('domains')->orderBy('id')->get();
        $platformCommunication = PlatformCommunicationSettings::current();
        $this->ensureChannelEnabled($validated['channel'], $platformCommunication);

        $results = [];
        $successCount = 0;
        $failedCount = 0;

        foreach ($tenants as $tenant) {
            $recipient = $this->schoolRecipient($tenant);

            $delivery = $this->sender->send($platformCommunication, [
                'title' => $validated['title'],
                'message' => $validated['message'],
                'channel' => $validated['channel'],
                'sender_name' => $platformCommunication['sender_name'] ?: 'Super Admin',
            ], collect([$recipient]));

            $status = $delivery['success_count'] > 0 ? 'sent' : 'failed';

            $results[] = [
                'school_id' => $tenant->id,
                'school_name' => $recipient['name'],
                'domain' => $tenant->domains->pluck('domain')->first(),
                'status' => $status,
                'details' => $delivery['results'][0]['message'] ?? null,
            ];

            if ($status === 'sent') {
                $successCount++;
            } else {
                $failedCount++;
            }
        }

        AdminAnnouncement::query()->create([
            'title' => $validated['title'],
            'message' => $validated['message'],
            'channel' => $validated['channel'],
            'recipient_scope' => $validated['recipient_scope'],
            'school_count' => $tenants->count(),
            'success_count' => $successCount,
            'failed_count' => $failedCount,
            'status' => $failedCount > 0 ? ($successCount > 0 ? 'partial' : 'failed') : 'sent',
            'delivery_results' => $results,
            'created_by' => $request->user()?->id,
        ]);

        return Redirect::route('admin.announcements.index')
            ->with($failedCount > 0 ? 'error' : 'success', "Broadcast processed for {$tenants->count()} school(s): {$successCount} sent, {$failedCount} failed.");
    }

    /**
     * @return array<string, mixed>
     */
    protected function schoolRecipient(Tenant $tenant): array
    {
        return [
            'recipient_key' => 'school-'.$tenant->id,
            'recipient_type' => 'school',
            'recipient_id' => $tenant->id,
            'name' => $tenant->data['name'] ?? $tenant->id,
            'email' => $this->schoolEmail($tenant),
            'phone' => $this->schoolPhone($tenant),
            'whatsapp_phone' => $this->schoolWhatsappPhone($tenant),
        ];
    }

    protected function schoolEmail(Tenant $tenant): ?string
    {
        return $tenant->data['email']
            ?? null;
    }

    protected function schoolPhone(Tenant $tenant): ?string
    {
        return $tenant->data['phone'] ?? null;
    }

    protected function schoolWhatsappPhone(Tenant $tenant): ?string
    {
        return $tenant->data['phone']
            ?? null;
    }

    /**
     * @param array<string, mixed> $settings
     */
    protected function ensureChannelEnabled(string $channel, array $settings): void
    {
        $enabled = match ($channel) {
            'email' => (bool) ($settings['email']['enabled'] ?? false),
            'sms' => (bool) ($settings['twilio']['enabled'] ?? false),
            'whatsapp' => (bool) (($settings['whatsapp']['enabled'] ?? false) || ($settings['twilio']['enabled'] ?? false)),
            default => false,
        };

        if (! $enabled) {
            throw ValidationException::withMessages([
                'channel' => 'Enable the selected channel in admin communication settings first.',
            ]);
        }
    }
}
