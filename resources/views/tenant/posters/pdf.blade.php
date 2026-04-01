<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $poster['title_en'] }}</title>
    <style>
        @font-face {
            font-family: 'Lohit Devanagari';
            font-style: normal;
            font-weight: normal;
            src: url('{{ storage_path('fonts/Lohit-Devanagari.ttf') }}') format('truetype');
        }

        @page {
            margin: 0;
        }

        body {
            color: #fff;
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            margin: 0;
            padding: 0;
        }

        .poster {
            background: {!! ! empty($poster['background_image_url'])
                ? "'linear-gradient(135deg, rgba(15, 23, 42, 0.93), rgba(79, 70, 229, 0.85)), url(\"".public_path(ltrim($poster['background_image_url'], '/'))."\") center/cover no-repeat'"
                : "'linear-gradient(135deg, rgba(15, 23, 42, 0.93), rgba(79, 70, 229, 0.85))'" !!};
            min-height: 420mm;
            padding: 20mm 18mm;
            position: relative;
        }

        .poster:before {
            background: radial-gradient(circle at top, rgba(255,255,255,0.20), transparent 26%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .content {
            position: relative;
            z-index: 2;
        }

        .topbar {
            margin-bottom: 18mm;
            width: 100%;
        }

        .school-mark {
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.16);
            border-radius: 10mm;
            padding: 4mm;
            text-align: center;
            width: 26mm;
        }

        .school-mark img {
            max-height: 18mm;
            max-width: 18mm;
        }

        .school-name {
            color: rgba(255,255,255,0.78);
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 1.7px;
            text-transform: uppercase;
        }

        .title {
            font-size: 31px;
            font-weight: 700;
            line-height: 1.15;
            margin: 6mm 0 0;
        }

        .subtitle {
            color: rgba(255,255,255,0.82);
            font-size: 14px;
            margin-top: 4mm;
            max-width: 150mm;
        }

        .body-copy {
            background: rgba(255,255,255,0.08);
            border: 1px solid rgba(255,255,255,0.12);
            border-radius: 8mm;
            font-size: 13px;
            line-height: 1.7;
            margin-bottom: 8mm;
            padding: 5mm 6mm;
        }

        .main-grid {
            width: 100%;
        }

        .main-grid td {
            vertical-align: top;
        }

        .left-col {
            padding-right: 8mm;
            width: 68%;
        }

        .right-col {
            width: 32%;
        }

        .panel {
            background: rgba(255,255,255,0.10);
            border: 1px solid rgba(255,255,255,0.14);
            border-radius: 8mm;
            margin-bottom: 6mm;
            padding: 5mm;
        }

        .panel-title {
            color: rgba(255,255,255,0.64);
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 1.4px;
            margin-bottom: 4mm;
            text-transform: uppercase;
        }

        .winner-grid {
            width: 100%;
        }

        .winner-card {
            background: rgba(255,255,255,0.10);
            border: 1px solid rgba(255,255,255,0.14);
            border-radius: 7mm;
            margin-right: 4mm;
            overflow: hidden;
            width: 32%;
        }

        .winner-card:last-child {
            margin-right: 0;
        }

        .winner-card img,
        .hero-card img {
            display: block;
            height: 58mm;
            object-fit: cover;
            width: 100%;
        }

        .winner-copy {
            padding: 4mm;
        }

        .position {
            color: #fcd34d;
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 1.4px;
            text-transform: uppercase;
        }

        .winner-name,
        .hero-name {
            font-size: 18px;
            font-weight: 700;
            margin-top: 2mm;
        }

        .winner-parent,
        .hero-meta {
            color: rgba(255,255,255,0.74);
            font-size: 11px;
            margin-top: 2mm;
        }

        .winner-score {
            font-size: 12px;
            font-weight: 700;
            margin-top: 3mm;
        }

        .hero-card {
            background: rgba(255,255,255,0.10);
            border: 1px solid rgba(255,255,255,0.14);
            border-radius: 8mm;
            overflow: hidden;
        }

        .hero-copy {
            padding: 5mm;
        }

        .chips span {
            background: rgba(255,255,255,0.10);
            border-radius: 999px;
            display: inline-block;
            font-size: 11px;
            font-weight: 700;
            margin: 0 2mm 2mm 0;
            padding: 2.2mm 4mm;
        }

        ul {
            margin: 0;
            padding-left: 5mm;
        }

        li {
            margin-bottom: 2.3mm;
        }

        .meta-line {
            font-size: 12px;
            margin-bottom: 2.4mm;
        }
    </style>
</head>
<body>
@php
    $languageMode = $poster['language_mode'];
    $details = $poster['details'] ?? [];
    $localize = function (?string $english, ?string $hindi) use ($languageMode): string {
        $english = trim((string) $english);
        $hindi = trim((string) $hindi);

        if ($languageMode === 'hindi') {
            return $hindi !== '' ? $hindi : $english;
        }

        if ($languageMode === 'english') {
            return $english !== '' ? $english : $hindi;
        }

        return collect([$hindi, $english])->filter()->join(' / ');
    };
@endphp
<div class="poster">
    <div class="content">
        <table class="topbar">
            <tr>
                <td>
                    <div class="school-name">{{ $poster['school']['name'] }}</div>
                    <div class="title">{{ $localize($poster['title_en'], $poster['title_hi']) }}</div>
                    @if(! empty($poster['subtitle_en']) || ! empty($poster['subtitle_hi']))
                        <div class="subtitle">{{ $localize($poster['subtitle_en'], $poster['subtitle_hi']) }}</div>
                    @endif
                </td>
                @if(! empty($poster['school_logo_url']))
                    <td align="right">
                        <div class="school-mark">
                            <img src="{{ public_path(ltrim($poster['school_logo_url'], '/')) }}" alt="{{ $poster['school']['name'] }}">
                        </div>
                    </td>
                @endif
            </tr>
        </table>

        @if(! empty($poster['body_en']) || ! empty($poster['body_hi']))
            <div class="body-copy">{{ $localize($poster['body_en'], $poster['body_hi']) }}</div>
        @endif

        <table class="main-grid">
            <tr>
                <td class="left-col">
                    @if(! empty($details['winners']))
                        <table class="winner-grid">
                            <tr>
                                @foreach($details['winners'] as $winner)
                                    <td class="winner-card">
                                        @if(! empty($winner['image_url']))
                                            <img src="{{ public_path(ltrim($winner['image_url'], '/')) }}" alt="{{ $winner['name_en'] ?? 'Winner' }}">
                                        @endif
                                        <div class="winner-copy">
                                            <div class="position">{{ $winner['position'] ?? 'Rank' }}</div>
                                            <div class="winner-name">{{ $localize($winner['name_en'] ?? null, $winner['name_hi'] ?? null) }}</div>
                                            <div class="winner-parent">{{ $localize($winner['father_name_en'] ?? null, $winner['father_name_hi'] ?? null) }}</div>
                                            <div class="winner-score">{{ ($winner['percentage'] ?? '') !== '' ? $winner['percentage'].'%' : '' }} {{ ! empty($winner['marks']) ? ' | '.$winner['marks'] : '' }}</div>
                                        </div>
                                    </td>
                                @endforeach
                            </tr>
                        </table>
                    @endif

                    @if(! empty($details['hero_student']['name_en']) || ! empty($details['hero_student']['name_hi']))
                        <div class="hero-card" style="margin-top: 6mm;">
                            @if(! empty($details['hero_student']['image_url']))
                                <img src="{{ public_path(ltrim($details['hero_student']['image_url'], '/')) }}" alt="{{ $details['hero_student']['name_en'] ?? 'Student' }}">
                            @endif
                            <div class="hero-copy">
                                <div class="panel-title">{{ $poster['template']['name'] ?? 'Featured Student' }}</div>
                                <div class="hero-name">{{ $localize($details['hero_student']['name_en'] ?? null, $details['hero_student']['name_hi'] ?? null) }}</div>
                                <div class="hero-meta">{{ $localize($details['hero_student']['class_name_en'] ?? null, $details['hero_student']['class_name_hi'] ?? null) }}</div>
                                <div class="chips" style="margin-top: 4mm;">
                                    @if(! empty($details['hero_student']['percentage']))
                                        <span>{{ $details['hero_student']['percentage'] }}%</span>
                                    @endif
                                    @if(! empty($details['hero_student']['marks']))
                                        <span>{{ $details['hero_student']['marks'] }}</span>
                                    @endif
                                </div>
                                @if(! empty($details['hero_student']['highlight_en']) || ! empty($details['hero_student']['highlight_hi']))
                                    <div style="margin-top: 4mm; font-size: 13px;">
                                        {{ $localize($details['hero_student']['highlight_en'] ?? null, $details['hero_student']['highlight_hi'] ?? null) }}
                                    </div>
                                @endif
                            </div>
                        </div>
                    @endif
                </td>
                <td class="right-col">
                    <div class="panel">
                        <div class="panel-title">Poster Info</div>
                        <div class="meta-line">Category: {{ ucfirst($poster['category']) }}</div>
                        <div class="meta-line">Template: {{ $poster['template']['name'] ?? 'Template' }}</div>
                        <div class="meta-line">Language: {{ ucfirst($poster['language_mode']) }}</div>
                        <div class="meta-line">Status: {{ ucfirst($poster['status']) }}</div>
                    </div>

                    @if(! empty($details['schedule_date']) || ! empty($details['schedule_time']) || ! empty($details['venue_en']) || ! empty($details['venue_hi']))
                        <div class="panel">
                            <div class="panel-title">Schedule</div>
                            @if(! empty($details['schedule_date']))
                                <div class="meta-line">Date: {{ $details['schedule_date'] }}</div>
                            @endif
                            @if(! empty($details['schedule_time']))
                                <div class="meta-line">Time: {{ $details['schedule_time'] }}</div>
                            @endif
                            @if(! empty($details['venue_en']) || ! empty($details['venue_hi']))
                                <div class="meta-line">{{ $localize($details['venue_en'] ?? null, $details['venue_hi'] ?? null) }}</div>
                            @endif
                            @if(! empty($details['audience_en']) || ! empty($details['audience_hi']))
                                <div class="meta-line">{{ $localize($details['audience_en'] ?? null, $details['audience_hi'] ?? null) }}</div>
                            @endif
                        </div>
                    @endif

                    @foreach([
                        'result_stats' => $details['result_stats_hi'] ?? $details['result_stats_en'] ?? [],
                        'achievement_highlights' => $details['achievement_highlights_hi'] ?? $details['achievement_highlights_en'] ?? [],
                        'honour_roll' => $details['honour_roll_hi'] ?? $details['honour_roll_en'] ?? [],
                        'bullet_points' => $details['bullet_points_hi'] ?? $details['bullet_points_en'] ?? [],
                    ] as $title => $items)
                        @if(! empty($items))
                            <div class="panel">
                                <div class="panel-title">{{ ucwords(str_replace('_', ' ', $title)) }}</div>
                                <ul>
                                    @foreach($items as $item)
                                        <li>{{ $item }}</li>
                                    @endforeach
                                </ul>
                            </div>
                        @endif
                    @endforeach
                </td>
            </tr>
        </table>
    </div>
</div>
</body>
</html>
