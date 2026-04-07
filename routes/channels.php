<?php

use App\Models\Tenant\User as TenantUser;
use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('school-chat.{tenantId}', function ($user, string $tenantId) {
    if ($user instanceof User) {
        return $user->hasRole('super-admin');
    }

    if ($user instanceof TenantUser) {
        return tenant()?->id === $tenantId;
    }

    return false;
});
