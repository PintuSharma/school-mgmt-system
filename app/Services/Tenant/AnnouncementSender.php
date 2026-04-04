<?php

namespace App\Services\Tenant;

use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use RuntimeException;
use Throwable;

class AnnouncementSender
{
    /**
     * @param array<string, mixed> $communication
     * @param array<string, mixed> $announcement
     * @param \Illuminate\Support\Collection<int, array<string, mixed>> $recipients
     * @return array<string, mixed>
     */
    public function send(array $communication, array $announcement, Collection $recipients): array
    {
        $results = [];
        $successCount = 0;
        $failedCount = 0;

        foreach ($recipients as $recipient) {
            $contact = $this->resolveContact($announcement['channel'], $recipient);

            if ($contact === null) {
                $results[] = $this->resultRow($recipient, 'failed', 'Missing contact for selected channel.');
                $failedCount++;
                continue;
            }

            try {
                $this->dispatch($communication, $announcement, $recipient, $contact);
                $results[] = $this->resultRow($recipient, 'sent', 'Delivered to provider.');
                $successCount++;
            } catch (Throwable $exception) {
                $results[] = $this->resultRow($recipient, 'failed', $exception->getMessage());
                $failedCount++;
            }
        }

        return [
            'recipient_count' => $recipients->count(),
            'success_count' => $successCount,
            'failed_count' => $failedCount,
            'status' => $failedCount > 0
                ? ($successCount > 0 ? 'partial' : 'failed')
                : 'sent',
            'results' => $results,
        ];
    }

    /**
     * @param array<string, mixed> $communication
     * @param array<string, mixed> $announcement
     * @param array<string, mixed> $recipient
     */
    protected function dispatch(array $communication, array $announcement, array $recipient, string $contact): void
    {
        match ($announcement['channel']) {
            'email' => $this->sendEmail($communication, $announcement, $recipient, $contact),
            'sms' => $this->sendSms($communication, $announcement, $contact),
            'whatsapp' => $this->sendWhatsapp($communication, $announcement, $contact),
            default => throw new RuntimeException('Unsupported announcement channel.'),
        };
    }

    /**
     * @param array<string, mixed> $communication
     * @param array<string, mixed> $announcement
     * @param array<string, mixed> $recipient
     */
    protected function sendEmail(array $communication, array $announcement, array $recipient, string $contact): void
    {
        $emailSettings = $communication['email'] ?? [];

        if (! ($emailSettings['enabled'] ?? false)) {
            throw new RuntimeException('Email channel is disabled in communication settings.');
        }

        if (blank($emailSettings['smtp_host'] ?? null) || blank($emailSettings['smtp_username'] ?? null)) {
            throw new RuntimeException('Email SMTP credentials are incomplete.');
        }

        config()->set('mail.mailers.tenant_announcement', [
            'transport' => 'smtp',
            'host' => $emailSettings['smtp_host'],
            'port' => (int) ($emailSettings['smtp_port'] ?? 587),
            'encryption' => ($emailSettings['smtp_encryption'] ?? 'tls') === 'none'
                ? null
                : ($emailSettings['smtp_encryption'] ?? 'tls'),
            'username' => $emailSettings['smtp_username'],
            'password' => $emailSettings['smtp_password'] ?? '',
            'timeout' => null,
        ]);

        Mail::mailer('tenant_announcement')->raw($announcement['message'], function ($message) use ($emailSettings, $announcement, $recipient, $contact): void {
            $message->to($contact, $recipient['name'] ?? null)
                ->subject($announcement['title'])
                ->from(
                    $emailSettings['from_address'] ?? $contact,
                    $emailSettings['from_name'] ?? ($announcement['sender_name'] ?? 'School Office')
                );

            if (filled($emailSettings['reply_to'] ?? null)) {
                $message->replyTo($emailSettings['reply_to']);
            }
        });
    }

    /**
     * @param array<string, mixed> $communication
     * @param array<string, mixed> $announcement
     */
    protected function sendSms(array $communication, array $announcement, string $contact): void
    {
        $twilio = $communication['twilio'] ?? [];

        if (! ($twilio['enabled'] ?? false)) {
            throw new RuntimeException('Twilio SMS channel is disabled in communication settings.');
        }

        if (blank($twilio['account_sid'] ?? null) || blank($twilio['auth_token'] ?? null)) {
            throw new RuntimeException('Twilio credentials are incomplete.');
        }

        $payload = [
            'To' => $this->normalizePhone($contact),
            'Body' => $announcement['message'],
        ];

        if (filled($twilio['messaging_service_sid'] ?? null)) {
            $payload['MessagingServiceSid'] = $twilio['messaging_service_sid'];
        } elseif (filled($twilio['from_number'] ?? null)) {
            $payload['From'] = $twilio['from_number'];
        } else {
            throw new RuntimeException('Twilio sender number is missing.');
        }

        $response = Http::asForm()
            ->withBasicAuth($twilio['account_sid'], $twilio['auth_token'])
            ->post(
                'https://api.twilio.com/2010-04-01/Accounts/'.$twilio['account_sid'].'/Messages.json',
                $payload,
            );

        if ($response->failed()) {
            throw new RuntimeException('Twilio SMS failed: '.$response->json('message', $response->body()));
        }
    }

    /**
     * @param array<string, mixed> $communication
     * @param array<string, mixed> $announcement
     */
    protected function sendWhatsapp(array $communication, array $announcement, string $contact): void
    {
        $twilio = $communication['twilio'] ?? [];

        if (($twilio['enabled'] ?? false) && filled($twilio['whatsapp_from_number'] ?? null)) {
            $response = Http::asForm()
                ->withBasicAuth($twilio['account_sid'] ?? '', $twilio['auth_token'] ?? '')
                ->post(
                    'https://api.twilio.com/2010-04-01/Accounts/'.($twilio['account_sid'] ?? '').'/Messages.json',
                    [
                        'From' => $twilio['whatsapp_from_number'],
                        'To' => 'whatsapp:'.$this->normalizePhone($contact),
                        'Body' => $announcement['message'],
                    ],
                );

            if ($response->failed()) {
                throw new RuntimeException('Twilio WhatsApp failed: '.$response->json('message', $response->body()));
            }

            return;
        }

        $whatsapp = $communication['whatsapp'] ?? [];

        if (! ($whatsapp['enabled'] ?? false)) {
            throw new RuntimeException('WhatsApp channel is disabled in communication settings.');
        }

        if (blank($whatsapp['api_url'] ?? null) || blank($whatsapp['access_token'] ?? null)) {
            throw new RuntimeException('WhatsApp API credentials are incomplete.');
        }

        $response = Http::withToken($whatsapp['access_token'])
            ->post($whatsapp['api_url'], [
                'messaging_product' => 'whatsapp',
                'recipient_type' => 'individual',
                'to' => ltrim($this->normalizePhone($contact), '+'),
                'type' => 'text',
                'text' => [
                    'preview_url' => false,
                    'body' => $announcement['message'],
                ],
            ]);

        if ($response->failed()) {
            throw new RuntimeException('WhatsApp delivery failed: '.$response->json('error.message', $response->body()));
        }
    }

    /**
     * @param array<string, mixed> $recipient
     */
    protected function resolveContact(string $channel, array $recipient): ?string
    {
        $value = match ($channel) {
            'email' => $recipient['email'] ?? null,
            'sms' => $recipient['phone'] ?? null,
            'whatsapp' => $recipient['whatsapp_phone'] ?? ($recipient['phone'] ?? null),
            default => null,
        };

        $value = is_string($value) ? trim($value) : null;

        return $value === '' ? null : $value;
    }

    /**
     * @param array<string, mixed> $recipient
     * @return array<string, mixed>
     */
    protected function resultRow(array $recipient, string $status, string $message): array
    {
        return [
            'recipient_key' => $recipient['recipient_key'] ?? null,
            'name' => $recipient['name'] ?? 'Recipient',
            'status' => $status,
            'message' => $message,
        ];
    }

    protected function normalizePhone(string $value): string
    {
        $trimmed = trim($value);
        $hasPlus = str_starts_with($trimmed, '+');
        $digits = preg_replace('/\D+/', '', $trimmed) ?? '';

        return $hasPlus ? '+'.$digits : $digits;
    }
}
