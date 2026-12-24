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

    $schoolWords = preg_split('/\s+/', trim((string) ($card['school_name'] ?? ''))) ?: [];
    $schoolTitleMain = count($schoolWords) > 2 ? implode(' ', array_slice($schoolWords, 0, 2)) : ($card['school_name'] ?? '');
    $schoolTitleSub = count($schoolWords) > 2 ? implode(' ', array_slice($schoolWords, 2)) : '';
    $emergencyPhone = $card['school_contact'] ?: ($card['contact_number'] ?: '');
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

    {{-- Row 2: School Name + Emergency Contact + White Instructions Card --}}
    <tr>
        <td style="height: 63.8mm; vertical-align: top; padding: 0 2.8mm;">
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

            {{-- Divider --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin: 1.6mm 0 2mm;">
                <tr>
                    <td style="border-bottom: 0.28mm solid #cbd5e1; height: 0.1mm; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
            </table>

            {{-- Emergency Contact --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 2.4mm;">
                <tr>
                    <td style="text-align: center;">
                        <div style="font-size: 2.15mm; font-weight: bold; color: #16376B; text-transform: uppercase; letter-spacing: 0.1mm;">
                            {{ $card['labels']['emergency_contact'] ?? 'EMERGENCY CONTACT' }}
                        </div>
                        @if($emergencyPhone !== '')
                            <div style="font-size: 2.95mm; font-weight: bold; color: #D92D4B; margin-top: 0.45mm; letter-spacing: 0.15mm;">
                                {{ $emergencyPhone }}
                            </div>
                        @endif
                    </td>
                </tr>
            </table>

            {{-- White Rounded Important Instructions Card --}}
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #ffffff; border: 0.25mm solid #e2e8f0; border-radius: 2.2mm;">
                <tr>
                    <td style="padding: 2mm 2.2mm; vertical-align: top;">
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 1.4mm;">
                            <tr>
                                <td style="text-align: center; font-size: 2.15mm; font-weight: bold; color: #16376B; text-transform: uppercase; letter-spacing: 0.08mm;">
                                    {{ $card['labels']['important_instructions'] ?? 'IMPORTANT INSTRUCTIONS' }}
                                </td>
                            </tr>
                        </table>

                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @foreach($card['terms'] as $term)
                                <tr>
                                    <td style="width: 2.8mm; vertical-align: top; font-size: 1.75mm; color: #F4B324; font-weight: bold; line-height: 1.32;">&#9670;</td>
                                    <td style="vertical-align: top; font-size: 1.72mm; color: #1e293b; line-height: 1.32; padding-bottom: 1.15mm;">{{ $term }}</td>
                                </tr>
                            @endforeach
                        </table>

                        @if(!empty($card['qr_code']) || !empty($card['issue_date']))
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; border-top: 0.2mm solid #e2e8f0; margin-top: 1.2mm; padding-top: 1mm;">
                                <tr>
                                    <td style="vertical-align: middle; font-size: 1.5mm; color: #475569; padding-top: 0.9mm;">
                                        <div><strong style="color: #16376B;">{{ $card['labels']['issue_date'] }}:</strong> {{ $card['issue_date'] }}</div>
                                        <div style="margin-top: 0.25mm;"><strong style="color: #16376B;">{{ $card['labels']['expiry_date'] }}:</strong> {{ $card['expiry_date'] }}</div>
                                    </td>
                                    @if(!empty($card['qr_code']))
                                        <td style="width: 9.5mm; vertical-align: middle; text-align: right; padding-top: 0.9mm;">
                                            <img src="{{ $card['qr_code'] }}" alt="QR" style="width: 8.2mm; height: 8.2mm; border: 0.2mm solid #cbd5e1; padding: 0.3mm; background: #ffffff;">
                                        </td>
                                    @endif
                                </tr>
                            </table>
                        @endif
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Gold & Navy Wave Footer --}}
    <tr>
        <td style="height: 10.3mm; padding: 0; font-size: 0; line-height: 0; background: #f6f6f3 url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
