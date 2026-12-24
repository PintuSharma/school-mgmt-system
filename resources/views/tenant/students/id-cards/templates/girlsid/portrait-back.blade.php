@php
    $headerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 155" preserveAspectRatio="none">
  <defs>
    <linearGradient id="gp" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5B0B6A"/>
      <stop offset="100%" stop-color="#9A137E"/>
    </linearGradient>
  </defs>
  <rect width="540" height="155" fill="#FDF4FA"/>
  <path d="M0,0 L540,0 L540,124 C435,148 310,128 195,120 C110,114 45,128 0,148 Z" fill="#F4A9D8"/>
  <path d="M0,0 L540,0 L540,104 C430,132 305,112 195,108 C110,105 45,118 0,140 Z" fill="url(#gp)"/>
  <g fill="#F4A9D8" opacity="0.55">
    <path d="M492,62 C508,42 522,42 525,58 C512,68 498,70 492,62 Z"/>
    <path d="M472,82 C488,68 504,70 505,84 C492,92 478,90 472,82 Z"/>
    <path d="M506,86 C520,74 534,76 534,90 C522,96 510,94 506,86 Z"/>
  </g>
</svg>
SVG);

    $footerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 68" preserveAspectRatio="none">
  <defs>
    <linearGradient id="fp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9A137E"/>
      <stop offset="100%" stop-color="#5B0B6A"/>
    </linearGradient>
  </defs>
  <rect width="540" height="68" fill="#FDF4FA"/>
  <path d="M0,8 C130,8 250,48 380,48 C450,48 500,32 540,14 L540,68 L0,68 Z" fill="#F4A9D8"/>
  <path d="M0,22 C135,22 255,56 395,56 C460,56 505,42 540,26 L540,68 L0,68 Z" fill="url(#fp)"/>
  <g fill="#F4A9D8" opacity="0.65">
    <path d="M485,26 C495,10 510,12 512,26 C500,34 490,32 485,26 Z"/>
    <path d="M465,40 C478,28 492,30 492,42 C480,48 470,46 465,40 Z"/>
  </g>
</svg>
SVG);

    $fallbackCrestSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="28" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="4 2"/>
  <path d="M18,22 L31,26 L31,44 L18,40 Z M46,22 L33,26 L33,44 L46,40 Z" fill="#ffffff"/>
</svg>
SVG);

    $calendarIconSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#7A116B" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><rect x="7" y="13" width="3" height="3" fill="#7A116B"/><rect x="14" y="13" width="3" height="3" fill="#7A116B"/></svg>');
    $idIconSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#7A116B" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2.2" fill="#7A116B"/><line x1="13" y1="10" x2="19" y2="10"/><line x1="13" y1="14" x2="18" y2="14"/></svg>');
@endphp

<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #FDF4FA;">
    {{-- Row 1: Purple & Pink Curved Header --}}
    <tr>
        <td style="height: 15.2mm; padding: 1.4mm 2.6mm 2.2mm; vertical-align: middle; background: #FDF4FA url('data:image/svg+xml;base64,{{ $headerSvg }}') no-repeat center top; background-size: 100% 100%;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 9.5mm; vertical-align: middle; text-align: center; padding-right: 1.5mm; border-right: 0.25mm solid rgba(255,255,255,0.65);">
                        @if(!empty($card['school_logo_path']))
                            <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 8mm; height: 8mm; border-radius: 50%; background: #ffffff; display: block; margin: 0 auto;">
                        @else
                            <img src="data:image/svg+xml;base64,{{ $fallbackCrestSvg }}" alt="Crest" style="width: 8mm; height: 8mm; display: block; margin: 0 auto;">
                        @endif
                    </td>
                    <td style="vertical-align: middle; padding-left: 1.8mm;">
                        <div style="font-size: 2.25mm; font-weight: bold; color: #ffffff; line-height: 1.12; text-transform: uppercase;">
                            {{ $card['school_name'] }}
                        </div>
                    </td>
                </tr>
                <tr>
                    <td colspan="2" style="text-align: center; padding-top: 0.5mm;">
                        @if(!empty($card['school_address']))
                            <div style="font-size: 1.45mm; color: #FCE7F3; line-height: 1.15;">{{ \Illuminate\Support\Str::limit($card['school_address'], 42) }}</div>
                        @endif
                        @if(!empty($card['school_contact']))
                            <div style="font-size: 1.45mm; color: #FCE7F3; line-height: 1.15;">{{ $card['labels']['contact_number'] }}: {{ $card['school_contact'] }}</div>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Metadata Box + Framed QR Code + Terms Pill --}}
    <tr>
        <td style="height: 63.5mm; vertical-align: top; padding: 0.8mm 2.8mm 0.4mm;">
            {{-- Rounded Metadata Card --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #ffffff; border: 0.25mm solid #D8A7CA; border-radius: 2mm; margin-bottom: 2mm;">
                <tr>
                    <td style="padding: 1.2mm 2mm;">
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="width: 4.5mm; padding: 0.5mm 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.3mm; height: 3.3mm; display: block;">
                                </td>
                                <td style="width: 17.5mm; font-size: 1.82mm; font-weight: bold; color: #5B0B6A; padding: 0.5mm 0;">{{ $card['labels']['issue_date'] }}</td>
                                <td style="width: 1.8mm; font-size: 1.82mm; font-weight: bold; color: #9A137E; padding: 0.5mm 0;">:</td>
                                <td style="font-size: 1.82mm; font-weight: bold; color: #1F122B; padding: 0.5mm 0;">{{ $card['issue_date'] }}</td>
                            </tr>
                            <tr>
                                <td style="width: 4.5mm; padding: 0.5mm 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.3mm; height: 3.3mm; display: block;">
                                </td>
                                <td style="width: 17.5mm; font-size: 1.82mm; font-weight: bold; color: #5B0B6A; padding: 0.5mm 0;">{{ $card['labels']['expiry_date'] }}</td>
                                <td style="width: 1.8mm; font-size: 1.82mm; font-weight: bold; color: #9A137E; padding: 0.5mm 0;">:</td>
                                <td style="font-size: 1.82mm; font-weight: bold; color: #1F122B; padding: 0.5mm 0;">{{ $card['expiry_date'] }}</td>
                            </tr>
                            @if(!empty($card['admission_number']))
                                <tr>
                                    <td style="width: 4.5mm; padding: 0.5mm 0; vertical-align: middle;">
                                        <img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 3.3mm; height: 3.3mm; display: block;">
                                    </td>
                                    <td style="width: 17.5mm; font-size: 1.82mm; font-weight: bold; color: #5B0B6A; padding: 0.5mm 0;">{{ $card['labels']['admission_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.82mm; font-weight: bold; color: #9A137E; padding: 0.5mm 0;">:</td>
                                    <td style="font-size: 1.82mm; font-weight: bold; color: #1F122B; padding: 0.5mm 0;">{{ $card['admission_number'] }}</td>
                                </tr>
                            @endif
                        </table>
                    </td>
                </tr>
            </table>

            {{-- Framed QR Code --}}
            @if(!empty($card['qr_code']))
                <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 2.2mm;">
                    <tr>
                        <td style="background-color: #ffffff; border: 0.25mm solid #E9B3D9; border-radius: 1.8mm; padding: 0.8mm; text-align: center;">
                            <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 17.5mm; height: 17.5mm; display: block; margin: 0 auto;">
                        </td>
                    </tr>
                </table>
            @endif

            {{-- TERMS & CONDITIONS Pill --}}
            <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 1.8mm;">
                <tr>
                    <td style="background-color: #9A137E; color: #ffffff; font-size: 2mm; font-weight: bold; text-transform: uppercase; padding: 0.8mm 4mm; border-radius: 3mm; text-align: center; letter-spacing: 0.08mm;">
                        {{ $card['labels']['terms_conditions'] }}
                    </td>
                </tr>
            </table>

            {{-- Terms List --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                @foreach($card['terms'] as $term)
                    <tr>
                        <td style="width: 2.8mm; vertical-align: top; font-size: 1.85mm; color: #9A137E; font-weight: bold; line-height: 1.3;">&#9679;</td>
                        <td style="vertical-align: top; font-size: 1.75mm; color: #1F122B; line-height: 1.3; padding-bottom: 1.1mm;">{{ $term }}</td>
                    </tr>
                @endforeach
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Pink & Purple Wave --}}
    <tr>
        <td style="height: 6.8mm; padding: 0; font-size: 0; line-height: 0; background: #FDF4FA url('data:image/svg+xml;base64,{{ $footerSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
