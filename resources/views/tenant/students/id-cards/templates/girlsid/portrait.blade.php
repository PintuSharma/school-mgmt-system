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
  <g fill="#F4A9D8" opacity="0.45">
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
  <g transform="translate(22,36)" stroke="#ffffff" stroke-width="1.8" fill="none">
    <path d="M0,2 C6,0 12,1 16,4 L16,18 C12,15 6,14 0,16 Z"/>
    <path d="M32,2 C26,0 20,1 16,4 L16,18 C20,15 26,14 32,16 Z"/>
    <line x1="4" y1="7" x2="12" y2="8"/>
    <line x1="4" y1="11" x2="12" y2="12"/>
    <line x1="20" y1="8" x2="28" y2="7"/>
    <line x1="20" y1="12" x2="28" y2="11"/>
  </g>
</svg>
SVG);

    $fallbackCrestSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <circle cx="32" cy="32" r="28" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-dasharray="4 2"/>
  <path d="M18,22 L31,26 L31,44 L18,40 Z M46,22 L33,26 L33,44 L46,40 Z" fill="#ffffff"/>
</svg>
SVG);

    $calendarSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#7A116B" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>');
    $capSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#7A116B" stroke-width="2"><polygon points="12,3 2,9 12,15 22,9"/><path d="M6,11.5 L6,17 C6,19 9,20.5 12,20.5 C15,20.5 18,19 18,17 L18,11.5"/></svg>');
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
                    <td colspan="2" style="text-align: center; padding-top: 0.65mm;">
                        <div style="font-size: 1.5mm; color: #FCE7F3; line-height: 1.15;">
                            {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 34), $card['school_contact'] ?? null])->filter()->join(' • ') }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Photo + Pink Pills + Name + Details + Principal Signature --}}
    <tr>
        <td style="height: 63.5mm; vertical-align: top; padding: 0.6mm 2.8mm 0.4mm;">
            {{-- Photo & Pills Row --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 19.5mm; vertical-align: top;">
                        <div style="width: 18.2mm; height: 21.8mm; border-radius: 1.8mm; border: 0.45mm solid #E9B3D9; background-color: #ffffff; overflow: hidden; text-align: center;">
                            @if(!empty($card['student_photo_path']))
                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 18.2mm; height: 21.8mm; border-radius: 1.5mm; display: block;">
                            @else
                                <div style="padding-top: 9.5mm; font-size: 1.5mm; font-weight: bold; color: #7A116B; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                            @endif
                        </div>
                    </td>
                    <td style="vertical-align: middle; padding-left: 2mm;">
                        @if(!empty($card['session'] ?? $card['academic_session']))
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 1.4mm;">
                                <tr>
                                    <td style="background-color: #F9DDF0; border: 0.25mm solid #E9B3D9; color: #5B0B6A; font-size: 1.82mm; font-weight: bold; text-align: center; padding: 0.8mm 1mm; border-radius: 2.4mm;">
                                        <img src="data:image/svg+xml;base64,{{ $calendarSvg }}" alt="" style="width: 2.4mm; height: 2.4mm; vertical-align: middle;"> {{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}
                                    </td>
                                </tr>
                            </table>
                        @endif
                        @if(!empty($card['class_name']))
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="background-color: #F9DDF0; border: 0.25mm solid #E9B3D9; color: #5B0B6A; font-size: 1.82mm; font-weight: bold; text-align: center; padding: 0.8mm 1mm; border-radius: 2.4mm;">
                                        <img src="data:image/svg+xml;base64,{{ $capSvg }}" alt="" style="width: 2.5mm; height: 2.5mm; vertical-align: middle;"> {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
                                    </td>
                                </tr>
                            </table>
                        @endif
                    </td>
                </tr>
            </table>

            {{-- Student Name --}}
            <div style="font-size: 3.05mm; font-weight: bold; color: #5B0B6A; line-height: 1.1; margin: 1.2mm 0 1mm;">
                {{ $card['name'] }}
            </div>

            {{-- Student Details --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                @if(!empty($card['father_name']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['father_name'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['father_name'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['mother_name']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['mother_name'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['mother_name'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['date_of_birth']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                    </tr>
                @endif
                @if(!empty($card['admission_number']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['admission_number'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['admission_number'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['roll_number']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['roll_number'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['roll_number'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['student_nic_code']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['student_nic_code'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['apaar_id']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['apaar_id'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['contact_number']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: #5B0B6A; padding: 0.33mm 0;">{{ $card['labels']['contact_number'] }}</td>
                        <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: #9A137E; padding: 0.33mm 0;">:</td>
                        <td style="font-size: 1.7mm; font-weight: bold; color: #1F122B; padding: 0.33mm 0;">{{ $card['contact_number'] }}</td>
                    </tr>
                @endif
            </table>

            {{-- Principal Signature Bottom Right --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 1.2mm;">
                <tr>
                    <td style="text-align: right; vertical-align: bottom;">
                        @if(!empty($card['principal_signature_path']))
                            <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 4.4mm; max-width: 16mm; display: inline-block;">
                        @endif
                        <div style="font-size: 1.82mm; font-weight: bold; color: #5B0B6A;">
                            {{ $card['labels']['principal'] }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Pink & Purple Wave --}}
    <tr>
        <td style="height: 6.8mm; padding: 0; font-size: 0; line-height: 0; background: #FDF4FA url('data:image/svg+xml;base64,{{ $footerSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
