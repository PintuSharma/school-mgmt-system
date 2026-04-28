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
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            font-size: 12px;
            line-height: 1.7;
            margin: 0;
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
            white-space: pre-line;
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

        .recipient,
        .subject,
        .content,
        .footer {
            white-space: pre-line;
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
    <div class="header">
        @if(! empty($letter['school_logo_url']))
            <div class="logo">
                <img src="{{ $letter['school_logo_url'] }}" alt="{{ $letter['school_name'] }}">
            </div>
        @endif
        <div class="heading">
            @if($letter['language_mode'] === 'english')
                {{ $letter['header_en'] ?: $letter['school_name'] }}
            @elseif($letter['language_mode'] === 'hindi')
                {{ $letter['header_hi'] ?: ($letter['header_en'] ?: $letter['school_name']) }}
            @else
                {{ trim(implode("\n\n", array_filter([$letter['header_hi'], $letter['header_en'] ?: $letter['school_name']]))) }}
            @endif
        </div>
    </div>

    <table class="meta">
        <tr>
            <td><strong>Ref:</strong> {{ $letter['reference_no'] ?: 'NA' }}</td>
            <td style="text-align: right;"><strong>Date:</strong> {{ $letter['issued_on'] ?: 'NA' }}</td>
        </tr>
    </table>

    <div class="recipient">
        @if($letter['language_mode'] === 'english')
            {{ $letter['recipient_en'] }}
        @elseif($letter['language_mode'] === 'hindi')
            {{ $letter['recipient_hi'] ?: $letter['recipient_en'] }}
        @else
            {{ trim(implode("\n\n", array_filter([$letter['recipient_hi'], $letter['recipient_en']]))) }}
        @endif
    </div>

    <div class="subject">
        Subject:
        @if($letter['language_mode'] === 'english')
            {{ $letter['subject_en'] }}
        @elseif($letter['language_mode'] === 'hindi')
            {{ $letter['subject_hi'] ?: $letter['subject_en'] }}
        @else
            {{ trim(implode("\n", array_filter([$letter['subject_hi'], $letter['subject_en']]))) }}
        @endif
    </div>

    <div class="content">
        @if($letter['language_mode'] === 'english')
            {{ $letter['content_en'] }}
        @elseif($letter['language_mode'] === 'hindi')
            {{ $letter['content_hi'] ?: $letter['content_en'] }}
        @else
            {{ trim(implode("\n\n", array_filter([$letter['content_hi'], $letter['content_en']]))) }}
        @endif
    </div>

    <div class="footer-wrap">
        <div class="footer">
            @if($letter['language_mode'] === 'english')
                {{ $letter['footer_en'] }}
            @elseif($letter['language_mode'] === 'hindi')
                {{ $letter['footer_hi'] ?: $letter['footer_en'] }}
            @else
                {{ trim(implode("\n\n", array_filter([$letter['footer_hi'], $letter['footer_en']]))) }}
            @endif
        </div>
    </div>
</body>
</html>
