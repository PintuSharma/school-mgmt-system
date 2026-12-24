@include('tenant.students.id-cards.templates.modern-wave._helpers')
@php
    $roundedLogo = mw_rounded_image_uri($card['school_logo_path'] ?? null, 120, 120, 60);

    $headerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 125" preserveAspectRatio="none">
  <rect width="860" height="125" fill="#ffffff"/>
  <path d="M0,0 L860,0 L860,96 L795,125 L750,125 L792,94 C540,104 260,90 0,120 Z" fill="#05336B"/>
  <polygon points="755,125 832,0 860,0 860,28 796,125" fill="#0A91E8"/>
  <polygon points="802,125 860,22 860,46 822,125" fill="#8CD81C"/>
  <path d="M0,118 C145,92 365,94 610,102 C715,105 785,102 860,92 L860,125 L0,125 Z" fill="#ffffff"/>
  <polygon points="798,125 860,28 860,52 820,125" fill="#8CD81C"/>
</svg>
SVG);

    $footerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 48" preserveAspectRatio="none">
  <rect width="860" height="48" fill="#ffffff"/>
  <path d="M0,4 C48,18 82,32 118,40 L240,40 L0,40 Z" fill="#0A91E8"/>
  <rect x="0" y="38" width="240" height="10" fill="#0A91E8"/>
  <polygon points="108,28 164,38 212,38 148,28" fill="#8CD81C"/>
  <rect x="225" y="38" width="635" height="10" fill="#8CD81C"/>
</svg>
SVG);

    $fallbackCrestSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="28" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="4 2"/>
  <path d="M18,22 L31,26 L31,44 L18,40 Z M46,22 L33,26 L33,44 L46,40 Z" fill="#ffffff"/>
</svg>
SVG);

    $calendarIconSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><rect x="7" y="13" width="3" height="3" fill="#0f172a"/><rect x="14" y="13" width="3" height="3" fill="#0f172a"/></svg>');
    $idIconSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#0f172a" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.2" fill="#0f172a"/><line x1="13" y1="10" x2="19" y2="10"/><line x1="13" y1="14" x2="18" y2="14"/></svg>');
@endphp

<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #ffffff;">
    {{-- Row 1: Deep Navy Header with Right Diagonal Stripes --}}
    <tr>
        <td style="height: 12.2mm; padding: 1mm 3mm 1.8mm; vertical-align: middle; background: #ffffff url('data:image/svg+xml;base64,{{ $headerSvg }}') no-repeat center top; background-size: 100% 100%;">
            <table cellspacing="0" cellpadding="0" style="width: 88%; border-collapse: collapse;">
                <tr>
                    <td style="width: 10mm; vertical-align: middle; text-align: center; padding-right: 1.8mm; border-right: 0.25mm solid rgba(255,255,255,0.65);">
                        @if($roundedLogo)
                            <img src="{{ $roundedLogo }}" alt="Logo" style="width: 7.8mm; height: 7.8mm; display: block; margin: 0 auto;">
                        @elseif(!empty($card['school_logo_path']))
                            <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 7.8mm; height: 7.8mm; border-radius: 50%; background: #ffffff; display: block; margin: 0 auto;">
                        @else
                            <img src="data:image/svg+xml;base64,{{ $fallbackCrestSvg }}" alt="Crest" style="width: 7.8mm; height: 7.8mm; display: block; margin: 0 auto;">
                        @endif
                    </td>
                    <td style="vertical-align: middle; padding-left: 2mm;">
                        <div style="font-size: 2.35mm; font-weight: bold; color: #ffffff; line-height: 1.1; text-transform: uppercase;">
                            {{ $card['school_name'] }}
                        </div>
                        @if(!empty($card['school_address']))
                            <div style="font-size: 1.45mm; color: #e2e8f0; line-height: 1.15; margin-top: 0.2mm;">
                                {{ \Illuminate\Support\Str::limit($card['school_address'], 52) }}
                            </div>
                        @endif
                        @if(!empty($card['school_contact']))
                            <div style="font-size: 1.45mm; color: #e2e8f0; line-height: 1.15;">
                                {{ $card['labels']['contact_number'] }}: {{ $card['school_contact'] }}
                            </div>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Metadata + Terms on Left, Large QR Code on Right --}}
    <tr>
        <td style="height: 36.6mm; vertical-align: top; padding: 0.8mm 3.2mm 0.4mm;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 68%; vertical-align: top; padding-right: 2.5mm;">
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="width: 4.2mm; padding: 0.45mm 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.1mm; height: 3.1mm; display: block;">
                                </td>
                                <td style="width: 17mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">{{ $card['labels']['issue_date'] }}</td>
                                <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">:</td>
                                <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">{{ $card['issue_date'] }}</td>
                            </tr>
                            <tr>
                                <td style="width: 4.2mm; padding: 0.45mm 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.1mm; height: 3.1mm; display: block;">
                                </td>
                                <td style="width: 17mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">{{ $card['labels']['expiry_date'] }}</td>
                                <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">:</td>
                                <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">{{ $card['expiry_date'] }}</td>
                            </tr>
                            @if(!empty($card['admission_number']))
                                <tr>
                                    <td style="width: 4.2mm; padding: 0.45mm 0; vertical-align: middle;">
                                        <img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 3.1mm; height: 3.1mm; display: block;">
                                    </td>
                                    <td style="width: 17mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">{{ $card['labels']['admission_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">:</td>
                                    <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.45mm 0;">{{ $card['admission_number'] }}</td>
                                </tr>
                            @endif
                        </table>

                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin: 1mm 0 1.4mm;">
                            <tr>
                                <td style="border-bottom: 0.25mm solid #94a3b8; height: 0.1mm; font-size: 0; line-height: 0;">&nbsp;</td>
                            </tr>
                        </table>

                        <div style="width: 30mm; margin-bottom: 1.2mm; background-color: #0E63A8; color: #ffffff; font-size: 1.85mm; font-weight: bold; text-transform: uppercase; padding: 0.65mm 2mm; border-radius: 3mm; text-align: center;">
                            {{ $card['labels']['terms_conditions'] }}
                        </div>

                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @foreach($card['terms'] as $term)
                                <tr>
                                    <td style="width: 2.5mm; vertical-align: top; font-size: 1.7mm; color: #05336B; font-weight: bold; line-height: 1.25;">&#9679;</td>
                                    <td style="vertical-align: top; font-size: 1.6mm; color: #0f172a; line-height: 1.25; padding-bottom: 0.6mm;">{{ $term }}</td>
                                </tr>
                            @endforeach
                        </table>
                    </td>

                    <td style="width: 32%; vertical-align: middle; text-align: center;">
                        @if(!empty($card['qr_code']))
                            <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 19.5mm; height: 19.5mm; display: block; margin: 1mm auto 0;">
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Sky-Blue & Lime-Green Wave Bar --}}
    <tr>
        <td style="height: 4.8mm; padding: 0; font-size: 0; line-height: 0; background: #ffffff url('data:image/svg+xml;base64,{{ $footerSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
