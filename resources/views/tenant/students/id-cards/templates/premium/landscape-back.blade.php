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

    $emergencyPhone = $card['school_contact'] ?: ($card['contact_number'] ?: '');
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
        <td style="height: 37.6mm; vertical-align: top; padding: 1mm 3mm 0.6mm;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    {{-- Left: Important Instructions White Card --}}
                    <td style="width: 66%; vertical-align: top; background-color: #ffffff; border: 0.25mm solid #e2e8f0; border-radius: 2mm; padding: 1.4mm 2mm;">
                        <div style="font-size: 1.9mm; font-weight: bold; color: #16376B; text-transform: uppercase; text-align: center; margin-bottom: 1mm;">
                            {{ $card['labels']['important_instructions'] ?? 'IMPORTANT INSTRUCTIONS' }}
                        </div>
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            @foreach($card['terms'] as $term)
                                <tr>
                                    <td style="width: 2.6mm; vertical-align: top; font-size: 1.65mm; color: #F4B324; font-weight: bold; line-height: 1.25;">&#9670;</td>
                                    <td style="vertical-align: top; font-size: 1.58mm; color: #1e293b; line-height: 1.25; padding-bottom: 0.8mm;">{{ $term }}</td>
                                </tr>
                            @endforeach
                        </table>
                    </td>

                    {{-- Right: Emergency Contact + QR Code --}}
                    <td style="width: 34%; vertical-align: middle; text-align: center; padding-left: 2.2mm;">
                        <div style="font-size: 1.8mm; font-weight: bold; color: #16376B; text-transform: uppercase;">
                            {{ $card['labels']['emergency_contact'] ?? 'EMERGENCY CONTACT' }}
                        </div>
                        @if($emergencyPhone !== '')
                            <div style="font-size: 2.35mm; font-weight: bold; color: #D92D4B; margin-top: 0.3mm; margin-bottom: 1.4mm;">
                                {{ $emergencyPhone }}
                            </div>
                        @endif
                        @if(!empty($card['qr_code']))
                            <div style="display: inline-block; border: 0.22mm solid #cbd5e1; padding: 0.45mm; background: #ffffff; margin-bottom: 1mm;">
                                <img src="{{ $card['qr_code'] }}" alt="QR" style="width: 9mm; height: 9mm; display: block;">
                            </div>
                        @endif
                        <div style="font-size: 1.42mm; color: #475569;">
                            <strong style="color: #16376B;">{{ $card['labels']['issue_date'] }}:</strong> {{ $card['issue_date'] }}
                        </div>
                        <div style="font-size: 1.42mm; color: #475569; margin-top: 0.2mm;">
                            <strong style="color: #16376B;">{{ $card['labels']['expiry_date'] }}:</strong> {{ $card['expiry_date'] }}
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 3: Bottom Gold & Navy Wave Footer --}}
    <tr>
        <td style="height: 7.2mm; padding: 0; font-size: 0; line-height: 0; background: #f6f6f3 url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}') no-repeat center bottom; background-size: 100% 100%;">&nbsp;</td>
    </tr>
</table>
