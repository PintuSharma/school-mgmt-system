<?php

namespace App\Models\Tenant;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OfficialLetter extends BaseModel
{
    use HasFactory;

    protected $fillable = [
        'template_id',
        'title',
        'language_mode',
        'status',
        'reference_no',
        'issued_on',
        'subject',
        'subject_en',
        'subject_hi',
        'recipient',
        'recipient_en',
        'recipient_hi',
        'header_en',
        'header_hi',
        'header_hi_kruti',
        'content_en',
        'content_hi',
        'content_hi_kruti',
        'footer_en',
        'footer_hi',
        'footer_hi_kruti',
        'meta',
        'created_by',
        'updated_by',
        'published_at',
    ];

    protected $casts = [
        'issued_on' => 'date',
        'meta' => 'array',
        'published_at' => 'datetime',
    ];

    public function template(): BelongsTo
    {
        return $this->belongsTo(OfficialLetterTemplate::class, 'template_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
