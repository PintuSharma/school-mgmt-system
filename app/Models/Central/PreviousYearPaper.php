<?php

namespace App\Models\Central;

use App\Models\User;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class PreviousYearPaper extends Model
{
    use HasFactory;

    protected $connection = 'central';

    protected $fillable = [
        'title',
        'slug',
        'board',
        'exam_year',
        'exam_session',
        'language',
        'class_name',
        'subject_name',
        'description',
        'paper_text',
        'pdf_file_path',
        'is_published',
        'sort_order',
        'meta',
        'uploaded_by',
    ];

    protected $casts = [
        'exam_year' => 'integer',
        'is_published' => 'boolean',
        'sort_order' => 'integer',
        'meta' => 'array',
    ];

    protected static function booted(): void
    {
        static::saving(function (self $paper): void {
            if (blank($paper->slug)) {
                $baseSlug = Str::slug($paper->title.'-'.$paper->board.'-'.$paper->exam_year.'-'.$paper->exam_session);
                $slug = $baseSlug;
                $suffix = 1;

                while (static::query()
                    ->where('slug', $slug)
                    ->when($paper->exists, fn ($query) => $query->whereKeyNot($paper->getKey()))
                    ->exists()) {
                    $slug = $baseSlug.'-'.$suffix;
                    $suffix++;
                }

                $paper->slug = $slug;
            }
        });
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
