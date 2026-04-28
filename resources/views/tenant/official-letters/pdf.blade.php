<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $letter['title'] }}</title>
    <style>
        @font-face {
            font-family: 'Lohit Devanagari';
            font-style: normal;
            font-weight: normal;
            src: url('{{ storage_path('fonts/Lohit-Devanagari.ttf') }}') format('truetype');
        }

        @page {
            margin: 14mm;
        }

        body {
            color: #111827;
            font-family: {{ $useKrutiFont ? "'krutidev010', 'Lohit Devanagari', serif" : "'Lohit Devanagari', DejaVu Sans, sans-serif" }};
            font-size: 12px;
            line-height: 1.7;
            margin: 0;
        }

        .kruti {
            font-family: 'krutidev010', 'Lohit Devanagari', serif;
        }

        .header {
            text-align: center;
        }

        .logo {
            margin-bottom: 10px;
            text-align: center;
        }

        .logo img {
            height: 64px;
            width: 64px;
        }

        .heading {
            font-size: 19px;
            font-weight: 700;
            line-height: 1.4;
        }

        .meta {
            border-bottom: 1px solid #111827;
            margin-top: 18px;
            padding-bottom: 8px;
            width: 100%;
        }

        .meta td {
            font-size: 12px;
            vertical-align: top;
        }

        .recipient {
            margin-top: 18px;
        }

        .subject {
            font-weight: 700;
            margin-top: 16px;
        }

        .content {
            margin-top: 22px;
            min-height: 260px;
        }

        .content table,
        .recipient table,
        .subject table,
        .heading table,
        .footer table {
            border-collapse: collapse;
            margin: 14px 0;
            width: 100%;
        }

        .content td,
        .content th,
        .recipient td,
        .recipient th,
        .subject td,
        .subject th,
        .heading td,
        .heading th,
        .footer td,
        .footer th {
            border: 1px solid #111827;
            padding: 6px 8px;
            vertical-align: top;
        }

        .content p,
        .recipient p,
        .subject p,
        .heading p,
        .footer p {
            margin: 0 0 10px;
        }

        .footer-wrap {
            margin-top: 28px;
            text-align: right;
        }

        .footer {
            display: inline-block;
            max-width: 250px;
            text-align: right;
        }

        .muted {
            color: #4b5563;
        }
    </style>
</head>
<body>
    @php
        $decoded = static fn (?string $value): string => html_entity_decode($value ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $resolve = static function (?string $value) use ($letter): string {
            $subject = trim(strip_tags(html_entity_decode($letter['subject_hi'] ?? $letter['subject_en'] ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8')));
            $recipient = trim(strip_tags(html_entity_decode($letter['recipient_hi'] ?? $letter['recipient_en'] ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8')));

            return str_replace(
                ['{{date}}', '{{subject}}', '{{recipient_name}}'],
                [$letter['issued_on'] ?? '', $subject, $recipient],
                html_entity_decode($value ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8'),
            );
        };
        $headerHindi = $useKrutiFont ? ($letter['header_hi_kruti'] ?? $letter['header_hi']) : $letter['header_hi'];
        $contentHindi = $useKrutiFont ? ($letter['content_hi_kruti'] ?? $letter['content_hi']) : $letter['content_hi'];
        $footerHindi = $useKrutiFont ? ($letter['footer_hi_kruti'] ?? $letter['footer_hi']) : $letter['footer_hi'];
    @endphp
    <div class="header {{ $useKrutiFont ? 'kruti' : '' }}">
        @if(! empty($letter['school_logo_url']))
            <div class="logo">
                <img src="{{ $letter['school_logo_url'] }}" alt="{{ $letter['school_name'] }}">
            </div>
        @endif
        <div class="heading">
            @if($letter['language_mode'] === 'english')
                {!! $resolve($letter['header_en']) ?: e($letter['school_name']) !!}
            @elseif($letter['language_mode'] === 'hindi')
                {!! $resolve($headerHindi) ?: ($resolve($letter['header_en']) ?: e($letter['school_name'])) !!}
            @else
                {!! trim(implode('<br><br>', array_filter([$resolve($headerHindi), $resolve($letter['header_en']) ?: e($letter['school_name'])]))) !!}
            @endif
        </div>
    </div>

    <table class="meta">
        <tr>
            <td><strong>Ref:</strong> {{ $letter['reference_no'] ?: 'NA' }}</td>
            <td style="text-align: right;"><strong>Date:</strong> {{ $letter['issued_on'] ?: 'NA' }}</td>
        </tr>
    </table>

    <div class="recipient {{ $useKrutiFont ? 'kruti' : '' }}">
        @if($letter['language_mode'] === 'english')
            {!! $resolve($letter['recipient_en']) !!}
        @elseif($letter['language_mode'] === 'hindi')
            {!! $resolve($letter['recipient_hi']) ?: $resolve($letter['recipient_en']) !!}
        @else
            {!! trim(implode('<br><br>', array_filter([$resolve($letter['recipient_hi']), $resolve($letter['recipient_en'])]))) !!}
        @endif
    </div>

    <div class="subject {{ $useKrutiFont ? 'kruti' : '' }}">
        Subject:
        @if($letter['language_mode'] === 'english')
            {!! $resolve($letter['subject_en']) !!}
        @elseif($letter['language_mode'] === 'hindi')
            {!! $resolve($letter['subject_hi']) ?: $resolve($letter['subject_en']) !!}
        @else
            {!! trim(implode('<br>', array_filter([$resolve($letter['subject_hi']), $resolve($letter['subject_en'])]))) !!}
        @endif
    </div>

    <div class="content {{ $useKrutiFont ? 'kruti' : '' }}">
        @if($letter['language_mode'] === 'english')
            {!! $resolve($letter['content_en']) !!}
        @elseif($letter['language_mode'] === 'hindi')
            {!! $resolve($contentHindi) ?: $resolve($letter['content_en']) !!}
        @else
            {!! trim(implode('<br><br>', array_filter([$resolve($contentHindi), $resolve($letter['content_en'])]))) !!}
        @endif
    </div>

    <div class="footer-wrap">
        <div class="footer {{ $useKrutiFont ? 'kruti' : '' }}">
            @if($letter['language_mode'] === 'english')
                {!! $resolve($letter['footer_en']) !!}
            @elseif($letter['language_mode'] === 'hindi')
                {!! $resolve($footerHindi) ?: $resolve($letter['footer_en']) !!}
            @else
                {!! trim(implode('<br><br>', array_filter([$resolve($footerHindi), $resolve($letter['footer_en'])]))) !!}
            @endif
        </div>
    </div>
</body>
</html>
