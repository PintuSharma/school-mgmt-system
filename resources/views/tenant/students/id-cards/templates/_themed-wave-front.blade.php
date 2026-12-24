@include('tenant.students.id-cards.templates.modern-wave._helpers')
@php
    $isLandscape = ($layoutMode ?? 'portrait') === 'landscape';
    $primary = $primary ?? '#0755a5';
    $secondary = $secondary ?? '#2389dc';
    $accent = $accent ?? '#f9bd31';
    $light = $light ?? '#eaf5ff';

    $roundedLogo = mw_rounded_image_uri($card['school_logo_path'] ?? null, 120, 120, 60);
    $roundedPhoto = mw_rounded_image_uri($card['student_photo_path'] ?? null, 200, 200, 100, $secondary);

    $frontHeaderSvg = base64_encode(<<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 165" preserveAspectRatio="none">
  <rect width="540" height="165" fill="{$light}"/>
  <rect width="540" height="130" fill="{$primary}"/>
  <path d="M-30,108 C120,54 340,62 570,115 L570,165 L-30,165 Z" fill="{$secondary}"/>
  <path d="M-20,126 C150,92 360,96 560,136 L560,165 L-20,165 Z" fill="{$accent}"/>
  <path d="M-20,146 C140,108 390,108 560,146 L560,165 L-20,165 Z" fill="#ffffff"/>
</svg>
SVG);

    $bottomWaveSvg = base64_encode(<<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 52" preserveAspectRatio="none">
  <rect width="540" height="52" fill="{$light}"/>
  <path d="M-20,24 C140,4 390,4 560,24 L560,52 L-20,52 Z" fill="{$secondary}"/>
  <polygon points="0,38 165,18 540,38 540,52 0,52" fill="{$accent}"/>
  <rect x="0" y="34" width="540" height="18" fill="{$primary}"/>
</svg>
SVG);

    $fallbackCrestSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
  <circle cx="32" cy="32" r="29" stroke="rgba(255,255,255,0.85)" stroke-width="2"/>
  <path d="M12 22 Q22 16 32 23 Q42 16 52 22 V44 Q42 38 32 45 Q22 38 12 44 Z"/>
  <path d="M32 23 V45 M18 26 Q24 24 28 28 M46 26 Q40 24 36 28"/>
  <path d="M32 10 V17 M27 14 L32 9 L37 14"/>
</svg>
SVG);
@endphp

@if($isLandscape)
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $light }};">
        {{-- Row 1: Layered Curved Header --}}
        <tr>
            <td style="height: 12.2mm; padding: 1mm 3mm 1.8mm; vertical-align: middle; background: {{ $light }} url('data:image/svg+xml;base64,{{ $frontHeaderSvg }}') no-repeat center top; background-size: 100% 100%;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="width: 9mm; vertical-align: middle; text-align: center; padding-right: 1.6mm; border-right: 0.45mm solid {{ $accent }};">
                            @if($roundedLogo)
                                <img src="{{ $roundedLogo }}" alt="Logo" style="width: 7.4mm; height: 7.4mm; display: block; margin: 0 auto;">
                            @elseif(!empty($card['school_logo_path']))
                                <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 7.4mm; height: 7.4mm; border-radius: 50%; background: #ffffff; display: block; margin: 0 auto;">
                            @else
                                <img src="data:image/svg+xml;base64,{{ $fallbackCrestSvg }}" alt="Crest" style="width: 7.4mm; height: 7.4mm; display: block; margin: 0 auto;">
                            @endif
                        </td>
                        <td style="vertical-align: middle; padding-left: 2mm;">
                            <div style="font-size: 2.25mm; font-weight: bold; color: #ffffff; line-height: 1.1; text-transform: uppercase;">
                                {{ $card['school_name'] }}
                            </div>
                            <div style="font-size: 1.42mm; color: #f8fafc; line-height: 1.15; margin-top: 0.25mm;">
                                {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 44), $card['school_contact'] ?? null])->filter()->join(' • ') }}
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 2: 3-Column Body --}}
        <tr>
            <td style="height: 36.4mm; vertical-align: top; padding: 0.8mm 3mm 0.4mm; background-color: #ffffff;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        {{-- Left: Circular Photo & Name --}}
                        <td style="width: 23mm; vertical-align: top; text-align: center; padding-right: 1.5mm;">
                            @if($roundedPhoto)
                                <img src="{{ $roundedPhoto }}" alt="{{ $card['name'] }}" style="width: 18.5mm; height: 18.5mm; display: block; margin: 0.6mm auto 0.9mm;">
                            @else
                                <div style="width: 18.5mm; height: 18.5mm; border-radius: 50%; border: 0.6mm solid {{ $secondary }}; background: #ffffff; margin: 0.6mm auto 0.9mm; text-align: center;">
                                    <div style="padding-top: 7.5mm; font-size: 1.45mm; font-weight: bold; color: {{ $primary }}; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                                </div>
                            @endif
                            <div style="font-size: 2.35mm; font-weight: bold; color: {{ $primary }}; line-height: 1.1;">
                                {{ $card['name'] }}
                            </div>
                        </td>

                        {{-- Middle: Details --}}
                        <td style="vertical-align: top; padding-right: 1.5mm;">
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                @if(!empty($card['father_name']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['father_name'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['father_name'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['mother_name']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['mother_name'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['mother_name'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['date_of_birth']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                                    </tr>
                                @endif
                                @if(!empty($card['admission_number']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['admission_number'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['admission_number'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['roll_number']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['roll_number'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['roll_number'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['student_nic_code']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['student_nic_code'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['apaar_id']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['apaar_id'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['contact_number']))
                                    <tr>
                                        <td style="width: 16.5mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">{{ $card['labels']['contact_number'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['contact_number'] }}</td>
                                    </tr>
                                @endif
                            </table>
                        </td>

                        {{-- Right: Badges + Principal Signature --}}
                        <td style="width: 23mm; vertical-align: top; text-align: center;">
                            @if(!empty($card['session'] ?? $card['academic_session']))
                                <div style="background-color: {{ $light }}; color: {{ $primary }}; border: 0.2mm solid rgba(0,0,0,0.08); font-size: 1.62mm; font-weight: bold; padding: 0.7mm 1mm; border-radius: 2.5mm; margin-bottom: 1.1mm; margin-top: 0.8mm;">
                                    {{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}
                                </div>
                            @endif
                            @if(!empty($card['class_name']))
                                <div style="background-color: {{ $accent }}; color: #263142; font-size: 1.62mm; font-weight: bold; padding: 0.7mm 1mm; border-radius: 2.5mm; margin-bottom: 5mm;">
                                    {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
                                </div>
                            @endif
                            <div style="margin-top: 2mm;">
                                @if(!empty($card['principal_signature_path']))
                                    <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 4.2mm; max-width: 15mm; display: block; margin: 0 auto;">
                                @endif
                                <div style="border-top: 0.25mm solid {{ $primary }}; width: 16mm; margin: 0.4mm auto 0.25mm;"></div>
                                <div style="font-size: 1.65mm; font-weight: bold; color: {{ $primary }};">
                                    {{ $card['labels']['principal'] }}
                                </div>
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 3: Layered Bottom Wave --}}
        <tr>
            <td style="height: 5mm; padding: 0; font-size: 0; line-height: 0; background: {{ $light }} url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
        </tr>
    </table>
@else
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $light }};">
        {{-- Row 1: Layered Curved Header --}}
        <tr>
            <td style="height: 16mm; padding: 1.4mm 2.6mm 2.4mm; vertical-align: middle; background: #ffffff url('data:image/svg+xml;base64,{{ $frontHeaderSvg }}') no-repeat center top; background-size: 100% 100%;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="width: 9.2mm; vertical-align: middle; text-align: center; padding-right: 1.5mm; border-right: 0.45mm solid {{ $accent }};">
                            @if($roundedLogo)
                                <img src="{{ $roundedLogo }}" alt="Logo" style="width: 7.8mm; height: 7.8mm; display: block; margin: 0 auto;">
                            @elseif(!empty($card['school_logo_path']))
                                <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 7.8mm; height: 7.8mm; border-radius: 50%; background: #ffffff; display: block; margin: 0 auto;">
                            @else
                                <img src="data:image/svg+xml;base64,{{ $fallbackCrestSvg }}" alt="Crest" style="width: 7.8mm; height: 7.8mm; display: block; margin: 0 auto;">
                            @endif
                        </td>
                        <td style="vertical-align: middle; padding-left: 1.8mm;">
                            <div style="font-size: 2.2mm; font-weight: bold; color: #ffffff; line-height: 1.12; text-transform: uppercase;">
                                {{ $card['school_name'] }}
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" style="text-align: left; padding-top: 0.65mm; padding-left: 0.6mm;">
                            <div style="font-size: 1.45mm; color: #f8fafc; line-height: 1.15;">
                                {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 34), $card['school_contact'] ?? null])->filter()->join(' • ') }}
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 2: Circular Photo + Name + Badges + Details + Signature --}}
        <tr>
            <td style="height: 64mm; vertical-align: top; padding: 0.4mm 2.8mm 0.4mm; background-color: #ffffff;">
                {{-- Circular Photo --}}
                <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 1mm;">
                    <tr>
                        <td style="text-align: center;">
                            @if($roundedPhoto)
                                <img src="{{ $roundedPhoto }}" alt="{{ $card['name'] }}" style="width: 17.5mm; height: 17.5mm; display: block; margin: 0 auto;">
                            @else
                                <div style="width: 17.5mm; height: 17.5mm; border-radius: 50%; border: 0.6mm solid {{ $secondary }}; background: {{ $light }}; text-align: center;">
                                    <div style="padding-top: 7mm; font-size: 1.45mm; font-weight: bold; color: {{ $primary }}; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                                </div>
                            @endif
                        </td>
                    </tr>
                </table>

                {{-- Centered Student Name --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 1mm;">
                    <tr>
                        <td style="text-align: center; font-size: 2.9mm; font-weight: bold; color: {{ $primary }}; line-height: 1.1;">
                            {{ $card['name'] }}
                        </td>
                    </tr>
                </table>

                {{-- Session & Class Pills --}}
                @if(!empty($card['session'] ?? $card['academic_session']) || !empty($card['class_name']))
                    <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 1.3mm;">
                        <tr>
                            @if(!empty($card['session'] ?? $card['academic_session']))
                                <td style="padding-right: 1mm;">
                                    <div style="background-color: {{ $light }}; color: {{ $primary }}; border: 0.2mm solid rgba(0,0,0,0.06); font-size: 1.65mm; font-weight: bold; padding: 0.65mm 1.6mm; border-radius: 2.5mm; white-space: nowrap;">
                                        {{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}
                                    </div>
                                </td>
                            @endif
                            @if(!empty($card['class_name']))
                                <td style="padding-left: 1mm;">
                                    <div style="background-color: {{ $accent }}; color: #263142; font-size: 1.65mm; font-weight: bold; padding: 0.65mm 1.6mm; border-radius: 2.5mm; white-space: nowrap;">
                                        {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
                                    </div>
                                </td>
                            @endif
                        </tr>
                    </table>
                @endif

                {{-- Student Details --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    @if(!empty($card['father_name']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['father_name'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['father_name'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['mother_name']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['mother_name'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['mother_name'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['date_of_birth']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                        </tr>
                    @endif
                    @if(!empty($card['admission_number']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['admission_number'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['admission_number'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['roll_number']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['roll_number'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['roll_number'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['student_nic_code']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['student_nic_code'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['apaar_id']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['apaar_id'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['contact_number']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">{{ $card['labels']['contact_number'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.7mm; font-weight: bold; color: {{ $primary }}; padding: 0.32mm 0;">:</td>
                            <td style="font-size: 1.7mm; font-weight: bold; color: #111827; padding: 0.32mm 0;">{{ $card['contact_number'] }}</td>
                        </tr>
                    @endif
                </table>

                {{-- Principal Signature Bottom Right --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 1.6mm;">
                    <tr>
                        <td style="text-align: right; vertical-align: bottom;">
                            @if(!empty($card['principal_signature_path']))
                                <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 4.3mm; max-width: 16mm; display: inline-block;">
                            @endif
                            <div style="border-top: 0.25mm solid {{ $primary }}; width: 16mm; margin: 0.3mm 0 0.2mm auto;"></div>
                            <div style="font-size: 1.78mm; font-weight: bold; color: {{ $primary }};">
                                {{ $card['labels']['principal'] }}
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 3: Layered Bottom Wave --}}
        <tr>
            <td style="height: 5.5mm; padding: 0; font-size: 0; line-height: 0; background: {{ $light }} url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
        </tr>
    </table>
@endif
