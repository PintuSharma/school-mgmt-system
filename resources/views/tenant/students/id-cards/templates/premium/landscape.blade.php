@php
    $topWaveSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 95" preserveAspectRatio="none">
  <rect width="860" height="95" fill="#f6f6f3"/>
  <path d="M0,0 L860,0 L860,82 C680,30 480,18 310,22 C175,26 70,46 0,72 Z" fill="#F7B928"/>
  <path d="M0,0 L860,0 L860,54 C685,18 485,10 310,18 C175,24 70,46 0,72 Z" fill="#E59A14"/>
  <path d="M0,0 L860,0 L860,32 C665,10 460,6 280,20 C150,30 60,50 0,72 Z" fill="#16376B"/>
</svg>
SVG);

    $bottomWaveSvg = base64_encode(<<<'SVG'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 75" preserveAspectRatio="none">
  <rect width="860" height="75" fill="#f6f6f3"/>
  <path d="M0,16 C140,14 290,42 440,60 C590,74 740,64 860,42 L860,75 L0,75 Z" fill="#F7B928"/>
  <path d="M230,75 C300,38 440,26 600,32 C725,36 805,26 860,12 L860,75 Z" fill="#16376B"/>
  <circle cx="560" cy="54" r="7" fill="#dbeafe" opacity="0.9"/>
  <circle cx="854" cy="46" r="18" fill="none" stroke="#dbeafe" stroke-width="2.5" opacity="0.85"/>
</svg>
SVG);

    $ribbonLeftSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 44" preserveAspectRatio="none"><polygon points="0,0 24,0 24,44 0,44 10,22" fill="#16376B"/></svg>');
    $ribbonRightSvg = base64_encode('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 44" preserveAspectRatio="none"><polygon points="0,0 24,0 14,22 24,44 0,44" fill="#16376B"/></svg>');
@endphp

<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #f6f6f3;">
    {{-- Row 1: Top Navy & Gold Wave Header --}}
    <tr>
        <td style="height: 8.8mm; padding: 0 3mm; vertical-align: middle; background: #f6f6f3 url('data:image/svg+xml;base64,{{ $topWaveSvg }}') no-repeat center top; background-size: 100% 100%;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    @if(!empty($card['school_logo_path']))
                        <td style="width: 9mm; vertical-align: middle;">
                            <div style="width: 7.4mm; height: 7.4mm; border-radius: 50%; border: 0.45mm solid #16376B; background: #ffffff; padding: 0.25mm;">
                                <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 6.7mm; height: 6.7mm; border-radius: 50%; display: block;">
                            </div>
                        </td>
                    @endif
                    <td style="vertical-align: middle; text-align: center;">
                        <div style="font-size: 2.35mm; font-weight: bold; color: #16376B; text-transform: uppercase; line-height: 1.08;">
                            {{ $card['school_name'] }}
                        </div>
                        @if(!empty($card['school_address']))
                            <div style="font-size: 1.42mm; font-weight: bold; color: #D99315; text-transform: uppercase; margin-top: 0.15mm;">
                                {{ \Illuminate\Support\Str::limit($card['school_address'], 55) }}
                            </div>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Main Content --}}
    <tr>
        <td style="height: 37.6mm; vertical-align: top; padding: 0.8mm 3mm 0.6mm;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    {{-- Left: Circular Gold-Bordered Photo & Class --}}
                    <td style="width: 24mm; vertical-align: top; text-align: center; padding-right: 2.2mm;">
                        <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 1mm auto 1mm;">
                            <tr>
                                <td style="width: 17.5mm; height: 17.5mm; border-radius: 50%; border: 0.65mm solid #F4B324; background-color: #ffffff; text-align: center; vertical-align: middle; padding: 0;">
                                    @if(!empty($card['student_photo_path']))
                                        <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 16.5mm; height: 16.5mm; border-radius: 50%; display: block; margin: 0 auto;">
                                    @else
                                        <span style="font-size: 1.45mm; font-weight: bold; color: #64748b; text-transform: uppercase;">{{ $card['labels']['photo'] }}</span>
                                    @endif
                                </td>
                            </tr>
                        </table>
                        @if(!empty($card['class_name']))
                            <div style="font-size: 1.85mm; font-weight: bold; color: #D99315; line-height: 1.15;">
                                {{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}
                            </div>
                        @endif
                        @if(!empty($card['roll_number']))
                            <div style="font-size: 1.55mm; font-weight: bold; color: #16376B; margin-top: 0.25mm;">
                                {{ $card['labels']['roll_number'] }}: {{ $card['roll_number'] }}
                            </div>
                        @endif
                    </td>

                    {{-- Right: White Rounded Card with Swallowtail Ribbon & Details --}}
                    <td style="vertical-align: top; background-color: #ffffff; border: 0.25mm solid #e2e8f0; border-radius: 2mm; padding: 1.2mm 2mm;">
                        <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 0.8mm;">
                            <tr>
                                <td style="width: 2.2mm; height: 3.8mm; padding: 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $ribbonLeftSvg }}" alt="" style="width: 2.2mm; height: 3.8mm; display: block;">
                                </td>
                                <td style="height: 3.8mm; background-color: #16376B; color: #ffffff; font-size: 1.95mm; font-weight: bold; text-transform: uppercase; text-align: center; vertical-align: middle; padding: 0 2.4mm;">
                                    {{ $card['name'] }}
                                </td>
                                <td style="width: 2.2mm; height: 3.8mm; padding: 0; vertical-align: middle;">
                                    <img src="data:image/svg+xml;base64,{{ $ribbonRightSvg }}" alt="" style="width: 2.2mm; height: 3.8mm; display: block;">
                                </td>
                            </tr>
                        </table>

                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @if(!empty($card['father_name']))
                                <tr>
                                    <td style="width: 18mm; font-size: 1.62mm; font-weight: bold; color: #16376B; padding: 0.3mm 0;">{{ $card['labels']['father_name'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.62mm; font-weight: bold; color: #D99315; padding: 0.3mm 0;">:</td>
                                    <td style="font-size: 1.62mm; font-weight: bold; color: #0f172a; padding: 0.3mm 0;">{{ $card['father_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['mother_name']))
                                <tr>
                                    <td style="width: 18mm; font-size: 1.62mm; font-weight: bold; color: #16376B; padding: 0.3mm 0;">{{ $card['labels']['mother_name'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.62mm; font-weight: bold; color: #D99315; padding: 0.3mm 0;">:</td>
                                    <td style="font-size: 1.62mm; font-weight: bold; color: #0f172a; padding: 0.3mm 0;">{{ $card['mother_name'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['date_of_birth']))
                                <tr>
                                    <td style="width: 18mm; font-size: 1.62mm; font-weight: bold; color: #16376B; padding: 0.3mm 0;">{{ $card['labels']['date_of_birth'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.62mm; font-weight: bold; color: #D99315; padding: 0.3mm 0;">:</td>
                                    <td style="font-size: 1.62mm; font-weight: bold; color: #0f172a; padding: 0.3mm 0;">{{ $card['date_of_birth'] }}@if(!empty($card['admission_number'])) · {{ $card['labels']['admission_number'] }}: {{ $card['admission_number'] }}@endif</td>
                                </tr>
                            @endif
                            @if(!empty($card['contact_number']))
                                <tr>
                                    <td style="width: 18mm; font-size: 1.62mm; font-weight: bold; color: #16376B; padding: 0.3mm 0;">{{ $card['labels']['contact_number'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.62mm; font-weight: bold; color: #D99315; padding: 0.3mm 0;">:</td>
                                    <td style="font-size: 1.62mm; font-weight: bold; color: #0f172a; padding: 0.3mm 0;">{{ $card['contact_number'] }}</td>
                                </tr>
                            @endif
                            @if(!empty($card['address']))
                                <tr>
                                    <td style="width: 18mm; font-size: 1.62mm; font-weight: bold; color: #16376B; padding: 0.3mm 0; vertical-align: top;">{{ $card['labels']['address'] }}</td>
                                    <td style="width: 1.6mm; font-size: 1.62mm; font-weight: bold; color: #D99315; padding: 0.3mm 0; vertical-align: top;">:</td>
                                    <td style="font-size: 1.54mm; font-weight: bold; color: #334155; padding: 0.3mm 0; vertical-align: top; line-height: 1.18;">{{ \Illuminate\Support\Str::limit($card['address'], 65) }}</td>
                                </tr>
                            @endif
                        </table>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Gold & Navy Wave Footer --}}
    <tr>
        <td style="height: 7.2mm; padding: 0; vertical-align: bottom; background: #f6f6f3 url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}') no-repeat center bottom; background-size: 100% 100%;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 45%; padding: 0 0 0.9mm 3.4mm; vertical-align: bottom; text-align: left;">
                        @if(!empty($card['principal_signature_path']))
                            <img src="{{ $card['principal_signature_path'] }}" alt="Signature" style="height: 3.6mm; max-width: 15mm; display: block;">
                        @else
                            <div style="font-size: 1.38mm; font-weight: bold; color: #16376B; border-top: 0.2mm solid #16376B; display: inline-block; padding-top: 0.2mm;">
                                {{ $card['labels']['principal'] }}
                            </div>
                        @endif
                    </td>
                    <td style="width: 55%; padding: 0 3.4mm 1.1mm 0; vertical-align: bottom; text-align: center;">
                        @if(!empty($card['session'] ?? $card['academic_session']))
                            <span style="font-size: 1.85mm; font-weight: bold; color: #ffffff; letter-spacing: 0.1mm;">
                                {{ $card['session'] ?? $card['academic_session'] }}
                            </span>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
