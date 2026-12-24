@include('tenant.students.id-cards.templates.modern-wave._helpers')
@php
    $isLandscape = ($layoutMode ?? 'portrait') === 'landscape';
    $primary = $primary ?? '#0755a5';
    $secondary = $secondary ?? '#2389dc';
    $accent = $accent ?? '#f9bd31';
    $light = $light ?? '#eaf5ff';
    $templateKey = $card['template_key'] ?? 'royal-blue';
    $isFloral = in_array($templateKey, ['purple', 'forest-green'], true);

    $roundedLogo = mw_rounded_image_uri($card['school_logo_path'] ?? null, 120, 120, 60);
    $roundedPhoto = mw_rounded_image_uri($card['student_photo_path'] ?? null, 200, 200, 100, $secondary, true);

    $hdrW = $isLandscape ? '86mm' : '54mm';
    $hdrH = $isLandscape ? '12.6mm' : '18mm';
    $frontHeaderSvg = base64_encode(<<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="{$hdrW}" height="{$hdrH}" viewBox="0 0 540 175" preserveAspectRatio="none">
  <rect width="540" height="175" fill="#ffffff"/>
  <rect width="540" height="145" fill="{$primary}"/>
  <path d="M-30,118 C110,82 320,76 570,98 L570,152 L-30,162 Z" fill="{$secondary}"/>
  <path d="M180,145 C315,126 435,112 560,110 L560,150 L180,155 Z" fill="{$accent}"/>
  <path d="M-20,162 C145,124 395,124 560,162 L560,175 L-20,175 Z" fill="#ffffff"/>
</svg>
SVG);

    $ftrH = $isLandscape ? '5mm' : '5.5mm';
    $bottomWaveSvg = base64_encode(<<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="{$hdrW}" height="{$ftrH}" viewBox="0 0 540 50" preserveAspectRatio="none">
  <rect width="540" height="50" fill="{$light}"/>
  <path d="M-20,24 C140,4 390,4 560,24 L560,50 L-20,50 Z" fill="{$secondary}"/>
  <polygon points="0,38 165,16 540,38 540,50 0,50" fill="{$accent}"/>
  <path d="M-10,36 C170,28 370,28 550,36 L550,50 L-10,50 Z" fill="{$primary}"/>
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

    // Decorative art on right side of body matching .front-art in student-id-card-templates.html
    $floralColor = $templateKey === 'purple' ? '#c66bda' : '#4aab43';
    $campusArtDataUri = ! $isFloral ? mw_left_arch_image_uri(public_path('images/id-cards/campus-art.jpg'), 210, 160) : null;
    $frontArtUri = $campusArtDataUri ?: ('data:image/svg+xml;base64,'.base64_encode(<<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="16mm" height="14mm" viewBox="0 0 120 100">
  <g fill="{$floralColor}" opacity="0.25">
    <path d="M62,18 C82,4 104,12 102,32 C88,42 68,36 62,18 Z"/>
    <path d="M40,42 C60,28 84,36 82,56 C68,66 48,60 40,42 Z"/>
    <path d="M74,50 C92,38 112,46 110,64 C96,74 78,68 74,50 Z"/>
  </g>
</svg>
SVG));

    $pinSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ef4444"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>');
    $phoneWhiteSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ffffff"><path d="M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z"/></svg>');
    $userIconSvg = base64_encode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='{$primary}'><circle cx='12' cy='8' r='4'/><path d='M4 20c0-4 3.6-6 8-6s8 2 8 6z'/></svg>");
    $calIconSvg = base64_encode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='{$primary}' stroke-width='2'><rect x='3' y='4' width='18' height='17' rx='2'/><line x1='3' y1='10' x2='21' y2='10'/></svg>");
    $idIconSvg = base64_encode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='{$primary}' stroke-width='2'><rect x='2' y='5' width='20' height='14' rx='2'/><line x1='7' y1='10' x2='17' y2='10'/><line x1='7' y1='14' x2='14' y2='14'/></svg>");
    $phoneIconSvg = base64_encode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='{$primary}'><path d='M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 011 1V20a1 1 0 01-1 1C10.61 21 3 13.39 3 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.46.57 3.58a1 1 0 01-.25 1.01l-2.2 2.2z'/></svg>");
@endphp

@if($isLandscape)
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
        {{-- Row 1: Layered Curved Header --}}
        <tr>
            <td style="height: 12.6mm; padding: 1mm 3mm 1.8mm; vertical-align: middle; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $frontHeaderSvg }}'); background-repeat: no-repeat; background-position: center top; background-size: 100% 100%; background-image-resize: 6;">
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
                                @if(!empty($card['school_address']))
                                    <img src="data:image/svg+xml;base64,{{ $pinSvg }}" alt="" style="width: 1.8mm; height: 1.8mm; vertical-align: middle;"> {{ \Illuminate\Support\Str::limit($card['school_address'], 42) }}
                                @endif
                                @if(!empty($card['school_contact']))
                                    &nbsp; <img src="data:image/svg+xml;base64,{{ $phoneWhiteSvg }}" alt="" style="width: 1.7mm; height: 1.7mm; vertical-align: middle;"> {{ $card['school_contact'] }}
                                @endif
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 2: 3-Column Body with Soft Diagonal Gradient --}}
        <tr>
            <td style="height: 36mm; vertical-align: top; padding: 0.8mm 3mm 0.4mm; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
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

                        <td style="vertical-align: top; padding-right: 1.5mm;">
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                @if(!empty($card['father_name']))
                                    <tr>
                                        <td style="width: 2.8mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $userIconSvg }}" alt="" style="width: 1.9mm; height: 1.9mm;"></td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['father_name'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['father_name'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['mother_name']))
                                    <tr>
                                        <td style="width: 2.8mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $userIconSvg }}" alt="" style="width: 1.9mm; height: 1.9mm;"></td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['mother_name'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['mother_name'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['date_of_birth']))
                                    <tr>
                                        <td style="width: 2.8mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $calIconSvg }}" alt="" style="width: 1.9mm; height: 1.9mm;"></td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                                    </tr>
                                @endif
                                @if(!empty($card['admission_number']))
                                    <tr>
                                        <td style="width: 2.8mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 1.9mm; height: 1.9mm;"></td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['admission_number'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['admission_number'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['roll_number']))
                                    <tr>
                                        <td style="width: 2.8mm; font-size: 1.6mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">#</td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['roll_number'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['roll_number'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['student_nic_code']))
                                    <tr>
                                        <td style="width: 2.8mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 1.9mm; height: 1.9mm;"></td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['student_nic_code'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['apaar_id']))
                                    <tr>
                                        <td style="width: 2.8mm; font-size: 1.55mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">&#8599;</td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['apaar_id'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['contact_number']))
                                    <tr>
                                        <td style="width: 2.8mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $phoneIconSvg }}" alt="" style="width: 1.9mm; height: 1.9mm;"></td>
                                        <td style="width: 15.5mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['contact_number'] }}</td>
                                        <td style="width: 1.6mm; font-size: 1.58mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                                        <td style="font-size: 1.58mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['contact_number'] }}</td>
                                    </tr>
                                @endif
                            </table>
                        </td>

                        <td style="width: 23mm; vertical-align: top; text-align: center;">
                            @if(!empty($card['session'] ?? $card['academic_session']))
                                <div style="background-color: {{ $light }}; color: {{ $primary }}; border: 0.2mm solid rgba(0,0,0,0.06); font-size: 1.62mm; font-weight: bold; padding: 0.7mm 1mm; border-radius: 2.5mm; margin-bottom: 1.1mm; margin-top: 0.8mm;">
                                    {{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}
                                </div>
                            @endif
                            @if(!empty($card['class_name']))
                                <div style="background-color: {{ $accent }}; color: #263142; font-size: 1.62mm; font-weight: bold; padding: 0.7mm 1mm; border-radius: 2.5mm; margin-bottom: 5mm;">
                                    &#9670; {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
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
            <td style="height: 5mm; padding: 0; font-size: 0; line-height: 0; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}'); background-repeat: no-repeat; background-position: center bottom; background-size: 100% 100%; background-image-resize: 6;">&nbsp;</td>
        </tr>
    </table>
@else
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
        {{-- Row 1: Layered Curved Header --}}
        <tr>
            <td style="height: 18mm; padding: 1.6mm 2.6mm 2.4mm; vertical-align: middle; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $frontHeaderSvg }}'); background-repeat: no-repeat; background-position: center top; background-size: 100% 100%; background-image-resize: 6;">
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
                            <div style="font-size: 2.18mm; font-weight: bold; color: #ffffff; line-height: 1.15; text-transform: uppercase;">
                                {{ $card['school_name'] }}
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" style="text-align: left; padding-top: 1.1mm; padding-left: 0.6mm;">
                            @if(!empty($card['school_address']))
                                <div style="font-size: 1.48mm; color: #ffffff; font-weight: bold; line-height: 1.2;">
                                    <img src="data:image/svg+xml;base64,{{ $pinSvg }}" alt="" style="width: 1.9mm; height: 1.9mm; vertical-align: middle;"> {{ \Illuminate\Support\Str::limit($card['school_address'], 38) }}
                                </div>
                            @endif
                            @if(!empty($card['school_contact']))
                                <div style="font-size: 1.48mm; color: #ffffff; font-weight: bold; line-height: 1.2; margin-top: 0.25mm;">
                                    <img src="data:image/svg+xml;base64,{{ $phoneWhiteSvg }}" alt="" style="width: 1.8mm; height: 1.8mm; vertical-align: middle;"> {{ $card['school_contact'] }}
                                </div>
                            @endif
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 2: Gradient Card Body (Photo + Decorative Art + Name + Badges + Details + Signature) --}}
        <tr>
            <td style="height: 62mm; vertical-align: top; padding: 0.3mm 2.8mm 0.4mm; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
                {{-- Top Photo Row with Right-Side Decorative Art --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 0.8mm;">
                    <tr>
                        <td style="width: 15mm; vertical-align: top;">&nbsp;</td>
                        <td style="text-align: center; vertical-align: middle;">
                            @if($roundedPhoto)
                                <img src="{{ $roundedPhoto }}" alt="{{ $card['name'] }}" style="width: 17.5mm; height: 17.5mm; display: block; margin: 0 auto;">
                            @else
                                <div style="width: 17.5mm; height: 17.5mm; border-radius: 50%; border: 0.6mm solid {{ $secondary }}; background: #ffffff; text-align: center; margin: 0 auto;">
                                    <div style="padding-top: 7mm; font-size: 1.45mm; font-weight: bold; color: {{ $primary }}; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                                </div>
                            @endif
                        </td>
                        <td style="width: 15.5mm; vertical-align: top; text-align: right; padding: 0;">
                            <img src="{{ $frontArtUri }}" alt="" style="width: 15.5mm; height: 12mm; display: block; margin-left: auto;">
                        </td>
                    </tr>
                </table>

                {{-- Centered Student Name --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 0.9mm;">
                    <tr>
                        <td style="text-align: center; font-size: 2.9mm; font-weight: bold; color: {{ $primary }}; line-height: 1.1;">
                            {{ $card['name'] }}
                        </td>
                    </tr>
                </table>

                {{-- Session & Class Pills --}}
                @if(!empty($card['session'] ?? $card['academic_session']) || !empty($card['class_name']))
                    <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 1.2mm;">
                        <tr>
                            @if(!empty($card['session'] ?? $card['academic_session']))
                                <td style="padding-right: 1mm;">
                                    <div style="background-color: {{ $light }}; color: {{ $primary }}; border: 0.2mm solid rgba(0,0,0,0.06); font-size: 1.62mm; font-weight: bold; padding: 0.65mm 1.6mm; border-radius: 2.5mm; white-space: nowrap;">
                                        <img src="data:image/svg+xml;base64,{{ $calIconSvg }}" alt="" style="width: 1.9mm; height: 1.9mm; vertical-align: middle;"> {{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}
                                    </div>
                                </td>
                            @endif
                            @if(!empty($card['class_name']))
                                <td style="padding-left: 1mm;">
                                    <div style="background-color: {{ $accent }}; color: #263142; font-size: 1.62mm; font-weight: bold; padding: 0.65mm 1.6mm; border-radius: 2.5mm; white-space: nowrap;">
                                        &#9670; {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
                                    </div>
                                </td>
                            @endif
                        </tr>
                    </table>
                @endif

                {{-- Student Details with Primary Icons --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    @if(!empty($card['father_name']))
                        <tr>
                            <td style="width: 3mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $userIconSvg }}" alt="" style="width: 2mm; height: 2mm;"></td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['father_name'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['father_name'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['mother_name']))
                        <tr>
                            <td style="width: 3mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $userIconSvg }}" alt="" style="width: 2mm; height: 2mm;"></td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['mother_name'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['mother_name'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['date_of_birth']))
                        <tr>
                            <td style="width: 3mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $calIconSvg }}" alt="" style="width: 2mm; height: 2mm;"></td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                        </tr>
                    @endif
                    @if(!empty($card['admission_number']))
                        <tr>
                            <td style="width: 3mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 2mm; height: 2mm;"></td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['admission_number'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['admission_number'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['roll_number']))
                        <tr>
                            <td style="width: 3mm; font-size: 1.75mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">#</td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['roll_number'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['roll_number'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['student_nic_code']))
                        <tr>
                            <td style="width: 3mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 2mm; height: 2mm;"></td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['student_nic_code'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['student_nic_code'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['apaar_id']))
                        <tr>
                            <td style="width: 3mm; font-size: 1.65mm; font-weight: bold; color: {{ $primary }}; padding: 0.28mm 0;">&#8599;</td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['apaar_id'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['apaar_id'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['contact_number']))
                        <tr>
                            <td style="width: 3mm; padding: 0.28mm 0;"><img src="data:image/svg+xml;base64,{{ $phoneIconSvg }}" alt="" style="width: 2mm; height: 2mm;"></td>
                            <td style="width: 16.5mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">{{ $card['labels']['contact_number'] }}</td>
                            <td style="width: 1.8mm; font-size: 1.68mm; font-weight: bold; color: #202938; padding: 0.28mm 0;">:</td>
                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; padding: 0.28mm 0;">{{ $card['contact_number'] }}</td>
                        </tr>
                    @endif
                </table>

                {{-- Principal Signature Bottom Right --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 1.4mm;">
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
            <td style="height: 5.5mm; padding: 0; font-size: 0; line-height: 0; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}'); background-repeat: no-repeat; background-position: center bottom; background-size: 100% 100%; background-image-resize: 6;">&nbsp;</td>
        </tr>
    </table>
@endif
