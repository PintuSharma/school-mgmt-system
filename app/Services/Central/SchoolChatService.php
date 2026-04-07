<?php

namespace App\Services\Central;

use App\Events\SchoolChatMessageSent;
use App\Models\Central\SchoolChat;
use App\Models\Central\SchoolChatMessage;
use App\Models\Central\Tenant;
use App\Models\Tenant\User as TenantUser;
use App\Models\User;

class SchoolChatService
{
    public function chatForTenant(Tenant $tenant): SchoolChat
    {
        return SchoolChat::query()->firstOrCreate([
            'tenant_id' => $tenant->id,
        ]);
    }

    public function sendSuperadminMessage(Tenant $tenant, User $sender, string $body): SchoolChatMessage
    {
        $chat = $this->chatForTenant($tenant);

        $message = $chat->messages()->create([
            'tenant_id' => $tenant->id,
            'sender_type' => 'superadmin',
            'superadmin_user_id' => $sender->id,
            'sender_name' => $sender->name,
            'body' => trim($body),
        ]);

        $chat->update([
            'last_message_at' => $message->created_at,
        ]);

        broadcast(new SchoolChatMessageSent($tenant->id, $this->payload($message)))->toOthers();

        return $message;
    }

    public function sendTenantMessage(Tenant $tenant, TenantUser $sender, string $body): SchoolChatMessage
    {
        $chat = $this->chatForTenant($tenant);

        $message = $chat->messages()->create([
            'tenant_id' => $tenant->id,
            'sender_type' => 'tenant',
            'tenant_user_id' => $sender->id,
            'sender_name' => $sender->name,
            'body' => trim($body),
        ]);

        $chat->update([
            'last_message_at' => $message->created_at,
        ]);

        broadcast(new SchoolChatMessageSent($tenant->id, $this->payload($message)))->toOthers();

        return $message;
    }

    /**
     * @return array<string, mixed>
     */
    public function payload(SchoolChatMessage $message): array
    {
        return [
            'id' => $message->id,
            'sender_type' => $message->sender_type,
            'sender_name' => $message->sender_name,
            'body' => $message->body,
            'read_at' => $message->read_at?->toDateTimeString(),
            'created_at' => $message->created_at?->toDateTimeString(),
        ];
    }
}
