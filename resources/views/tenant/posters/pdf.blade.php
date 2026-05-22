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
            'accentSoft' => 'rgba(125, 211, 252, 0.20)',
            'overlayStart' => 'rgba(8, 47, 73, 0.96)',
            'overlayMiddle' => 'rgba(37, 99, 235, 0.80)',
            'overlayEnd' => 'rgba(15, 23, 42, 0.92)',
        ],
        'celebration' => [
            'accent' => '#fda4af',
            'accentSoft' => 'rgba(251, 113, 133, 0.20)',
            'overlayStart' => 'rgba(76, 5, 25, 0.96)',
            'overlayMiddle' => 'rgba(190, 24, 93, 0.78)',
            'overlayEnd' => 'rgba(30, 27, 75, 0.90)',
        ],
        'scholastic' => [
            'accent' => '#86efac',
            'accentSoft' => 'rgba(52, 211, 153, 0.18)',
            'overlayStart' => 'rgba(6, 78, 59, 0.96)',
            'overlayMiddle' => 'rgba(5, 150, 105, 0.78)',
            'overlayEnd' => 'rgba(17, 24, 39, 0.92)',
        ],
        default => [
            'accent' => '#fcd34d',
            'accentSoft' => 'rgba(252, 211, 77, 0.18)',
            'overlayStart' => 'rgba(15, 23, 42, 0.96)',
            'overlayMiddle' => 'rgba(124, 58, 237, 0.74)',
            'overlayEnd' => 'rgba(244, 114, 182, 0.46)',
        ],
    };
    $frame = match ($frameStyle) {
        'gold' => [
            'display' => 'block',
            'border' => '1.3mm solid rgba(252, 211, 77, 0.90)',
            'shadow' => '0 0 0 1mm rgba(245, 158, 11, 0.18)',
            'background' => 'transparent',
        ],
        'neon' => [
            'display' => 'block',
            'border' => '1.1mm solid rgba(103, 232, 249, 0.95)',
            'shadow' => '0 0 0 1mm rgba(34, 211, 238, 0.18)',
            'background' => 'transparent',
        ],
        'none' => [
            'display' => 'none',
            'border' => 'none',
            'shadow' => 'none',
            'background' => 'transparent',
        ],
        default => [
            'display' => 'block',
            'border' => '0.8mm solid rgba(255,255,255,0.22)',
            'shadow' => 'inset 0 0 0 0.8mm rgba(255,255,255,0.08)',
            'background' => 'rgba(255,255,255,0.02)',
        ],
    };
    $pdfImagePath = function (?string $imageUrl): ?string {
        $imageUrl = trim((string) $imageUrl);

        if ($imageUrl === '') {
            return null;
        }

        if (str_starts_with($imageUrl, '/storage/')) {
            $storedPath = storage_path('app/public/'.ltrim(\Illuminate\Support\Str::after($imageUrl, '/storage/'), '/'));

            return is_file($storedPath) ? $storedPath : null;
        }

        $publicPath = public_path(ltrim($imageUrl, '/'));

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
@endphp
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $poster['title_en'] }}</title>
    <style>
        :root {
            --accent: {{ $theme['accent'] }};
            --accent-soft: {{ $theme['accentSoft'] }};
            --overlay-start: {{ $theme['overlayStart'] }};
            --overlay-middle: {{ $theme['overlayMiddle'] }};
            --overlay-end: {{ $theme['overlayEnd'] }};
        }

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
            background: {!! ! empty($pdfBackgroundPath = $pdfImagePath($poster['background_image_url'] ?? null))
                ? "'linear-gradient(145deg, var(--overlay-start), var(--overlay-middle), var(--overlay-end)), url(\"".$pdfBackgroundPath."\") center/cover no-repeat'"
                : "'linear-gradient(145deg, var(--overlay-start), var(--overlay-middle), var(--overlay-end))'" !!};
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

        .poster-frame {
            background: {{ $frame['background'] }};
            border: {{ $frame['border'] }};
            border-radius: 10mm;
            box-shadow: {{ $frame['shadow'] }};
            display: {{ $frame['display'] }};
            inset: 5mm;
            position: absolute;
            z-index: 1;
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
            color: var(--accent);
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
            box-shadow: 0 6mm 18mm rgba(15, 23, 42, 0.12);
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
            color: var(--accent);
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
            box-shadow: 0 6mm 18mm rgba(15, 23, 42, 0.12);
            overflow: hidden;
        }

        .hero-copy {
            padding: 5mm;
        }

        .chips span {
            background: var(--accent-soft);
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

        .showcase-page {
            background: #fdeaf4;
            color: #24151c;
            min-height: 420mm;
            padding: 6mm;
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
@if(($poster['template_key'] ?? null) === 'result-school-showcase')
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
    <div class="poster-frame"></div>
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
@endif
</body>
</html>
