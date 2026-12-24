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
  <g fill="#F4A9D8" opacity="0.45">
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
  <g transform="translate(24,25)" stroke="#ffffff" stroke-width="1.6" fill="none">
    <path d="M0,2 C5,0 10,1 13,4 L13,15 C10,12 5,11 0,13 Z"/>
    <path d="M26,2 C21,0 16,1 13,4 L13,15 C16,12 21,11 26,13 Z"/>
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
                            {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 44), $card['school_contact'] ?? null])->filter()->join(' • ') }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: 3-Column Body --}}
    <tr>
        <td style="height: 36.2mm; vertical-align: top; padding: 0.8mm 3mm 0.4mm;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    {{-- Left: Rounded Photo --}}
                    <td style="width: 21mm; vertical-align: top; padding-top: 0.5mm;">
                        <div style="width: 19mm; height: 23mm; border-radius: 1.8mm; border: 0.45mm solid #E9B3D9; background-color: #ffffff; overflow: hidden; text-align: center;">
                            @if(!empty($card['student_photo_path']))
                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 19mm; height: 23mm; border-radius: 1.5mm; display: block;">
                            @else
                                <div style="padding-top: 10mm; font-size: 1.5mm; font-weight: bold; color: #7A116B; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                            @endif
                        </div>
                    </td>

                    {{-- Middle: Name & Details --}}
                    <td style="vertical-align: top; padding-left: 1.5mm; padding-right: 1.5mm;">
                        <div style="font-size: 2.8mm; font-weight: bold; color: #5B0B6A; line-height: 1.1; margin-bottom: 0.75mm;">
                            {{ $card['name'] }}
                        </div>
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @if(!empty($card['father_name']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['father_name'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['father_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['mother_name']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['mother_name'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['mother_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['date_of_birth']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                                </tr>
                            @endif
                            @if(!empty($card['admission_number']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['admission_number'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['admission_number'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['roll_number']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['roll_number'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['roll_number'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['student_nic_code']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['student_nic_code'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['apaar_id']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['apaar_id'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['contact_number']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: #5B0B6A; padding: 0.27mm 0;">{{ $card['labels']['contact_number'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #9A137E; padding: 0.27mm 0;">:</td>
                                    <td style="font-size: 1.58mm; font-weight: bold; color: #1F122B; padding: 0.27mm 0;">{{ $card['contact_number'] }}</td>
                                </tr>
                            @endif
                        </table>
                    </td>

                    {{-- Right: Pink Pills & Principal Signature --}}
                    <td style="width: 24mm; vertical-align: top; text-align: right;">
                        @if(!empty($card['session'] ?? $card['academic_session']))
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 1.2mm; margin-top: 1mm;">
                                <tr>
                                    <td style="background-color: #F9DDF0; border: 0.25mm solid #E9B3D9; color: #5B0B6A; font-size: 1.65mm; font-weight: bold; text-align: center; padding: 0.65mm 0.8mm; border-radius: 2.2mm;">
                                        <img src="data:image/svg+xml;base64,{{ $calendarSvg }}" alt="" style="width: 2.1mm; height: 2.1mm; vertical-align: middle;"> {{ $card['labels']['session'] }}<br>{{ $card['session'] ?? $card['academic_session'] }}
                                    </td>
                                </tr>
                            </table>
                        @endif
                        @if(!empty($card['class_name']))
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 5mm;">
                                <tr>
                                    <td style="background-color: #F9DDF0; border: 0.25mm solid #E9B3D9; color: #5B0B6A; font-size: 1.65mm; font-weight: bold; text-align: center; padding: 0.65mm 0.8mm; border-radius: 2.2mm;">
                                        <img src="data:image/svg+xml;base64,{{ $capSvg }}" alt="" style="width: 2.2mm; height: 2.2mm; vertical-align: middle;"> {{ $card['labels']['class_name'] }}<br>{{ $card['class_name'] }}
                                    </td>
                                </tr>
                            </table>
                        @endif
                        <div style="text-align: center; margin-top: 1.5mm;">
                            @if(!empty($card['principal_signature_path']))
                                <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 4.3mm; max-width: 16mm; display: inline-block;">
                            @endif
                            <div style="font-size: 1.72mm; font-weight: bold; color: #5B0B6A;">
                                {{ $card['labels']['principal'] }}
                            </div>
                        </div>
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
