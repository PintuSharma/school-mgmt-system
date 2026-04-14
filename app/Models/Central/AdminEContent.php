<?php

namespace App\Models\Central;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AdminEContent extends Model
{
    protected $connection = 'central';

    protected $fillable = [
        'tenant_id',
        'source_type',
        'status',
        'class_name',
        'class_name_hi',
        'section_name',
        'section_name_hi',
        'uploaded_by',
        'submitted_by_name',
        'submitted_by_email',
        'reviewed_by',
        'reviewed_at',
        'approved_at',
        'rejection_reason',
        'language_mode',
        'title',
        'title_en',
        'title_hi',
        'board_name',
        'board_name_en',
        'board_name_hi',
        'subject_name',
        'subject_name_en',
        'subject_name_hi',
        'subject_slug',
        'lesson_name',
        'lesson_name_en',
        'lesson_name_hi',
        'lesson_slug',
        'topic_covered',
        'topic_covered_en',
        'topic_covered_hi',
        'topic_slug',
        'content_type',
        'description',
        'description_en',
        'description_hi',
        'external_url',
        'file_path',
        'file_name',
        'file_size',
        'duration_seconds',
        'display_order',
        'like_count',
        'dislike_count',
        'view_count',
        'share_count',
        'comment_count',
        'comments',
        'is_published',
        'published_at',
    ];

    protected $casts = [
        'comments' => 'array',
        'is_published' => 'boolean',
        'duration_seconds' => 'integer',
        'display_order' => 'integer',
        'reviewed_at' => 'datetime',
        'approved_at' => 'datetime',
        'published_at' => 'datetime',
    ];

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class, 'tenant_id');
    }

    public function interactions(): HasMany
    {
        return $this->hasMany(AdminEContentInteraction::class, 'admin_e_content_id')
            ->where('is_active', true)
            ->orderBy('trigger_at_seconds')
            ->orderBy('sort_order')
            ->orderBy('id');
    }

    public function scopeApprovedVisible(Builder $query): Builder
    {
        return $query->where('status', 'approved')
            ->where('is_published', true);
    }

    public function sourceLabel(?string $currentTenantId = null): string
    {
        if ($this->source_type === 'super_admin') {
            return 'Super Admin';
        }

        if ($currentTenantId !== null && $this->tenant_id === $currentTenantId) {
            return 'Your School';
        }

        $tenantName = data_get($this->tenant?->data, 'name');

        return is_string($tenantName) && trim($tenantName) !== ''
            ? trim($tenantName)
            : ($this->tenant_id ?: 'School');
    }

    public function submitterLabel(): ?string
    {
        $name = trim((string) ($this->submitted_by_name ?? ''));

        if ($name !== '') {
            return $name;
        }

        return $this->uploader?->name;
    }

    public function localizedTitle(string $language = 'en'): string
    {
        $english = trim((string) ($this->title_en ?: $this->title));
        $hindi = trim((string) $this->title_hi);

        return $language === 'hi'
            ? ($hindi !== '' ? $hindi : $english)
            : ($english !== '' ? $english : $hindi);
    }

    public function localizedDescription(string $language = 'en'): ?string
    {
        $english = trim((string) ($this->description_en ?: $this->description));
        $hindi = trim((string) $this->description_hi);
        $value = $language === 'hi'
            ? ($hindi !== '' ? $hindi : $english)
            : ($english !== '' ? $english : $hindi);

        return $value !== '' ? $value : null;
    }
}
