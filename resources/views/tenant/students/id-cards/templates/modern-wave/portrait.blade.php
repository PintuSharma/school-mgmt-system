@include('tenant.students.id-cards.templates.modern-wave._helpers')
@php
    $roundedLogo = mw_rounded_image_uri($card['school_logo_path'] ?? null, 120, 120, 60);
    $roundedPhoto = mw_rounded_image_uri($card['student_photo_path'] ?? null, 215, 258, 22, '#cbd5e1');

    $headerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 155" preserveAspectRatio="none">
  <rect width="540" height="155" fill="#ffffff"/>
  <path d="M0,0 L540,0 L540,122 L496,155 L468,155 L506,120 C350,128 165,112 0,148 Z" fill="#05336B"/>
  <polygon points="498,155 540,104 540,126 516,155" fill="#8CD81C"/>
  <path d="M0,146 C95,114 235,116 390,124 C455,127 500,124 540,114 L540,155 L0,155 Z" fill="#ffffff"/>
  <polygon points="484,155 540,104 540,128 512,155" fill="#8CD81C"/>
</svg>
SVG);

    $footerSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 60" preserveAspectRatio="none">
  <rect width="540" height="60" fill="#ffffff"/>
  <path d="M0,8 C42,24 72,42 98,52 L195,52 L0,52 Z" fill="#0A91E8"/>
  <path d="M88,36 C125,44 162,50 205,52 L540,52 L540,42 L115,42 Z" fill="#8CD81C"/>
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
@endphp

<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #ffffff;">
    {{-- Row 1: Deep Navy Header with White Divider & Green Corner Accent --}}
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
                    <td colspan="2" style="text-align: center; padding-top: 0.7mm;">
                        <div style="font-size: 1.55mm; color: #e2e8f0; line-height: 1.15;">
                            {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 34), $card['school_contact'] ?? null])->filter()->join(' • ') }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Photo + Session/Class Pills + Name + Details + Principal Signature --}}
    <tr>
        <td style="height: 64.3mm; vertical-align: top; padding: 0.6mm 2.8mm 0.4mm;">
            {{-- Photo & Pills Row --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 19.5mm; vertical-align: top;">
                        @if($roundedPhoto)
                            <img src="{{ $roundedPhoto }}" alt="{{ $card['name'] }}" style="width: 18.2mm; height: 21.8mm; display: block;">
                        @elseif(!empty($card['student_photo_path']))
                            <div style="width: 18.2mm; height: 21.8mm; border-radius: 2mm; border: 0.35mm solid #cbd5e1; background-color: #f1f5f9; overflow: hidden;">
                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 18.2mm; height: 21.8mm; display: block;">
                            </div>
                        @else
                            <div style="width: 18.2mm; height: 21.8mm; border-radius: 2mm; border: 0.35mm solid #cbd5e1; background-color: #f1f5f9; text-align: center;">
                                <div style="padding-top: 9.5mm; font-size: 1.5mm; font-weight: bold; color: #64748b; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                            </div>
                        @endif
                    </td>
                    <td style="vertical-align: middle; padding-left: 2.2mm;">
                        @if(!empty($card['session'] ?? $card['academic_session']))
                            <div style="background-color: #BDE4FA; color: #05336B; font-size: 1.85mm; font-weight: bold; text-align: center; padding: 0.9mm 1.2mm; border-radius: 1.8mm; margin-bottom: 1.4mm;">
                                {{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}
                            </div>
                        @endif
                        @if(!empty($card['class_name']))
                            <div style="background-color: #C9EE7B; color: #05336B; font-size: 1.85mm; font-weight: bold; text-align: center; padding: 0.9mm 1.2mm; border-radius: 1.8mm;">
                                {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
                            </div>
                        @endif
                    </td>
                </tr>
            </table>

            {{-- Student Name --}}
            <div style="font-size: 3.1mm; font-weight: bold; color: #05336B; line-height: 1.1; margin: 1.2mm 0 1mm;">
                {{ $card['name'] }}
            </div>

            {{-- Student Details --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                @if(!empty($card['father_name']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['father_name'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['father_name'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['mother_name']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['mother_name'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['mother_name'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['date_of_birth']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                    </tr>
                @endif
                @if(!empty($card['admission_number']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['admission_number'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['admission_number'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['roll_number']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['roll_number'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['roll_number'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['student_nic_code']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['student_nic_code'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['apaar_id']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['apaar_id'] }}</td>
                    </tr>
                @endif
                @if(!empty($card['contact_number']))
                    <tr>
                        <td style="width: 18mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">{{ $card['labels']['contact_number'] }}</td>
                        <td style="width: 2mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.34mm 0;">:</td>
                        <td style="font-size: 1.72mm; font-weight: bold; color: #1e293b; padding: 0.34mm 0;">{{ $card['contact_number'] }}</td>
                    </tr>
                @endif
            </table>

            {{-- Principal Signature Bottom Right --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 1.4mm;">
                <tr>
                    <td style="text-align: right; vertical-align: bottom;">
                        @if(!empty($card['principal_signature_path']))
                            <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 4.5mm; max-width: 16mm; display: inline-block;">
                        @endif
                        <div style="font-size: 1.85mm; font-weight: bold; color: #0f172a;">
                            {{ $card['labels']['principal'] }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Sky-Blue & Lime-Green Wave Bar --}}
    <tr>
        <td style="height: 6mm; padding: 0; font-size: 0; line-height: 0; background: #ffffff url('data:image/svg+xml;base64,{{ $footerSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
