@include('tenant.students.id-cards.templates.modern-wave._helpers')
@php
    $roundedLogo = mw_rounded_image_uri($card['school_logo_path'] ?? null, 120, 120, 60);
    $roundedPhoto = mw_rounded_image_uri($card['student_photo_path'] ?? null, 224, 271, 22, '#cbd5e1');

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
                        <div style="font-size: 1.48mm; color: #e2e8f0; line-height: 1.15; margin-top: 0.25mm;">
                            {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 44), $card['school_contact'] ?? null])->filter()->join(' • ') }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: 3-Column Body (Photo | Name & Details | Session/Class Pills & Signature) --}}
    <tr>
        <td style="height: 36.6mm; vertical-align: top; padding: 0.8mm 3mm 0.4mm;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    {{-- Left: Rounded Photo --}}
                    <td style="width: 21mm; vertical-align: top; padding-top: 0.6mm;">
                        @if($roundedPhoto)
                            <img src="{{ $roundedPhoto }}" alt="{{ $card['name'] }}" style="width: 19mm; height: 23mm; display: block;">
                        @elseif(!empty($card['student_photo_path']))
                            <div style="width: 19mm; height: 23mm; border-radius: 2mm; border: 0.35mm solid #cbd5e1; background-color: #f1f5f9; overflow: hidden;">
                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 19mm; height: 23mm; display: block;">
                            </div>
                        @else
                            <div style="width: 19mm; height: 23mm; border-radius: 2mm; border: 0.35mm solid #cbd5e1; background-color: #f1f5f9; text-align: center;">
                                <div style="padding-top: 10mm; font-size: 1.5mm; font-weight: bold; color: #64748b; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                            </div>
                        @endif
                    </td>

                    {{-- Middle: Name & Details --}}
                    <td style="vertical-align: top; padding-left: 1.5mm; padding-right: 1.5mm;">
                        <div style="font-size: 2.85mm; font-weight: bold; color: #05336B; line-height: 1.1; margin-bottom: 0.8mm;">
                            {{ $card['name'] }}
                        </div>
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @if(!empty($card['father_name']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['father_name'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['father_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['mother_name']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['mother_name'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['mother_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['date_of_birth']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                                </tr>
                            @endif
                            @if(!empty($card['admission_number']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['admission_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['admission_number'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['roll_number']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['roll_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['roll_number'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['student_nic_code']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['student_nic_code'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['apaar_id']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['apaar_id'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['contact_number']))
                                <tr>
                                    <td style="width: 16.5mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">{{ $card['labels']['contact_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.6mm; font-weight: bold; color: #0f172a; padding: 0.28mm 0;">:</td>
                                    <td style="font-size: 1.6mm; font-weight: bold; color: #1e293b; padding: 0.28mm 0;">{{ $card['contact_number'] }}</td>
                                </tr>
                            @endif
                        </table>
                    </td>

                    {{-- Right: Session & Class Pills + Principal Signature --}}
                    <td style="width: 24mm; vertical-align: top; text-align: right;">
                        @if(!empty($card['session'] ?? $card['academic_session']))
                            <div style="background-color: #BDE4FA; color: #05336B; font-size: 1.75mm; font-weight: bold; text-align: center; padding: 0.75mm 1mm; border-radius: 1.6mm; margin-bottom: 1.2mm; margin-top: 1.2mm;">
                                {{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}
                            </div>
                        @endif
                        @if(!empty($card['class_name']))
                            <div style="background-color: #C9EE7B; color: #05336B; font-size: 1.75mm; font-weight: bold; text-align: center; padding: 0.75mm 1mm; border-radius: 1.6mm; margin-bottom: 7mm;">
                                {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
                            </div>
                        @endif
                        <div style="text-align: center; margin-top: 2mm;">
                            @if(!empty($card['principal_signature_path']))
                                <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 4.5mm; max-width: 16mm; display: inline-block;">
                            @endif
                            <div style="font-size: 1.75mm; font-weight: bold; color: #0f172a;">
                                {{ $card['labels']['principal'] }}
                            </div>
                        </div>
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
