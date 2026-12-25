<!DOCTYPE html>
<html lang="en">
@php
    $languageMode = $poster['language_mode'];
    $details = $poster['details'] ?? [];
    $settings = $poster['settings'] ?? [];
    $themeStyle = $settings['theme_style'] ?? 'aurora';
    $frameStyle = $settings['frame_style'] ?? 'glass';
    $theme = match ($themeStyle) {
        'spotlight' => [
            'accent' => '#7dd3fc',
            'accentBg' => '#0c4a6e',
            'panelBg' => '#0f3554',
            'panelBorder' => '#38bdf8',
            'bgSolid' => '#082f49',
            'bgGradient' => 'linear-gradient(145deg, #082f49, #1d4ed8)',
        ],
        'celebration' => [
            'accent' => '#fda4af',
            'accentBg' => '#881337',
            'panelBg' => '#5c0b29',
            'panelBorder' => '#fb7185',
            'bgSolid' => '#4c0519',
            'bgGradient' => 'linear-gradient(145deg, #4c0519, #be185d)',
        ],
        'scholastic' => [
            'accent' => '#86efac',
            'accentBg' => '#065f46',
            'panelBg' => '#0a4a38',
            'panelBorder' => '#34d399',
            'bgSolid' => '#064e3b',
            'bgGradient' => 'linear-gradient(145deg, #064e3b, #059669)',
        ],
        default => [
            'accent' => '#fcd34d',
            'accentBg' => '#4c1d95',
            'panelBg' => '#1e1b4b',
            'panelBorder' => '#a78bfa',
            'bgSolid' => '#0f172a',
            'bgGradient' => 'linear-gradient(145deg, #0f172a, #6d28d9)',
        ],
    };
    $frame = match ($frameStyle) {
        'gold' => [
            'border' => '1.2mm solid #fcd34d',
        ],
        'neon' => [
            'border' => '1.2mm solid #67e8f9',
        ],
        'none' => [
            'border' => 'none',
        ],
        default => [
            'border' => '0.8mm solid #64748b',
        ],
    };
    $pdfImagePath = function (?string $imageUrl): ?string {
        $imageUrl = trim((string) $imageUrl);

        if ($imageUrl === '') {
            return null;
        }

        $path = parse_url($imageUrl, PHP_URL_PATH);
        $candidate = is_string($path) && $path !== '' ? $path : $imageUrl;

        if (str_contains($candidate, '/storage/')) {
            $relative = ltrim(\Illuminate\Support\Str::after($candidate, '/storage/'), '/');
            $storedPath = storage_path('app/public/'.$relative);

            if (is_file($storedPath)) {
                return $storedPath;
            }
        }

        if (str_contains($candidate, '/tenancy/assets/')) {
            $relative = ltrim(\Illuminate\Support\Str::after($candidate, '/tenancy/assets/'), '/');
            $storedPath = storage_path('app/public/'.$relative);

            if (is_file($storedPath)) {
                return $storedPath;
            }
        }

        $publicPath = public_path(ltrim($candidate, '/'));

        return is_file($publicPath) ? $publicPath : null;
    };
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
    $pdfBackgroundPath = $pdfImagePath($poster['background_image_url'] ?? null);
@endphp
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
            background-color: {{ match ($poster['template_key'] ?? null) {
                'result-school-showcase' => '#fdeaf4',
                'result-compact-banner' => '#fce7f3',
                'event-school-notice-banner' => '#fffbeb',
                default => $theme['bgSolid'],
            } }};
            color: #ffffff;
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            margin: 0;
            padding: 0;
        }

        .poster {
            background-color: {{ $theme['bgSolid'] }};
            background: {{ $theme['bgGradient'] }};
            padding: 12mm;
        }

        .poster-frame {
            border: {{ $frame['border'] }};
            border-radius: 8mm;
            padding: 10mm;
        }

        .content {
            width: 100%;
        }

        .topbar {
            margin-bottom: 10mm;
            width: 100%;
        }

        .school-mark {
            background: #ffffff;
            border: 0.6mm solid {{ $theme['panelBorder'] }};
            border-radius: 6mm;
            padding: 3mm;
            text-align: center;
            width: 24mm;
        }

        .school-mark img {
            max-height: 18mm;
            max-width: 18mm;
        }

        .school-name {
            color: #e2e8f0;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 1.5px;
            text-transform: uppercase;
        }

        .title {
            color: #ffffff;
            font-size: 30px;
            font-weight: 700;
            line-height: 1.15;
            margin: 4mm 0 0;
        }

        .subtitle {
            color: #e2e8f0;
            font-size: 14px;
            margin-top: 3mm;
            max-width: 150mm;
        }

        .body-copy {
            background: {{ $theme['panelBg'] }};
            border: 0.4mm solid {{ $theme['panelBorder'] }};
            border-radius: 6mm;
            color: #f8fafc;
            font-size: 13px;
            line-height: 1.65;
            margin-bottom: 6mm;
            padding: 4mm 5mm;
        }

        .main-grid {
            width: 100%;
        }

        .main-grid td {
            vertical-align: top;
        }

        .left-col {
            padding-right: 6mm;
            width: 68%;
        }

        .right-col {
            width: 32%;
        }

        .panel {
            background: {{ $theme['panelBg'] }};
            border: 0.4mm solid {{ $theme['panelBorder'] }};
            border-radius: 6mm;
            margin-bottom: 5mm;
            padding: 4.5mm;
        }

        .panel-title {
            color: {{ $theme['accent'] }};
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 1.3px;
            margin-bottom: 3mm;
            text-transform: uppercase;
        }

        .winner-grid {
            width: 100%;
        }

        .winner-card {
            background: {{ $theme['panelBg'] }};
            border: 0.4mm solid {{ $theme['panelBorder'] }};
            border-radius: 5mm;
            margin-right: 3mm;
            width: 32%;
        }

        .winner-card:last-child {
            margin-right: 0;
        }

        .winner-card img,
        .hero-card img {
            display: block;
            height: 54mm;
            width: 100%;
        }

        .winner-copy {
            padding: 3.5mm;
        }

        .position {
            color: {{ $theme['accent'] }};
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 1.3px;
            text-transform: uppercase;
        }

        .winner-name,
        .hero-name {
            color: #ffffff;
            font-size: 17px;
            font-weight: 700;
            margin-top: 2mm;
        }

        .winner-parent,
        .hero-meta {
            color: #cbd5e1;
            font-size: 11px;
            margin-top: 1.5mm;
        }

        .winner-score {
            color: {{ $theme['accent'] }};
            font-size: 12px;
            font-weight: 700;
            margin-top: 2.5mm;
        }

        .hero-card {
            background: {{ $theme['panelBg'] }};
            border: 0.4mm solid {{ $theme['panelBorder'] }};
            border-radius: 6mm;
        }

        .hero-copy {
            padding: 4.5mm;
        }

        .chips span {
            background: {{ $theme['accentBg'] }};
            border: 0.3mm solid {{ $theme['accent'] }};
            border-radius: 4mm;
            color: #ffffff;
            display: inline-block;
            font-size: 11px;
            font-weight: 700;
            margin: 0 2mm 2mm 0;
            padding: 1.8mm 3.5mm;
        }

        ul {
            margin: 0;
            padding-left: 5mm;
        }

        li {
            margin-bottom: 2mm;
        }

        .meta-line {
            font-size: 12px;
            margin-bottom: 2mm;
        }

        .showcase-page {
            background: #fdeaf4;
            color: #24151c;
            padding: 5mm;
        }

        .showcase-shell {
            background: #fff;
            border: 2mm solid #c026d3;
        }

        .showcase-inner {
            border: 1mm solid #d946ef;
            padding: 2mm;
        }

        .showcase-hero {
            height: 64mm;
            position: relative;
        }

        .showcase-hero-image {
            height: 64mm;
            object-fit: cover;
            width: 100%;
        }

        .showcase-hero-copy {
            left: 4mm;
            position: absolute;
            right: 4mm;
            top: 4mm;
        }

        .showcase-title {
            color: #2b1f24;
            font-size: 22px;
            font-weight: 700;
            line-height: 1.15;
        }

        .showcase-subtitle {
            color: #43383d;
            font-size: 10px;
            margin-top: 2mm;
        }

        .showcase-logo {
            background: rgba(255,255,255,0.94);
            border: 1mm solid #fde68a;
            border-radius: 100%;
            height: 24mm;
            padding: 1mm;
            width: 24mm;
        }

        .showcase-section {
            padding: 3mm;
        }

        .showcase-pill {
            background: linear-gradient(90deg, #16a34a, #22c55e);
            border-radius: 999px;
            color: #fff;
            font-size: 11px;
            font-weight: 700;
            margin-bottom: 2mm;
            padding: 2mm 3mm;
            text-align: center;
        }

        .topper-card {
            background: #fef3c7;
            border: 0.4mm solid rgba(124, 58, 237, 0.25);
            border-radius: 4mm;
            overflow: hidden;
        }

        .topper-card img {
            display: block;
            height: 28mm;
            object-fit: cover;
            width: 100%;
        }

        .topper-copy {
            background: linear-gradient(180deg, #312e81, #1f2937);
            color: #fff;
            padding: 2mm;
            text-align: center;
        }

        .topper-score {
            color: #fde047;
            font-size: 12px;
            font-weight: 700;
        }

        .admission-box {
            background: linear-gradient(180deg, #db2777, #6d28d9);
            border: 0.8mm dashed #f9a8d4;
            border-radius: 7mm;
            color: #fff;
            padding: 4mm;
            text-align: center;
        }

        .showcase-panel {
            background: #fff;
            border: 0.4mm solid #f5d0fe;
            border-radius: 5mm;
            padding: 3mm;
        }

        .showcase-panel-title {
            color: #6b21a8;
            font-size: 11px;
            font-weight: 700;
            margin-bottom: 2mm;
            text-align: center;
        }

        .gallery-card {
            background: #fff;
            border: 0.3mm solid #f5d0fe;
            border-radius: 4mm;
            overflow: hidden;
        }

        .gallery-card img {
            display: block;
            height: 18mm;
            object-fit: cover;
            width: 100%;
        }

        .gallery-caption {
            color: #4a1d95;
            font-size: 8px;
            font-weight: 700;
            padding: 1.5mm;
            text-align: center;
        }

        .merit-card {
            background: #fff;
            border: 0.3mm solid #fdba74;
            border-radius: 3mm;
            display: inline-block;
            margin: 1mm;
            overflow: hidden;
            vertical-align: top;
            width: 24mm;
        }

        .merit-card img {
            display: block;
            height: 18mm;
            object-fit: cover;
            width: 100%;
        }

        .merit-copy {
            background: linear-gradient(180deg, #fed7aa, #fdba74);
            padding: 1.2mm;
            text-align: center;
        }

        .quote-box {
            background: linear-gradient(135deg, #fff7ed, #ffe4e6);
            border-radius: 5mm;
            color: #7f1d1d;
            font-size: 18px;
            font-weight: 700;
            margin-top: 3mm;
            padding: 4mm;
            text-align: center;
        }

        .footer-box {
            background: linear-gradient(90deg, #a21caf, #9333ea);
            color: #fff;
            font-size: 16px;
            font-weight: 700;
            margin-top: 3mm;
            padding: 3mm;
            text-align: center;
        }
    </style>
</head>
<body>
@if(($poster['template_key'] ?? null) === 'result-compact-banner')
@php
    $showcase = $details['showcase'] ?? [];
    $campusPath = $pdfImagePath($showcase['campus_image_url'] ?? $poster['background_image_url'] ?? null);
    $schoolLogoPath = $pdfImagePath($poster['school_logo_url'] ?? null);
    $leftToppers = $showcase['left_toppers'] ?? [];
    $rightToppers = $showcase['right_toppers'] ?? [];
    $statBoxes = $showcase['stat_boxes'] ?? [];
    $pillColors = ['#1e3a8a', '#991b1b', '#14532d', '#6b21a8'];
@endphp
<div style="background: linear-gradient(135deg, #fce7f3, #e0f2fe); border: 1mm solid #0f172a; color: #0f172a; padding: 4mm;">
    <table style="width: 100%; border-collapse: collapse; background: #1e293b; border-bottom: 0.6mm solid #0f172a;">
        <tr>
            @if($schoolLogoPath)
                <td style="width: 26mm; padding: 3mm; vertical-align: middle;">
                    <img src="{{ $schoolLogoPath }}" alt="{{ $poster['school']['name'] }}" style="width: 22mm; height: 22mm; border-radius: 50%; border: 0.8mm solid #fcd34d; background: #fff;">
                </td>
            @endif
            <td style="padding: 4mm; text-align: center; vertical-align: middle;">
                <div style="color: #fde047; font-size: 26px; font-weight: 700;">{{ $localize($poster['title_en'], $poster['title_hi']) ?: $poster['school']['name'] }}</div>
                @if(! empty($poster['subtitle_en']) || ! empty($poster['subtitle_hi']))
                    <div style="color: #ffffff; font-size: 13px; margin-top: 2mm;">{{ $localize($poster['subtitle_en'], $poster['subtitle_hi']) }}</div>
                @endif
            </td>
        </tr>
    </table>
    @if($campusPath)
        <div style="margin-top: 2mm;">
            <img src="{{ $campusPath }}" alt="Campus" style="width: 100%; height: 42mm; object-fit: cover;">
        </div>
    @endif

    <table style="width: 100%; margin-top: 4mm;">
        <tr>
            <td style="width: 68%; vertical-align: top; padding-right: 4mm;">
                <div style="background: #14532d; color: #ffffff; font-size: 15px; font-weight: 700; padding: 2.5mm 4mm; border-radius: 3mm; display: inline-block;">
                    {{ $showcase['class_12_title'] ?? 'कक्षा:- 12 परीक्षा परिणाम' }}
                </div>
                @if(! empty($poster['body_en']) || ! empty($poster['body_hi']))
                    <span style="background: #15803d; color: #ffffff; font-size: 14px; font-weight: 700; padding: 2.5mm 4mm; border-radius: 3mm; margin-left: 3mm;">
                        {{ $localize($poster['body_en'], $poster['body_hi']) }}
                    </span>
                @endif

                <table style="width: 100%; margin-top: 3mm;">
                    <tr>
                        @foreach($leftToppers as $topper)
                            <td style="width: 25%; padding-right: 2mm; vertical-align: top; text-align: center;">
                                <div style="border: 0.5mm solid #0f172a; background: #fef3c7; border-radius: 3mm;">
                                    @if($tImg = $pdfImagePath($topper['image_url'] ?? null))
                                        <img src="{{ $tImg }}" alt="{{ $topper['name'] ?? '' }}" style="width: 100%; height: 38mm; display: block;">
                                    @endif
                                    <div style="background: #1e293b; color: #fde047; font-size: 13px; font-weight: 700; padding: 1.5mm;">{{ $topper['score'] ?? '' }}</div>
                                </div>
                                <div style="color: #1e1b4b; font-size: 11px; font-weight: 700; margin-top: 1.5mm;">{{ $topper['name'] ?? '' }}</div>
                                @if(! empty($topper['parent']))
                                    <div style="color: #334155; font-size: 9px;">{{ $topper['parent'] }}</div>
                                @endif
                            </td>
                        @endforeach
                    </tr>
                </table>

                <div style="background: #14532d; color: #ffffff; font-size: 15px; font-weight: 700; padding: 2.5mm 4mm; border-radius: 3mm; margin-top: 4mm; display: inline-block;">
                    {{ $showcase['class_10_title'] ?? 'कक्षा:- 10 परीक्षा परिणाम' }}
                </div>

                <table style="width: 100%; margin-top: 3mm;">
                    <tr>
                        @foreach($rightToppers as $topper)
                            <td style="width: 33.33%; padding-right: 2mm; vertical-align: top; text-align: center;">
                                <div style="border: 0.5mm solid #0f172a; background: #fef3c7; border-radius: 3mm;">
                                    @if($tImg = $pdfImagePath($topper['image_url'] ?? null))
                                        <img src="{{ $tImg }}" alt="{{ $topper['name'] ?? '' }}" style="width: 100%; height: 38mm; display: block;">
                                    @endif
                                    <div style="background: #1e293b; color: #fde047; font-size: 13px; font-weight: 700; padding: 1.5mm;">{{ $topper['score'] ?? '' }}</div>
                                </div>
                                <div style="color: #1e1b4b; font-size: 11px; font-weight: 700; margin-top: 1.5mm;">{{ $topper['name'] ?? '' }}</div>
                                @if(! empty($topper['parent']))
                                    <div style="color: #334155; font-size: 9px;">{{ $topper['parent'] }}</div>
                                @endif
                            </td>
                        @endforeach
                    </tr>
                </table>
            </td>

            <td style="width: 32%; vertical-align: top;">
                <div style="background: linear-gradient(180deg, #db2777, #6d28d9); border: 0.8mm dashed #ffffff; border-radius: 6mm; color: #ffffff; padding: 5mm; text-align: center;">
                    <div style="font-size: 24px; font-weight: 700;">{{ $showcase['admission_title'] ?? 'प्रवेश प्रारंभ' }}</div>
                    <div style="color: #fde047; font-size: 12px; font-weight: 700; margin-top: 2mm;">{{ $showcase['admission_session'] ?? '1 अप्रैल 2026 से कक्षा 1 से 12 सत्र 2026-27' }}</div>
                </div>

                @if(! empty($statBoxes))
                    <table style="width: 100%; margin-top: 4mm;">
                        <tr>
                            @foreach($statBoxes as $box)
                                <td style="width: 50%; padding: 0 1mm; vertical-align: top;">
                                    <div style="background: #db2777; color: #ffffff; font-size: 11px; font-weight: 700; padding: 2mm; border-radius: 3mm; text-align: center; margin-bottom: 2mm;">{{ $box['title'] ?? '' }}</div>
                                    @foreach($box['lines'] ?? [] as $lineIdx => $line)
                                        <div style="background: {{ $pillColors[$lineIdx % count($pillColors)] }}; color: #ffffff; font-size: 11px; font-weight: 700; padding: 2mm; border-radius: 2mm; text-align: center; margin-bottom: 1.5mm;">{{ $line }}</div>
                                    @endforeach
                                </td>
                            @endforeach
                        </tr>
                    </table>
                @endif
            </td>
        </tr>
    </table>

    <div style="background: linear-gradient(90deg, #a21caf, #7e22ce); color: #ffffff; font-size: 16px; font-weight: 700; padding: 3.5mm; text-align: center; margin-top: 4mm;">
        {{ $showcase['footer_text'] ?? ('निवेदक:- प्राचार्य, SDMC/SMC सदस्य एवं विद्यालय परिवार '.$poster['school']['name']) }}
    </div>
</div>
@elseif(($poster['template_key'] ?? null) === 'event-school-notice-banner')
@php
    $schoolLogoPath = $pdfImagePath($poster['school_logo_url'] ?? null);
    $noteItems = ($languageMode === 'hindi' ? ($details['bullet_points_hi'] ?? []) : ($details['bullet_points_en'] ?? [])) ?: ($details['bullet_points_hi'] ?? $details['bullet_points_en'] ?? []);
    $noteText = collect($noteItems)->filter()->join(' • ');
    $audience = $localize($details['audience_en'] ?? null, $details['audience_hi'] ?? null);
    $venue = $localize($details['venue_en'] ?? null, $details['venue_hi'] ?? null);
@endphp
<div style="background: linear-gradient(180deg, #e0f2fe, #fffbeb, #fef9c3); border: 1.2mm solid #0f2c7b; color: #0f172a; padding: 8mm;">
    <div style="text-align: center;">
        <div style="background: #0f2c7b; color: #ffffff; font-size: 24px; font-weight: 700; padding: 3.5mm 8mm; border-radius: 8mm; display: inline-block;">
            {{ $localize($poster['title_en'], $poster['title_hi']) ?: $poster['school']['name'] }}
        </div>
        @if(! empty($poster['subtitle_en']) || ! empty($poster['subtitle_hi']))
            <div style="margin-top: 4mm;">
                <span style="background: #b91c1c; color: #ffffff; font-size: 20px; font-weight: 700; padding: 2.5mm 8mm; border-radius: 3mm; display: inline-block;">
                    {{ $localize($poster['subtitle_en'], $poster['subtitle_hi']) }}
                </span>
            </div>
        @endif
        @if($audience !== '')
            <div style="margin-top: 3mm;">
                <span style="background: #fde047; color: #0f2c7b; font-size: 18px; font-weight: 700; padding: 2mm 8mm; border-radius: 6mm; display: inline-block;">
                    {{ $audience }}
                </span>
            </div>
        @endif
    </div>

    <div style="background: #ffffff; border: 0.8mm solid #ec4899; border-radius: 6mm; margin-top: 6mm; padding: 7mm; text-align: center;">
        @if(! empty($details['schedule_date']))
            <div style="color: #dc2626; font-size: 19px; font-weight: 700; margin-bottom: 3mm;">दिनांक: {{ $details['schedule_date'] }}</div>
        @endif
        @if(! empty($poster['body_en']) || ! empty($poster['body_hi']))
            <div style="color: #0f172a; font-size: 17px; font-weight: 700; line-height: 1.55;">{!! nl2br(e($localize($poster['body_en'], $poster['body_hi']))) !!}</div>
        @endif
        @if(! empty($details['schedule_time']))
            <div style="margin-top: 4mm;">
                <span style="background: #b91c1c; color: #ffffff; font-size: 18px; font-weight: 700; padding: 2mm 6mm; border-radius: 3mm; display: inline-block;">
                    {{ $details['schedule_time'] }}
                </span>
            </div>
        @endif
    </div>

    <table style="width: 100%; margin-top: 6mm;">
        <tr>
            <td style="width: 62%; vertical-align: middle; padding-right: 4mm;">
                <div style="background: #fef08a; border: 0.6mm solid #f59e0b; border-radius: 4mm; padding: 3.5mm;">
                    <span style="background: #dc2626; color: #ffffff; font-size: 15px; font-weight: 700; padding: 1.5mm 3.5mm; border-radius: 2mm;">नोट:-</span>
                    <span style="color: #0f172a; font-size: 14px; font-weight: 700; margin-left: 2mm;">{{ $noteText ?: 'कृपया निर्धारित समय पर उपस्थिति सुनिश्चित करें।' }}</span>
                </div>
            </td>
            <td style="width: 38%; text-align: center; vertical-align: middle;">
                <div style="color: #b91c1c; font-size: 15px; font-weight: 700;">— आज्ञा से —</div>
                <div style="background: #0f2c7b; color: #ffffff; font-size: 17px; font-weight: 700; padding: 2.5mm 6mm; border-radius: 6mm; margin-top: 1.5mm; display: inline-block;">
                    {{ $venue !== '' ? $venue : 'प्राचार्य महोदय' }}
                </div>
            </td>
        </tr>
    </table>

    <div style="background: linear-gradient(90deg, #ec4899, #f59e0b, #ec4899); height: 4mm; margin-top: 6mm;"></div>
</div>
@elseif(($poster['template_key'] ?? null) === 'result-school-showcase')
@php
    $showcase = $details['showcase'] ?? [];
    $campusPath = $pdfImagePath($showcase['campus_image_url'] ?? $poster['background_image_url'] ?? null);
@endphp
<div class="showcase-page">
    <div class="showcase-shell">
        <div class="showcase-inner">
            <div class="showcase-hero">
                @if($campusPath)
                    <img class="showcase-hero-image" src="{{ $campusPath }}" alt="{{ $poster['school']['name'] }}">
                @endif
                <table class="showcase-hero-copy" style="width: 100%;">
                    <tr>
                        @if($schoolLogoPath = $pdfImagePath($poster['school_logo_url'] ?? null))
                            <td style="width: 28mm; vertical-align: top;">
                                <img class="showcase-logo" src="{{ $schoolLogoPath }}" alt="{{ $poster['school']['name'] }}">
                            </td>
                        @endif
                        <td style="vertical-align: top;">
                            <div class="showcase-title">{{ $localize($poster['title_en'], $poster['title_hi']) }}</div>
                            @if(! empty($poster['subtitle_en']) || ! empty($poster['subtitle_hi']))
                                <div class="showcase-subtitle">{{ $localize($poster['subtitle_en'], $poster['subtitle_hi']) }}</div>
                            @endif
                        </td>
                    </tr>
                </table>
            </div>

            <div class="showcase-section">
                <table style="width: 100%;">
                    <tr>
                        <td style="width: 39%; vertical-align: top;">
                            <div class="showcase-pill">{{ $showcase['class_12_title'] ?? 'कक्षा 12 परिणाम' }}</div>
                            <table style="width: 100%;">
                                <tr>
                                    @foreach($showcase['left_toppers'] ?? [] as $topper)
                                        <td style="padding-right: 2mm; padding-bottom: 2mm; width: 50%;">
                                            <div class="topper-card">
                                                @if($topperPath = $pdfImagePath($topper['image_url'] ?? null))
                                                    <img src="{{ $topperPath }}" alt="{{ $topper['name'] ?? 'Topper' }}">
                                                @endif
                                                <div class="topper-copy">
                                                    <div class="topper-score">{{ $topper['score'] ?? '' }}</div>
                                                    <div style="font-size: 8px; font-weight: 700;">{{ $topper['name'] ?? '' }}</div>
                                                    <div style="font-size: 7px;">{{ $topper['parent'] ?? '' }}</div>
                                                </div>
                                            </div>
                                        </td>
                                        @if(($loop->iteration % 2) === 0 && ! $loop->last)
                                            </tr><tr>
                                        @endif
                                    @endforeach
                                </tr>
                            </table>
                        </td>
                        <td style="width: 22%; padding: 0 3mm; vertical-align: top;">
                            <div class="admission-box">
                                <div style="font-size: 18px; font-weight: 700;">{{ $showcase['admission_title'] ?? 'प्रवेश प्रारंभ' }}</div>
                                <div style="font-size: 10px; margin-top: 2mm;">{{ $showcase['admission_session'] ?? '' }}</div>
                                @foreach($showcase['admission_lines'] ?? [] as $line)
                                    <div style="font-size: 8px; margin-top: 1.5mm;">{{ $line }}</div>
                                @endforeach
                            </div>
                        </td>
                        <td style="width: 39%; vertical-align: top;">
                            <div class="showcase-pill">{{ $showcase['class_10_title'] ?? 'कक्षा 10 परिणाम' }}</div>
                            <table style="width: 100%;">
                                <tr>
                                    @foreach($showcase['right_toppers'] ?? [] as $topper)
                                        <td style="padding-right: 2mm; width: 50%;">
                                            <div class="topper-card">
                                                @if($topperPath = $pdfImagePath($topper['image_url'] ?? null))
                                                    <img src="{{ $topperPath }}" alt="{{ $topper['name'] ?? 'Topper' }}">
                                                @endif
                                                <div class="topper-copy">
                                                    <div class="topper-score">{{ $topper['score'] ?? '' }}</div>
                                                    <div style="font-size: 8px; font-weight: 700;">{{ $topper['name'] ?? '' }}</div>
                                                    <div style="font-size: 7px;">{{ $topper['parent'] ?? '' }}</div>
                                                </div>
                                            </div>
                                        </td>
                                        @if(($loop->iteration % 2) === 0 && ! $loop->last)
                                            </tr><tr>
                                        @endif
                                    @endforeach
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <table style="margin-top: 3mm; width: 100%;">
                    <tr>
                        <td style="width: 28%; padding-right: 2mm; vertical-align: top;">
                            <div class="showcase-panel">
                                <div class="showcase-panel-title">School Strengths</div>
                                <ul>
                                    @foreach($showcase['feature_points'] ?? [] as $point)
                                        <li>{{ $point }}</li>
                                    @endforeach
                                </ul>
                            </div>
                            <table style="margin-top: 2mm; width: 100%;">
                                <tr>
                                    @foreach($showcase['stat_boxes'] ?? [] as $box)
                                        <td style="padding-right: 2mm; vertical-align: top;">
                                            <div class="showcase-panel">
                                                <div class="showcase-panel-title">{{ $box['title'] ?? '' }}</div>
                                                @foreach($box['lines'] ?? [] as $line)
                                                    <div style="color: #4a1d95; font-size: 9px; font-weight: 700; margin-bottom: 1mm;">{{ $line }}</div>
                                                @endforeach
                                            </div>
                                        </td>
                                    @endforeach
                                </tr>
                            </table>
                        </td>
                        <td style="width: 44%; padding: 0 2mm; vertical-align: top;">
                            <table style="width: 100%;">
                                @foreach(collect($showcase['gallery_items'] ?? [])->chunk(3) as $row)
                                    <tr>
                                        @foreach($row as $item)
                                            <td style="padding: 1mm; width: 33.33%;">
                                                <div class="gallery-card">
                                                    @if($itemPath = $pdfImagePath($item['image_url'] ?? null))
                                                        <img src="{{ $itemPath }}" alt="{{ $item['title'] ?? 'Activity' }}">
                                                    @endif
                                                    <div class="gallery-caption">{{ $item['title'] ?? '' }}</div>
                                                </div>
                                            </td>
                                        @endforeach
                                    </tr>
                                @endforeach
                            </table>
                        </td>
                        <td style="width: 28%; padding-left: 2mm; vertical-align: top;">
                            <div class="showcase-panel">
                                <div class="showcase-panel-title">Faculty Experience</div>
                                <table style="width: 100%; border-collapse: collapse;">
                                    <tr style="background: #0f766e; color: #fff;">
                                        <td style="font-size: 8px; font-weight: 700; padding: 1.5mm;">नाम</td>
                                        <td style="font-size: 8px; font-weight: 700; padding: 1.5mm;">पदनाम</td>
                                        <td style="font-size: 8px; font-weight: 700; padding: 1.5mm;">अनुभव</td>
                                    </tr>
                                    @foreach($showcase['staff_rows'] ?? [] as $row)
                                        <tr>
                                            <td style="border-top: 0.2mm solid #cffafe; font-size: 7.5px; padding: 1.2mm;">{{ $row['name'] ?? '' }}</td>
                                            <td style="border-top: 0.2mm solid #cffafe; font-size: 7.5px; padding: 1.2mm;">{{ $row['designation'] ?? '' }}</td>
                                            <td style="border-top: 0.2mm solid #cffafe; font-size: 7.5px; padding: 1.2mm;">{{ $row['experience'] ?? '' }}</td>
                                        </tr>
                                    @endforeach
                                </table>
                            </div>
                        </td>
                    </tr>
                </table>

                <div style="background: linear-gradient(180deg, #fff7ed, #fff1f2); border: 0.3mm solid #f5d0fe; border-radius: 6mm; margin-top: 3mm; padding: 3mm;">
                    @foreach($showcase['merit_students'] ?? [] as $student)
                        <div class="merit-card">
                            @if($studentPath = $pdfImagePath($student['image_url'] ?? null))
                                <img src="{{ $studentPath }}" alt="{{ $student['name'] ?? 'Student' }}">
                            @endif
                            <div class="merit-copy">
                                <div style="color: #4a1d95; font-size: 7px; font-weight: 700;">{{ $student['name'] ?? '' }}</div>
                                <div style="color: #7c2d12; font-size: 7px; font-weight: 700;">{{ $student['score'] ?? '' }}</div>
                            </div>
                        </div>
                    @endforeach
                </div>

                @if(! empty($showcase['quote_text']))
                    <div class="quote-box">{{ $showcase['quote_text'] }}</div>
                @endif
                @if(! empty($showcase['footer_text']))
                    <div class="footer-box">{{ $showcase['footer_text'] }}</div>
                @endif
            </div>
        </div>
    </div>
</div>
@else
<div class="poster">
    <div class="poster-frame">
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
                @if($schoolLogoPath = $pdfImagePath($poster['school_logo_url'] ?? null))
                    <td align="right">
                        <div class="school-mark">
                            <img src="{{ $schoolLogoPath }}" alt="{{ $poster['school']['name'] }}">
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
                                        @if($winnerImagePath = $pdfImagePath($winner['image_url'] ?? null))
                                            <img src="{{ $winnerImagePath }}" alt="{{ $winner['name_en'] ?? 'Winner' }}">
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
                            @if($heroImagePath = $pdfImagePath($details['hero_student']['image_url'] ?? null))
                                <img src="{{ $heroImagePath }}" alt="{{ $details['hero_student']['name_en'] ?? 'Student' }}">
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
</div>
@endif
</body>
</html>
