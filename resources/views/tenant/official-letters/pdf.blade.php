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
            margin: 8mm 12mm;
        }

        body {
            color: #111827;
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            font-size: 12px;
            line-height: 1.4;
            margin: 0;
        }

        .kruti,
        .kruti p,
        .kruti div,
        .kruti ol,
        .kruti li,
        .kruti table,
        .kruti td,
        .kruti th,
        .kruti strong,
        .kruti b {
            font-family: 'krutidev010', serif;
            font-size: 14px;
            line-height: 1.38;
        }

        .kruti strong,
        .kruti b,
        .kruti th {
            font-weight: bold;
        }

        .heading .kruti,
        .heading .kruti p {
            font-size: 16px;
            line-height: 1.32;
        }

        .meta .kruti,
        .meta.kruti td {
            font-family: 'krutidev010', serif;
            font-size: 13.5px;
        }

        .kruti table td,
        .kruti table th {
            font-family: 'krutidev010', serif;
            font-size: 13px;
        }

        .english-sub {
            color: #374151;
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            margin-top: 6px;
        }

        .header {
            text-align: center;
        }

        .logo {
            margin-bottom: 6px;
            text-align: center;
        }

        .logo img {
            height: 52px;
            width: 52px;
        }

        .heading {
            font-size: 14px;
            font-weight: normal;
            line-height: 1.35;
        }

        .meta {
            margin-top: 8px;
            padding-bottom: 2px;
            width: 100%;
        }

        .dash-dot-divider {
            margin: 2px 0 8px;
            width: 100%;
        }

        .meta td {
            font-size: 11px;
            vertical-align: top;
        }

        .unicode {
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
        }

        .recipient {
            margin-top: 10px;
        }

        .subject {
            font-weight: 700;
            margin-top: 8px;
        }

        .content {
            margin-top: 10px;
        }

        .content table,
        .recipient table,
        .subject table,
        .heading table,
        .footer table {
            border-collapse: collapse;
            margin: 8px 0;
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
            padding: 4px 6px;
            font-size: 10.5px;
            vertical-align: top;
        }

        .content p,
        .recipient p,
        .subject p,
        .heading p,
        .footer p {
            margin: 0 0 5px;
        }

        .content ol,
        .footer ol {
            margin: 4px 0 6px 18px;
            padding-left: 4px;
        }

        .content li,
        .footer li {
            margin-bottom: 2px;
        }

        .footer-wrap {
            margin-top: 14px;
            width: 100%;
        }

        .footer {
            width: 100%;
            text-align: left;
        }

        .muted {
            color: #4b5563;
        }
    </style>
</head>
<body>
    @php
        $resolve = static function (?string $value) use ($letter): string {
            $subject = trim(strip_tags(html_entity_decode($letter['subject_hi'] ?? $letter['subject_en'] ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8')));
            $recipient = trim(strip_tags(html_entity_decode($letter['recipient_hi'] ?? $letter['recipient_en'] ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8')));

            return str_replace(
                ['{{date}}', '{{subject}}', '{{recipient_name}}'],
                [$letter['issued_on'] ?? '', $subject, $recipient],
                html_entity_decode($value ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8'),
            );
        };
        $hasUnicode = static fn (?string $val): bool => (bool) preg_match('/[\x{0900}-\x{097F}]/u', (string) $val);

        $pickHindi = static function (?string $krutiVal, ?string $unicodeVal) use ($useKrutiFont, $hasUnicode): array {
            $krutiClean = trim(strip_tags((string) $krutiVal));
            $isKruti = $useKrutiFont && $krutiClean !== '' && ! $hasUnicode($krutiClean);

            return [
                'html' => $isKruti ? (string) $krutiVal : (string) $unicodeVal,
                'class' => $isKruti ? 'kruti' : 'unicode',
            ];
        };

        $headerHi = $pickHindi($letter['header_hi_kruti'] ?? null, $letter['header_hi'] ?? null);
        $contentHi = $pickHindi($letter['content_hi_kruti'] ?? null, $letter['content_hi'] ?? null);
        $footerHi = $pickHindi($letter['footer_hi_kruti'] ?? null, $letter['footer_hi'] ?? null);

        $hasRecipient = trim(strip_tags((string) ($letter['recipient_en'] ?? ''))) !== '' || trim(strip_tags((string) ($letter['recipient_hi'] ?? ''))) !== '';
        $hasSubject = trim(strip_tags((string) ($letter['subject_en'] ?? ''))) !== '' || trim(strip_tags((string) ($letter['subject_hi'] ?? ''))) !== '';
        $isHindiMode = $letter['language_mode'] === 'hindi';
        $isEnglishMode = $letter['language_mode'] === 'english';
    @endphp
    <div class="header">
        @if(! empty($letter['school_logo_url']))
            <div class="logo">
                <img src="{{ $letter['school_logo_url'] }}" alt="{{ $letter['school_name'] }}">
            </div>
        @endif
        <div class="heading">
            @if($isEnglishMode)
                <div class="unicode">{!! $resolve($letter['header_en']) ?: e($letter['school_name']) !!}</div>
            @elseif($isHindiMode)
                @if(trim(strip_tags($headerHi['html'])) !== '')
                    <div class="{{ $headerHi['class'] }}">{!! $resolve($headerHi['html']) !!}</div>
                @else
                    <div class="unicode">{!! $resolve($letter['header_en']) ?: e($letter['school_name']) !!}</div>
                @endif
            @else
                @if(trim(strip_tags($headerHi['html'])) !== '')
                    <div class="{{ $headerHi['class'] }}">{!! $resolve($headerHi['html']) !!}</div>
                @endif
                <div class="english-sub">{!! $resolve($letter['header_en']) ?: e($letter['school_name']) !!}</div>
            @endif
        </div>
    </div>

    <table class="meta {{ $useKrutiFont && $isHindiMode ? 'kruti' : 'unicode' }}">
        <tr>
            <td>
                @if($isHindiMode && $useKrutiFont)
                    <strong>Øekad-</strong> {{ $letter['reference_no_kruti'] ?? $letter['reference_no'] ?? 'NA' }}
                @else
                    <strong>{{ $isHindiMode ? 'क्रमांक.' : ($isEnglishMode ? 'Ref:' : 'क्रमांक. / Ref:') }}</strong> {{ $letter['reference_no'] ?: 'NA' }}
                @endif
            </td>
            <td style="text-align: right;">
                @if($isHindiMode && $useKrutiFont)
                    <strong>fnukad</strong> {{ $letter['issued_on'] ? str_replace('/', '@', $letter['issued_on']) : 'NA' }}
                @else
                    <strong>{{ $isHindiMode ? 'दिनांक' : ($isEnglishMode ? 'Date:' : 'दिनांक / Date:') }}</strong> {{ $letter['issued_on'] ?: 'NA' }}
                @endif
            </td>
        </tr>
    </table>
    <div class="dash-dot-divider">
        <svg viewBox="0 0 700 4" width="100%" height="4" xmlns="http://www.w3.org/2000/svg">
            <line x1="0" y1="2" x2="700" y2="2" stroke="#111827" stroke-width="1.3" stroke-dasharray="7,3,2,3" />
        </svg>
    </div>

    @if($hasRecipient)
        <div class="recipient">
            @if($isEnglishMode)
                <div class="unicode">{!! $resolve($letter['recipient_en']) !!}</div>
            @elseif($isHindiMode)
                @if($useKrutiFont && ! empty($letter['recipient_hi_kruti']))
                    <div class="kruti">{!! $resolve($letter['recipient_hi_kruti']) !!}</div>
                @else
                    <div class="unicode">{!! $resolve($letter['recipient_hi']) ?: $resolve($letter['recipient_en']) !!}</div>
                @endif
            @else
                @if($useKrutiFont && ! empty($letter['recipient_hi_kruti']))
                    <div class="kruti">{!! $resolve($letter['recipient_hi_kruti']) !!}</div>
                @elseif(! empty($letter['recipient_hi']))
                    <div class="unicode">{!! $resolve($letter['recipient_hi']) !!}</div>
                @endif
                @if(! empty($letter['recipient_en']))
                    <div class="english-sub">{!! $resolve($letter['recipient_en']) !!}</div>
                @endif
            @endif
        </div>
    @endif

    @if($hasSubject)
        <div class="subject">
            @if($isEnglishMode)
                <div class="unicode">Subject: {!! $resolve($letter['subject_en']) !!}</div>
            @elseif($isHindiMode)
                @if($useKrutiFont && ! empty($letter['subject_hi_kruti']))
                    <div class="kruti">fo"k; % {!! $resolve($letter['subject_hi_kruti']) !!}</div>
                @else
                    <div class="unicode">विषय : {!! $resolve($letter['subject_hi']) ?: $resolve($letter['subject_en']) !!}</div>
                @endif
            @else
                @if($useKrutiFont && ! empty($letter['subject_hi_kruti']))
                    <div class="kruti">fo"k; % {!! $resolve($letter['subject_hi_kruti']) !!}</div>
                @elseif(! empty($letter['subject_hi']))
                    <div class="unicode">विषय : {!! $resolve($letter['subject_hi']) !!}</div>
                @endif
                @if(! empty($letter['subject_en']))
                    <div class="english-sub">Subject: {!! $resolve($letter['subject_en']) !!}</div>
                @endif
            @endif
        </div>
    @endif

    <div class="content">
        @if($isEnglishMode)
            <div class="unicode">{!! $resolve($letter['content_en']) !!}</div>
        @elseif($isHindiMode)
            @if(trim(strip_tags($contentHi['html'])) !== '')
                <div class="{{ $contentHi['class'] }}">{!! $resolve($contentHi['html']) !!}</div>
            @else
                <div class="unicode">{!! $resolve($letter['content_en']) !!}</div>
            @endif
        @else
            @if(trim(strip_tags($contentHi['html'])) !== '')
                <div class="{{ $contentHi['class'] }}">{!! $resolve($contentHi['html']) !!}</div>
            @endif
            @if(trim(strip_tags((string) ($letter['content_en'] ?? ''))) !== '')
                <div class="english-sub">{!! $resolve($letter['content_en']) !!}</div>
            @endif
        @endif
    </div>

    <div class="footer-wrap">
        <div class="footer">
            @if($isEnglishMode)
                <div class="unicode">{!! $resolve($letter['footer_en']) !!}</div>
            @elseif($isHindiMode)
                @if(trim(strip_tags($footerHi['html'])) !== '')
                    <div class="{{ $footerHi['class'] }}">{!! $resolve($footerHi['html']) !!}</div>
                @else
                    <div class="unicode">{!! $resolve($letter['footer_en']) !!}</div>
                @endif
            @else
                @if(trim(strip_tags($footerHi['html'])) !== '')
                    <div class="{{ $footerHi['class'] }}">{!! $resolve($footerHi['html']) !!}</div>
                @endif
                @if(trim(strip_tags((string) ($letter['footer_en'] ?? ''))) !== '')
                    <div class="english-sub">{!! $resolve($letter['footer_en']) !!}</div>
                @endif
            @endif
        </div>
    </div>
</body>
</html>
