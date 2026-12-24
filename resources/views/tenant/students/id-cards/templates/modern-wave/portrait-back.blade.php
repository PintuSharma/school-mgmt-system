@include('tenant.students.id-cards.templates.modern-wave._helpers')
@php
    $roundedLogo = mw_rounded_image_uri($card['school_logo_path'] ?? null, 120, 120, 60);

    $headerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 155" preserveAspectRatio="none">
  <rect width="540" height="155" fill="#ffffff"/>
  <path d="M0,0 L540,0 L540,122 L496,155 L468,155 L506,120 C350,128 165,112 0,148 Z" fill="#05336B"/>
  <path d="M0,146 C95,114 235,116 390,124 C455,127 500,124 540,114 L540,155 L0,155 Z" fill="#ffffff"/>
  <polygon points="484,155 540,104 540,128 512,155" fill="#8CD81C"/>
</svg>
SVG);

    $footerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 60" preserveAspectRatio="none">
  <rect width="540" height="60" fill="#ffffff"/>
  <path d="M0,8 C42,24 72,42 98,52 L195,52 L0,52 Z" fill="#0A91E8"/>
  <rect x="0" y="50" width="210" height="10" fill="#0A91E8"/>
  <polygon points="102,38 148,50 184,50 132,38" fill="#8CD81C"/>
  <rect x="195" y="50" width="345" height="10" fill="#8CD81C"/>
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
    {{-- Row 1: Deep Navy Header --}}
    <tr>
        <td style="height: 15.2mm; padding: 1.4mm 2.6mm 2.2mm; vertical-align: middle; background: #ffffff url('data:image/svg+xml;base64,{{ $headerSvg }}') no-repeat center top; background-size: 100% 100%;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 9.5mm; vertical-align: middle; text-align: center; padding-right: 1.5mm; border-right: 0.25mm solid rgba(255,255,255,0.65);">
                        @if($roundedLogo)
                            <img src="{{ $roundedLogo }}" alt="Logo" style="width: 8mm; height: 8mm; display: block; margin: 0 auto;">
                        @elseif(!empty($card['school_logo_path']))
                            <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 8mm; height: 8mm; border-radius: 50%; background: #ffffff; display: block; margin: 0 auto;">
                        @else
                            <img src="data:image/svg+xml;base64,{{ $fallbackCrestSvg }}" alt="Crest" style="width: 8mm; height: 8mm; display: block; margin: 0 auto;">
                        @endif
                    </td>
                    <td style="vertical-align: middle; padding-left: 1.8mm;">
                        <div style="font-size: 2.3mm; font-weight: bold; color: #ffffff; line-height: 1.12; text-transform: uppercase;">
                            {{ $card['school_name'] }}
                        </div>
                    </td>
                </tr>
                <tr>
                    <td colspan="2" style="text-align: center; padding-top: 0.55mm;">
                        @if(!empty($card['school_address']))
                            <div style="font-size: 1.5mm; color: #e2e8f0; line-height: 1.15;">{{ \Illuminate\Support\Str::limit($card['school_address'], 42) }}</div>
                        @endif
                        @if(!empty($card['school_contact']))
                            <div style="font-size: 1.5mm; color: #e2e8f0; line-height: 1.15;">{{ $card['labels']['contact_number'] }}: {{ $card['school_contact'] }}</div>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Issue/Expiry/Admission + QR Code + Terms & Conditions Pill --}}
    <tr>
        <td style="height: 64.3mm; vertical-align: top; padding: 1mm 3mm 0.4mm;">
            {{-- Metadata with Icons --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 4.5mm; padding: 0.65mm 0; vertical-align: middle;">
                        <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.4mm; height: 3.4mm; display: block;">
                    </td>
                    <td style="width: 18mm; font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">{{ $card['labels']['issue_date'] }}</td>
                    <td style="width: 2mm; font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">:</td>
                    <td style="font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">{{ $card['issue_date'] }}</td>
                </tr>
                <tr>
                    <td style="width: 4.5mm; padding: 0.65mm 0; vertical-align: middle;">
                        <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.4mm; height: 3.4mm; display: block;">
                    </td>
                    <td style="width: 18mm; font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">{{ $card['labels']['expiry_date'] }}</td>
                    <td style="width: 2mm; font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">:</td>
                    <td style="font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">{{ $card['expiry_date'] }}</td>
                </tr>
                @if(!empty($card['admission_number']))
                    <tr>
                        <td style="width: 4.5mm; padding: 0.65mm 0; vertical-align: middle;">
                            <img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 3.4mm; height: 3.4mm; display: block;">
                        </td>
                        <td style="width: 18mm; font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">{{ $card['labels']['admission_number'] }}</td>
                        <td style="width: 2mm; font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">:</td>
                        <td style="font-size: 1.88mm; font-weight: bold; color: #0f172a; padding: 0.65mm 0;">{{ $card['admission_number'] }}</td>
                    </tr>
                @endif
            </table>

            {{-- Divider Line --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin: 1.4mm 0 2mm;">
                <tr>
                    <td style="border-bottom: 0.25mm solid #94a3b8; height: 0.1mm; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
            </table>

            {{-- Centered QR Code --}}
            @if(!empty($card['qr_code']))
                <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 2.4mm;">
                    <tr>
                        <td style="text-align: center;">
                            <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 18.5mm; height: 18.5mm; display: block; margin: 0 auto;">
                        </td>
                    </tr>
                </table>
            @endif

            {{-- TERMS & CONDITIONS Pill --}}
            <div style="width: 34mm; margin: 0 auto 2mm; background-color: #0E63A8; color: #ffffff; font-size: 2.05mm; font-weight: bold; text-transform: uppercase; padding: 0.85mm 2mm; border-radius: 3mm; text-align: center; letter-spacing: 0.08mm;">
                {{ $card['labels']['terms_conditions'] }}
            </div>

            {{-- Terms List --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                @foreach($card['terms'] as $term)
                    <tr>
                        <td style="width: 2.8mm; vertical-align: top; font-size: 1.9mm; color: #05336B; font-weight: bold; line-height: 1.3;">&#9679;</td>
                        <td style="vertical-align: top; font-size: 1.78mm; color: #0f172a; line-height: 1.32; padding-bottom: 1.15mm;">{{ $term }}</td>
                    </tr>
                @endforeach
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Sky-Blue & Lime-Green Wave Bar --}}
    <tr>
        <td style="height: 6mm; padding: 0; font-size: 0; line-height: 0; background: #ffffff url('data:image/svg+xml;base64,{{ $footerSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
