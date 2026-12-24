@php
    $headerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 125" preserveAspectRatio="none">
  <defs>
    <linearGradient id="gp" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#5B0B6A"/>
      <stop offset="100%" stop-color="#9A137E"/>
    </linearGradient>
  </defs>
  <rect width="860" height="125" fill="#FDF4FA"/>
  <path d="M0,0 L860,0 L860,96 C690,120 490,104 310,96 C175,90 70,104 0,120 Z" fill="#F4A9D8"/>
  <path d="M0,0 L860,0 L860,78 C685,104 485,88 310,84 C175,82 70,94 0,112 Z" fill="url(#gp)"/>
  <g fill="#F4A9D8" opacity="0.55">
    <path d="M792,42 C812,24 830,26 832,42 C816,52 800,52 792,42 Z"/>
    <path d="M768,64 C786,50 806,52 808,66 C792,74 776,72 768,64 Z"/>
    <path d="M812,68 C828,56 844,58 846,72 C832,78 818,76 812,68 Z"/>
  </g>
</svg>
SVG);

    $footerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 52" preserveAspectRatio="none">
  <defs>
    <linearGradient id="fp" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#9A137E"/>
      <stop offset="100%" stop-color="#5B0B6A"/>
    </linearGradient>
  </defs>
  <rect width="860" height="52" fill="#FDF4FA"/>
  <path d="M0,6 C200,6 390,38 600,38 C710,38 795,24 860,10 L860,52 L0,52 Z" fill="#F4A9D8"/>
  <path d="M0,18 C210,18 400,44 620,44 C725,44 800,32 860,20 L860,52 L0,52 Z" fill="url(#fp)"/>
  <g fill="#F4A9D8" opacity="0.65">
    <path d="M792,18 C806,4 824,6 826,18 C812,26 798,24 792,18 Z"/>
    <path d="M770,32 C786,20 802,22 804,34 C790,40 778,38 770,32 Z"/>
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
        <td style="height: 12.2mm; padding: 1mm 3mm 1.8mm; vertical-align: middle; background: #FDF4FA url('data:image/svg+xml;base64,{{ $headerSvg }}') no-repeat center top; background-size: 100% 100%;">
            <table cellspacing="0" cellpadding="0" style="width: 88%; border-collapse: collapse;">
                <tr>
                    <td style="width: 10mm; vertical-align: middle; text-align: center; padding-right: 1.8mm; border-right: 0.25mm solid rgba(255,255,255,0.65);">
                        @if(!empty($card['school_logo_path']))
                            <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 7.8mm; height: 7.8mm; border-radius: 50%; background: #ffffff; display: block; margin: 0 auto;">
                        @else
                            <img src="data:image/svg+xml;base64,{{ $fallbackCrestSvg }}" alt="Crest" style="width: 7.8mm; height: 7.8mm; display: block; margin: 0 auto;">
                        @endif
                    </td>
                    <td style="vertical-align: middle; padding-left: 2mm;">
                        <div style="font-size: 2.3mm; font-weight: bold; color: #ffffff; line-height: 1.1; text-transform: uppercase;">
                            {{ $card['school_name'] }}
                        </div>
                        <div style="font-size: 1.45mm; color: #FCE7F3; line-height: 1.15; margin-top: 0.25mm;">
                            {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 42), !empty($card['school_contact']) ? $card['labels']['contact_number'].': '.$card['school_contact'] : null])->filter()->join(' • ') }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Metadata + Terms on Left, Framed QR Code on Right --}}
    <tr>
        <td style="height: 36.2mm; vertical-align: top; padding: 0.8mm 3.2mm 0.4mm;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 68%; vertical-align: top; padding-right: 2.5mm;">
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="width: 4.2mm; padding: 0.42mm 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.1mm; height: 3.1mm; display: block;">
                                </td>
                                <td style="width: 17mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.42mm 0;">{{ $card['labels']['issue_date'] }}</td>
                                <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.42mm 0;">:</td>
                                <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.42mm 0;">{{ $card['issue_date'] }}</td>
                            </tr>
                            <tr>
                                <td style="width: 4.2mm; padding: 0.42mm 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $calendarIconSvg }}" alt="" style="width: 3.1mm; height: 3.1mm; display: block;">
                                </td>
                                <td style="width: 17mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.42mm 0;">{{ $card['labels']['expiry_date'] }}</td>
                                <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.42mm 0;">:</td>
                                <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.42mm 0;">{{ $card['expiry_date'] }}</td>
                            </tr>
                            @if(!empty($card['admission_number']))
                                <tr>
                                    <td style="width: 4.2mm; padding: 0.42mm 0; vertical-align: middle;">
                                        <img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 3.1mm; height: 3.1mm; display: block;">
                                    </td>
                                    <td style="width: 17mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.42mm 0;">{{ $card['labels']['admission_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.42mm 0;">:</td>
                                    <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.42mm 0;">{{ $card['admission_number'] }}</td>
                                </tr>
                            @endif
                        </table>

                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin: 1mm 0 1.4mm;">
                            <tr>
                                <td style="border-bottom: 0.25mm solid #D8A7CA; height: 0.1mm; font-size: 0; line-height: 0;">&nbsp;</td>
                            </tr>
                        </table>

                        <table cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin-bottom: 1.2mm;">
                            <tr>
                                <td style="background-color: #9A137E; color: #ffffff; font-size: 1.82mm; font-weight: bold; text-transform: uppercase; padding: 0.65mm 3.4mm; border-radius: 3mm; text-align: center;">
                                    {{ $card['labels']['terms_conditions'] }}
                                </td>
                            </tr>
                        </table>

                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @foreach($card['terms'] as $term)
                                <tr>
                                    <td style="width: 2.5mm; vertical-align: top; font-size: 1.7mm; color: #9A137E; font-weight: bold; line-height: 1.25;">&#9679;</td>
                                    <td style="vertical-align: top; font-size: 1.58mm; color: #1F122B; line-height: 1.25; padding-bottom: 0.6mm;">{{ $term }}</td>
                                </tr>
                            @endforeach
                        </table>
                    </td>

                    <td style="width: 32%; vertical-align: middle; text-align: center;">
                        @if(!empty($card['qr_code']))
                            <div style="display: inline-block; background-color: #ffffff; border: 0.25mm solid #E9B3D9; border-radius: 1.8mm; padding: 0.8mm;">
                                <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 18.5mm; height: 18.5mm; display: block;">
                            </div>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Pink & Purple Wave --}}
    <tr>
        <td style="height: 5.2mm; padding: 0; font-size: 0; line-height: 0; background: #FDF4FA url('data:image/svg+xml;base64,{{ $footerSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
