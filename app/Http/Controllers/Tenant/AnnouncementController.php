<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Announcement;
use App\Models\Tenant\SchoolClass;
use App\Models\Tenant\Staff;
use App\Models\Tenant\Student;
use App\Services\Tenant\AnnouncementRecipientResolver;
use App\Services\Tenant\AnnouncementSender;
use App\Support\SchoolCommunicationSettings;
use App\Support\SchoolClassCatalog;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    public function __construct(
        protected AnnouncementRecipientResolver $recipientResolver,
        protected AnnouncementSender $sender,
    ) {
    }

    public function index(): Response
    {
        $communication = SchoolCommunicationSettings::forTenant(tenant());

        return Inertia::render('Tenant/Announcements/Index', [
            'form_defaults' => [
                'title' => '',
                'message' => '',
                'channel' => $this->defaultChannel($communication),
                'announcement_type' => 'holiday',
                'audience' => 'students',
                'delivery_mode' => 'bulk',
                'target_scope' => 'all',
                'student_id' => '',
                'staff_id' => '',
                'class_id' => '',
                'absence_days' => '2',
            ],
            'students' => Student::query()
                ->with('schoolClass:id,name,section')
                ->where('is_active', true)
                ->orderBy('first_name')
                ->orderBy('last_name')
                ->limit(150)
                ->get()
                ->map(fn (Student $student): array => [
                    'id' => $student->id,
                    'label' => trim($student->first_name.' '.$student->last_name).' ('.($student->admission_number ?: 'No admission no.').')',
                    'class_name' => trim((string) ($student->schoolClass?->name ?? '').' '.((string) ($student->schoolClass?->section ?? ''))),
                ])
                ->values()
                ->all(),
            'staff' => Staff::query()
                ->orderBy('name')
                ->limit(150)
                ->get()
                ->map(fn (Staff $staff): array => [
                    'id' => $staff->id,
                    'label' => $staff->name.' ('.($staff->post ?: 'Staff').')',
                ])
                ->values()
                ->all(),
            'classes' => SchoolClass::query()
                ->orderByRaw(SchoolClassCatalog::numericOrderCase())
                ->orderByRaw(SchoolClassCatalog::displayOrderColumn())
                ->orderByRaw(SchoolClassCatalog::sectionOrderColumn())
                ->get()
                ->map(fn (SchoolClass $class): array => [
                    'id' => $class->id,
                    'name' => (string) $class->name,
                    'section' => (string) ($class->section ?? ''),
                    'label' => trim($class->name.' '.($class->section ? '- '.$class->section : '')),
                ])
                ->values()
                ->all(),
            'communication' => [
                'sender_name' => $communication['sender_name'],
                'allow_single' => $communication['allow_single'],
                'allow_bulk' => $communication['allow_bulk'],
                'preferred_channel' => $communication['preferred_channel'],
                'channels' => [
                    'email' => (bool) ($communication['email']['enabled'] ?? false),
                    'sms' => (bool) ($communication['twilio']['enabled'] ?? false),
                    'whatsapp' => (bool) (($communication['whatsapp']['enabled'] ?? false) || ($communication['twilio']['enabled'] ?? false)),
                ],
            ],
            'recent_announcements' => Announcement::query()
                ->with('creator:id,name')
                ->latest()
                ->limit(15)
                ->get()
                ->map(fn (Announcement $announcement): array => [
                    'id' => $announcement->id,
                    'title' => $announcement->title,
                    'channel' => $announcement->channel,
                    'announcement_type' => $announcement->announcement_type,
                    'audience' => $announcement->audience,
                    'delivery_mode' => $announcement->delivery_mode,
                    'target_scope' => $announcement->target_scope,
                    'recipient_count' => $announcement->recipient_count,
                    'success_count' => $announcement->success_count,
                    'failed_count' => $announcement->failed_count,
                    'status' => $announcement->status,
                    'absence_days' => $announcement->absence_days,
                    'created_at' => optional($announcement->created_at)?->format('d M Y h:i A'),
                    'created_by' => $announcement->creator?->name ?? 'System',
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
            'announcement_type' => ['required', Rule::in(['holiday', 'absence_alert', 'custom'])],
            'audience' => ['required', Rule::in(['students', 'staff'])],
            'delivery_mode' => ['required', Rule::in(['single', 'bulk'])],
            'target_scope' => ['required', Rule::in(['single', 'all', 'absence_threshold'])],
            'student_id' => ['nullable', 'integer', 'exists:students,id'],
            'staff_id' => ['nullable', 'integer', 'exists:staff,id'],
            'class_id' => ['nullable', 'integer', 'exists:classes,id'],
            'absence_days' => ['nullable', 'integer', 'min:1', 'max:30'],
        ]);

        $communication = SchoolCommunicationSettings::forTenant(tenant());

        $this->enforceCommunicationRules($validated, $communication);

        $recipients = $this->recipientResolver->resolve($validated);

        if ($recipients->isEmpty()) {
            return Redirect::route('tenant.announcements.index')
                ->with('error', 'No recipients matched the selected audience and announcement filters.');
        }

        $delivery = $this->sender->send($communication, [
            'title' => $validated['title'],
            'message' => $validated['message'],
            'channel' => $validated['channel'],
            'sender_name' => $communication['sender_name'] ?: 'School Office',
        ], $recipients);

        Announcement::query()->create([
            'title' => $validated['title'],
            'message' => $validated['message'],
            'channel' => $validated['channel'],
            'announcement_type' => $validated['announcement_type'],
            'audience' => $validated['audience'],
            'delivery_mode' => $validated['delivery_mode'],
            'target_scope' => $validated['target_scope'],
            'absence_days' => $validated['target_scope'] === 'absence_threshold' ? (int) ($validated['absence_days'] ?? 0) : null,
            'filters' => [
                'student_id' => $validated['student_id'] ?? null,
                'staff_id' => $validated['staff_id'] ?? null,
                'class_id' => $validated['class_id'] ?? null,
            ],
            'recipient_count' => $delivery['recipient_count'],
            'success_count' => $delivery['success_count'],
            'failed_count' => $delivery['failed_count'],
            'status' => $delivery['status'],
            'delivery_results' => $delivery['results'],
            'created_by' => $request->user('tenant')?->id,
        ]);

        $summary = 'Announcement processed for '.$delivery['recipient_count'].' recipient(s): '
            .$delivery['success_count'].' sent, '.$delivery['failed_count'].' failed.';

        return Redirect::route('tenant.announcements.index')
            ->with($delivery['failed_count'] > 0 ? 'error' : 'success', $summary);
    }

    /**
     * @param array<string, mixed> $validated
     * @param array<string, mixed> $communication
     */
    protected function enforceCommunicationRules(array &$validated, array $communication): void
    {
        if (($validated['delivery_mode'] ?? null) === 'single') {
            $validated['target_scope'] = 'single';
        }

        if (($validated['announcement_type'] ?? null) === 'absence_alert') {
            $validated['audience'] = 'students';
            $validated['delivery_mode'] = 'bulk';
            $validated['target_scope'] = 'absence_threshold';
        }

        if (($validated['target_scope'] ?? null) === 'single') {
            if (($validated['audience'] ?? null) === 'staff' && empty($validated['staff_id'])) {
                throw ValidationException::withMessages([
                    'staff_id' => 'Please select one staff member for single delivery.',
                ]);
            }

            if (($validated['audience'] ?? null) === 'students' && empty($validated['student_id'])) {
                throw ValidationException::withMessages([
                    'student_id' => 'Please select one student for single delivery.',
                ]);
            }
        }

        if (($validated['delivery_mode'] ?? null) === 'single' && ! ($communication['allow_single'] ?? false)) {
            throw ValidationException::withMessages([
                'delivery_mode' => 'Single announcement delivery is disabled in communication settings.',
            ]);
        }

        if (($validated['delivery_mode'] ?? null) === 'bulk' && ! ($communication['allow_bulk'] ?? false)) {
            throw ValidationException::withMessages([
                'delivery_mode' => 'Bulk announcement delivery is disabled in communication settings.',
            ]);
        }
    }

    /**
     * @param array<string, mixed> $communication
     */
    protected function defaultChannel(array $communication): string
    {
        $preferred = $communication['preferred_channel'] ?? 'whatsapp';

        return match ($preferred) {
            'twilio' => 'sms',
            default => $preferred,
        };
    }
}
