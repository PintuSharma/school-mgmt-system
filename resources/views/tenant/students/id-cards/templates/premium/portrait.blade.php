@php
    $topWaveSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 120" preserveAspectRatio="none">
  <rect width="540" height="120" fill="#f6f6f3"/>
  <path d="M0,0 L540,0 L540,108 C425,42 300,24 195,28 C110,32 45,56 0,88 Z" fill="#F7B928"/>
  <path d="M0,0 L540,0 L540,68 C430,22 305,12 195,22 C110,30 45,56 0,88 Z" fill="#E59A14"/>
  <path d="M0,0 L540,0 L540,40 C420,12 290,8 175,24 C95,35 40,60 0,88 Z" fill="#16376B"/>
</svg>
SVG);

    $bottomWaveSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 105" preserveAspectRatio="none">
  <rect width="540" height="105" fill="#f6f6f3"/>
  <path d="M0,22 C85,20 175,58 270,84 C365,105 460,92 540,60 L540,105 L0,105 Z" fill="#F7B928"/>
  <path d="M140,105 C185,54 270,38 375,44 C455,48 505,36 540,16 L540,105 Z" fill="#16376B"/>
  <g fill="#4b6b94" opacity="0.6">
    <circle cx="16" cy="54" r="3"/><circle cx="28" cy="54" r="3"/>
    <circle cx="16" cy="66" r="3"/><circle cx="28" cy="66" r="3"/>
    <circle cx="16" cy="78" r="3"/><circle cx="28" cy="78" r="3"/>
    <circle cx="16" cy="90" r="3"/><circle cx="28" cy="90" r="3"/>
  </g>
  <path d="M90,46 L90,62 M82,54 L98,54" stroke="#4b6b94" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
  <circle cx="348" cy="78" r="9" fill="#dbeafe" opacity="0.9"/>
  <circle cx="536" cy="66" r="24" fill="none" stroke="#dbeafe" stroke-width="3" opacity="0.85"/>
</svg>
SVG);

    $ribbonLeftSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 44" preserveAspectRatio="none"><polygon points="0,0 24,0 24,44 0,44 10,22" fill="#16376B"/></svg>');
    $ribbonRightSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 44" preserveAspectRatio="none"><polygon points="0,0 24,0 14,22 24,44 0,44" fill="#16376B"/></svg>');

    $schoolWords = preg_split('/\s+/', trim((string) ($card['school_name'] ?? ''))) ?: [];
    $schoolTitleMain = count($schoolWords) > 2 ? implode(' ', array_slice($schoolWords, 0, 2)) : ($card['school_name'] ?? '');
    $schoolTitleSub = count($schoolWords) > 2 ? implode(' ', array_slice($schoolWords, 2)) : '';
@endphp

<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #f6f6f3;">
    {{-- Row 1: Top Navy & Gold Wave Header with Centered School Logo --}}
    <tr>
        <td style="height: 11.5mm; padding: 0; vertical-align: bottom; text-align: center; background: #f6f6f3 url('data:image/svg+xml;base64,{{ $topWaveSvg }}') no-repeat center top; background-size: 100% 100%;">
            @if(!empty($card['school_logo_path']))
                <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 1.2mm auto 0;">
                    <tr>
                        <td style="width: 9.6mm; height: 9.6mm; border-radius: 50%; border: 0.55mm solid #16376B; background-color: #ffffff; text-align: center; vertical-align: middle; padding: 0.35mm;">
                            <img src="{{ $card['school_logo_path'] }}" alt="School Logo" style="width: 8.6mm; height: 8.6mm; border-radius: 50%; display: block; margin: 0 auto;">
                        </td>
                    </tr>
                </table>
            @endif
        </td>
    </tr>

    {{-- Row 2: School Branding + Circular Photo + White Info Card --}}
    <tr>
        <td style="height: 63.8mm; vertical-align: top; padding: 0 2.8mm;">
            {{-- School Name & Location --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 0.4mm;">
                <tr>
                    <td style="text-align: center;">
                        <div style="font-size: 2.85mm; font-weight: bold; color: #16376B; line-height: 1.08; text-transform: uppercase; letter-spacing: 0.12mm;">
                            {{ $schoolTitleMain }}
                        </div>
                        @if($schoolTitleSub !== '')
                            <div style="font-size: 1.9mm; font-weight: bold; color: #D99315; line-height: 1.12; text-transform: uppercase; margin-top: 0.2mm; letter-spacing: 0.1mm;">
                                {{ $schoolTitleSub }}
                            </div>
                        @endif
                        @if(!empty($card['school_address']))
                            <div style="font-size: 1.58mm; font-weight: bold; color: #16376B; line-height: 1.15; text-transform: uppercase; margin-top: 0.18mm;">
                                {{ \Illuminate\Support\Str::limit($card['school_address'], 42) }}
                            </div>
                        @endif
                    </td>
                </tr>
            </table>

            {{-- Circular Student Photo with Golden Border --}}
            <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 1.1mm auto 0.9mm;">
                <tr>
                    <td style="width: 17.2mm; height: 17.2mm; border-radius: 50%; border: 0.7mm solid #F4B324; background-color: #ffffff; text-align: center; vertical-align: middle; padding: 0;">
                        @if(!empty($card['student_photo_path']))
                            <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 16.2mm; height: 16.2mm; border-radius: 50%; display: block; margin: 0 auto;">
                        @else
                            <span style="font-size: 1.5mm; font-weight: bold; color: #64748b; text-transform: uppercase;">{{ $card['labels']['photo'] }}</span>
                        @endif
                    </td>
                </tr>
            </table>

            {{-- White Rounded Details Card --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #ffffff; border: 0.25mm solid #e2e8f0; border-radius: 2.2mm;">
                <tr>
                    <td style="padding: 1.2mm 2mm 1.4mm; vertical-align: top;">
                        {{-- Swallowtail Navy Ribbon with Student Name --}}
                        <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 0.65mm;">
                            <tr>
                                <td style="width: 2.5mm; height: 4.2mm; padding: 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $ribbonLeftSvg }}" alt="" style="width: 2.5mm; height: 4.2mm; display: block;">
                                </td>
                                <td style="height: 4.2mm; background-color: #16376B; color: #ffffff; font-size: 2.15mm; font-weight: bold; text-transform: uppercase; text-align: center; vertical-align: middle; padding: 0 2.6mm; letter-spacing: 0.1mm;">
                                    {{ $card['name'] }}
                                </td>
                                <td style="width: 2.5mm; height: 4.2mm; padding: 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $ribbonRightSvg }}" alt="" style="width: 2.5mm; height: 4.2mm; display: block;">
                                </td>
                            </tr>
                        </table>

                        {{-- Class Subtitle in Golden Amber --}}
                        @if(!empty($card['class_name']))
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 0.65mm;">
                                <tr>
                                    <td style="text-align: center; font-size: 1.95mm; font-weight: bold; color: #D99315; line-height: 1.1;">
                                        {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}@if(!empty($card['roll_number'])) · {{ $card['labels']['roll_number'] }} {{ $card['roll_number'] }}@endif
                                    </td>
                                </tr>
                            </table>
                        @endif

                        {{-- Student Details Table --}}
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @if(!empty($card['father_name']))
                                <tr>
                                    <td style="width: 17.5mm; font-size: 1.72mm; font-weight: bold; color: #16376B; padding: 0.35mm 0.3mm; vertical-align: top;">{{ $card['labels']['father_name'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #D99315; padding: 0.35mm 0; vertical-align: top;">:</td>
                                    <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.35mm 0; vertical-align: top;">{{ $card['father_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['mother_name']))
                                <tr>
                                    <td style="width: 17.5mm; font-size: 1.72mm; font-weight: bold; color: #16376B; padding: 0.35mm 0.3mm; vertical-align: top;">{{ $card['labels']['mother_name'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #D99315; padding: 0.35mm 0; vertical-align: top;">:</td>
                                    <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.35mm 0; vertical-align: top;">{{ $card['mother_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['date_of_birth']))
                                <tr>
                                    <td style="width: 17.5mm; font-size: 1.72mm; font-weight: bold; color: #16376B; padding: 0.35mm 0.3mm; vertical-align: top;">{{ $card['labels']['date_of_birth'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #D99315; padding: 0.35mm 0; vertical-align: top;">:</td>
                                    <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.35mm 0; vertical-align: top;">{{ $card['date_of_birth'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['admission_number']))
                                <tr>
                                    <td style="width: 17.5mm; font-size: 1.72mm; font-weight: bold; color: #16376B; padding: 0.35mm 0.3mm; vertical-align: top;">{{ $card['labels']['admission_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #D99315; padding: 0.35mm 0; vertical-align: top;">:</td>
                                    <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.35mm 0; vertical-align: top;">{{ $card['admission_number'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['contact_number']))
                                <tr>
                                    <td style="width: 17.5mm; font-size: 1.72mm; font-weight: bold; color: #16376B; padding: 0.35mm 0.3mm; vertical-align: top;">{{ $card['labels']['contact_number'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #D99315; padding: 0.35mm 0; vertical-align: top;">:</td>
                                    <td style="font-size: 1.72mm; font-weight: bold; color: #0f172a; padding: 0.35mm 0; vertical-align: top;">{{ $card['contact_number'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['address']))
                                <tr>
                                    <td style="width: 17.5mm; font-size: 1.72mm; font-weight: bold; color: #16376B; padding: 0.35mm 0.3mm; vertical-align: top;">{{ $card['labels']['address'] }}</td>
                                    <td style="width: 1.8mm; font-size: 1.72mm; font-weight: bold; color: #D99315; padding: 0.35mm 0; vertical-align: top;">:</td>
                                    <td style="font-size: 1.62mm; font-weight: bold; color: #334155; padding: 0.35mm 0; vertical-align: top; line-height: 1.2;">{{ \Illuminate\Support\Str::limit($card['address'], 58) }}</td>
                                </tr>
                            @endif
                        </table>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Gold & Navy Wave Footer with Signature & Session --}}
    <tr>
        <td style="height: 10.3mm; padding: 0; vertical-align: bottom; background: #f6f6f3 url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}') no-repeat center bottom; background-size: 100% 100%;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 45%; padding: 0 0 1.3mm 3.4mm; vertical-align: bottom; text-align: left;">
                        @if(!empty($card['principal_signature_path']))
                            <img src="{{ $card['principal_signature_path'] }}" alt="Signature" style="height: 4.4mm; max-width: 15mm; display: block;">
                        @else
                            <div style="font-size: 1.45mm; font-weight: bold; color: #16376B; border-top: 0.22mm solid #16376B; display: inline-block; padding-top: 0.3mm;">
                                {{ $card['labels']['principal'] }}
                            </div>
                        @endif
                    </td>
                    <td style="width: 55%; padding: 0 3.4mm 1.6mm 0; vertical-align: bottom; text-align: center;">
                        @if(!empty($card['session'] ?? $card['academic_session']))
                            <span style="font-size: 2.05mm; font-weight: bold; color: #ffffff; letter-spacing: 0.12mm;">
                                {{ $card['session'] ?? $card['academic_session'] }}
                            </span>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
