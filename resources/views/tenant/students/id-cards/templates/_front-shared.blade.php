@php
    $isLandscape = ($layoutMode ?? 'portrait') === 'landscape';
    $headerBg = $headerBg ?? '#1559bd';
    $headerText = $headerText ?? '#ffffff';
    $accent = $accent ?? '#1559bd';
    $accentSoft = $accentSoft ?? '#eff6ff';
    $accentText = $accentText ?? $accent;
    $cardBg = $cardBg ?? '#ffffff';
    $photoBorder = $photoBorder ?? $accent;
@endphp

<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $cardBg }};">
    {{-- Row 1: Header Band --}}
    <tr>
        <td style="height: {{ $isLandscape ? '10mm' : '13mm' }}; background-color: {{ $headerBg }}; color: {{ $headerText }}; padding: {{ $isLandscape ? '0.8mm 2.4mm' : '1mm 2.2mm' }}; vertical-align: middle;">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    @if(!empty($card['school_logo_path']))
                        <td style="width: {{ $isLandscape ? '8.5mm' : '9.5mm' }}; vertical-align: middle; padding-right: 1.5mm;">
                            <img src="{{ $card['school_logo_path'] }}" alt="School Logo" style="width: {{ $isLandscape ? '7.2mm' : '8.2mm' }}; height: {{ $isLandscape ? '7.2mm' : '8.2mm' }}; border-radius: 50%; background: #ffffff; border: 0.25mm solid #ffffff;">
                        </td>
                    @endif
                    <td style="vertical-align: middle;">
                        <div style="font-size: {{ $isLandscape ? '2.2mm' : '2.3mm' }}; font-weight: 800; color: {{ $headerText }}; line-height: 1.08; text-transform: uppercase;">
                            {{ $card['school_name'] }}
                        </div>
                        @if(!empty($card['school_address']) || !empty($card['school_contact']))
                            <div style="font-size: {{ $isLandscape ? '1.3mm' : '1.4mm' }}; color: {{ $headerText }}; line-height: 1.15; margin-top: 0.3mm;">
                                {{ $card['school_address'] }}
                                @if(!empty($card['school_contact']))
                                    {{ !empty($card['school_address']) ? ' · ' : '' }}{{ $card['school_contact'] }}
                                @endif
                            </div>
                        @endif
                    </td>
                    <td style="width: {{ $isLandscape ? '22mm' : '15mm' }}; text-align: right; vertical-align: middle;">
                        <span style="display: inline-block; background-color: #ffffff; color: {{ $accentText }}; font-size: {{ $isLandscape ? '1.5mm' : '1.4mm' }}; font-weight: 800; padding: 0.5mm 1.2mm; border-radius: 1mm; text-transform: uppercase;">
                            {{ $card['labels']['identity_card'] }}
                        </span>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 2: Student Photo & Details Body --}}
    <tr>
        <td style="height: {{ $isLandscape ? '26mm' : '51mm' }}; vertical-align: top; padding: {{ $isLandscape ? '1.2mm 2.4mm 0.6mm' : '1.6mm 2.2mm 0.8mm' }};">
            @if($isLandscape)
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="width: 18mm; vertical-align: top; text-align: center; padding-right: 2mm;">
                            <div style="width: 15.5mm; height: 19.5mm; border: 0.4mm solid {{ $photoBorder }}; background-color: {{ $accentSoft }}; margin: 0 auto; text-align: center;">
                                @if(!empty($card['student_photo_path']))
                                    <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 15.5mm; height: 19.5mm; display: block;">
                                @else
                                    <div style="padding-top: 8.5mm; font-size: 1.6mm; color: #64748b; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                                @endif
                            </div>
                            <div style="margin-top: 0.9mm; font-size: 1.85mm; font-weight: 800; color: {{ $accentText }}; line-height: 1.1;">
                                {{ $card['name'] }}
                            </div>
                            @if(!empty($card['class_name']))
                                <div style="margin-top: 0.3mm; font-size: 1.45mm; font-weight: 700; color: #475569;">
                                    {{ $card['class_name'] }}
                                </div>
                            @endif
                        </td>
                        <td style="vertical-align: top;">
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                @if(!empty($card['father_name']))
                                    <tr>
                                        <td style="width: 21mm; font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding-bottom: 0.5mm; vertical-align: top;">{{ $card['labels']['father_name'] }}</td>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: #0f172a; padding-bottom: 0.5mm; vertical-align: top;">: {{ $card['father_name'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['mother_name']))
                                    <tr>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding-bottom: 0.5mm; vertical-align: top;">{{ $card['labels']['mother_name'] }}</td>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: #0f172a; padding-bottom: 0.5mm; vertical-align: top;">: {{ $card['mother_name'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['date_of_birth']))
                                    <tr>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding-bottom: 0.5mm; vertical-align: top;">{{ $card['labels']['date_of_birth'] }}</td>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: #0f172a; padding-bottom: 0.5mm; vertical-align: top;">: {{ $card['date_of_birth'] }}@if(!empty($card['gender'])) &nbsp;|&nbsp; {{ $card['gender'] }}@endif</td>
                                    </tr>
                                @endif
                                @if(!empty($card['admission_number']) || !empty($card['roll_number']))
                                    <tr>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding-bottom: 0.5mm; vertical-align: top;">{{ $card['labels']['admission_number'] }}</td>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: #0f172a; padding-bottom: 0.5mm; vertical-align: top;">: {{ $card['admission_number'] ?? '-' }}@if(!empty($card['roll_number'])) &nbsp;|&nbsp; {{ $card['labels']['roll_number'] }}: {{ $card['roll_number'] }}@endif</td>
                                    </tr>
                                @endif
                                <tr>
                                    <td style="font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding-bottom: 0.5mm; vertical-align: top;">{{ $card['labels']['student_nic_code'] }}</td>
                                    <td style="font-size: 1.65mm; font-weight: 700; color: #0f172a; padding-bottom: 0.5mm; vertical-align: top;">: {{ $card['student_nic_code'] }}@if(!empty($card['apaar_id'])) &nbsp;|&nbsp; {{ $card['apaar_id'] }}@endif</td>
                                </tr>
                                @if(!empty($card['session']))
                                    <tr>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding-bottom: 0.5mm; vertical-align: top;">{{ $card['labels']['session'] }}</td>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: #0f172a; padding-bottom: 0.5mm; vertical-align: top;">: {{ $card['session'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['contact_number']))
                                    <tr>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding-bottom: 0.5mm; vertical-align: top;">{{ $card['labels']['contact_number'] }}</td>
                                        <td style="font-size: 1.65mm; font-weight: 700; color: #0f172a; padding-bottom: 0.5mm; vertical-align: top;">: {{ $card['contact_number'] }}</td>
                                    </tr>
                                @endif
                                @if(!empty($card['address']))
                                    <tr>
                                        <td style="font-size: 1.6mm; font-weight: 700; color: {{ $accentText }}; vertical-align: top;">{{ $card['labels']['address'] }}</td>
                                        <td style="font-size: 1.55mm; font-weight: 600; color: #334155; vertical-align: top;">: {{ $card['address'] }}</td>
                                    </tr>
                                @endif
                            </table>
                        </td>
                    </tr>
                </table>
            @else
                {{-- Portrait Body --}}
                <div style="text-align: center; margin-bottom: 1.4mm;">
                    <div style="width: 16.5mm; height: 20.5mm; border: 0.45mm solid {{ $photoBorder }}; background-color: {{ $accentSoft }}; margin: 0 auto;">
                        @if(!empty($card['student_photo_path']))
                            <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 16.5mm; height: 20.5mm; display: block;">
                        @else
                            <div style="padding-top: 9mm; font-size: 1.7mm; color: #64748b; text-transform: uppercase;">{{ $card['labels']['photo'] }}</div>
                        @endif
                    </div>
                    <div style="margin-top: 1.1mm; font-size: 2.35mm; font-weight: 800; color: {{ $accentText }}; line-height: 1.1;">
                        {{ $card['name'] }}
                    </div>
                    @if(!empty($card['class_name']) || !empty($card['session']))
                        <div style="margin-top: 0.35mm; font-size: 1.65mm; font-weight: 700; color: #475569;">
                            {{ collect([$card['class_name'] ?? null, !empty($card['session']) ? $card['labels']['session'].': '.$card['session'] : null])->filter()->join(' · ') }}
                        </div>
                    @endif
                </div>

                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; border-top: 0.25mm solid #e2e8f0;">
                    @if(!empty($card['father_name']))
                        <tr>
                            <td style="width: 18mm; font-size: 1.7mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">{{ $card['labels']['father_name'] }}</td>
                            <td style="font-size: 1.7mm; font-weight: 700; color: #0f172a; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">: {{ $card['father_name'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['mother_name']))
                        <tr>
                            <td style="font-size: 1.7mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">{{ $card['labels']['mother_name'] }}</td>
                            <td style="font-size: 1.7mm; font-weight: 700; color: #0f172a; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">: {{ $card['mother_name'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['date_of_birth']))
                        <tr>
                            <td style="font-size: 1.7mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">{{ $card['labels']['date_of_birth'] }}</td>
                            <td style="font-size: 1.7mm; font-weight: 700; color: #0f172a; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">: {{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
                        </tr>
                    @endif
                    @if(!empty($card['admission_number']) || !empty($card['roll_number']))
                        <tr>
                            <td style="font-size: 1.7mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">{{ $card['labels']['admission_number'] }}</td>
                            <td style="font-size: 1.7mm; font-weight: 700; color: #0f172a; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">: {{ $card['admission_number'] ?? '-' }}@if(!empty($card['roll_number'])) · {{ $card['labels']['roll_number'] }} {{ $card['roll_number'] }}@endif</td>
                        </tr>
                    @endif
                    <tr>
                        <td style="font-size: 1.7mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">{{ $card['labels']['student_nic_code'] }}</td>
                        <td style="font-size: 1.7mm; font-weight: 700; color: #0f172a; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">: {{ $card['student_nic_code'] }}</td>
                    </tr>
                    @if(!empty($card['apaar_id']))
                        <tr>
                            <td style="font-size: 1.7mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">{{ $card['labels']['apaar_id'] }}</td>
                            <td style="font-size: 1.7mm; font-weight: 700; color: #0f172a; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">: {{ $card['apaar_id'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['contact_number']))
                        <tr>
                            <td style="font-size: 1.7mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">{{ $card['labels']['contact_number'] }}</td>
                            <td style="font-size: 1.7mm; font-weight: 700; color: #0f172a; padding: 0.55mm 0; border-bottom: 0.15mm solid #f1f5f9;">: {{ $card['contact_number'] }}</td>
                        </tr>
                    @endif
                    @if(!empty($card['address']))
                        <tr>
                            <td style="font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; padding: 0.55mm 0; vertical-align: top;">{{ $card['labels']['address'] }}</td>
                            <td style="font-size: 1.55mm; font-weight: 600; color: #334155; padding: 0.55mm 0; vertical-align: top;">: {{ $card['address'] }}</td>
                        </tr>
                    @endif
                </table>
            @endif
        </td>
    </tr>

    {{-- Row 3: Footer (QR Code + Principal Signature) --}}
    <tr>
        <td style="height: {{ $isLandscape ? '10mm' : '12mm' }}; padding: {{ $isLandscape ? '0.5mm 2.4mm 0.6mm' : '0.6mm 2.2mm 0.8mm' }}; vertical-align: bottom; border-top: 0.2mm solid #e2e8f0; background-color: {{ $accentSoft }};">
            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="width: 34%; vertical-align: middle;">
                        @if(!empty($card['qr_code']))
                            <table cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
                                <tr>
                                    <td style="border: 0.2mm solid #cbd5e1; background: #ffffff; padding: 0.5mm;">
                                        <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: {{ $isLandscape ? '7.2mm' : '8.2mm' }}; height: {{ $isLandscape ? '7.2mm' : '8.2mm' }}; display: block;">
                                    </td>
                                    @if($isLandscape)
                                        <td style="padding-left: 1.2mm; font-size: 1.35mm; color: #475569; line-height: 1.15;">
                                            {{ $card['labels']['scan_qr'] }}
                                        </td>
                                    @endif
                                </tr>
                            </table>
                        @endif
                    </td>
                    <td style="width: 66%; text-align: right; vertical-align: bottom;">
                        <div style="display: inline-block; text-align: center; width: 22mm;">
                            <div style="height: {{ $isLandscape ? '4.2mm' : '4.8mm' }}; width: 16mm; margin: 0 auto 0.35mm;">
                                @if(!empty($card['principal_signature_path']))
                                    <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: {{ $isLandscape ? '4.2mm' : '4.8mm' }}; max-width: 16mm;">
                                @endif
                            </div>
                            <div style="border-top: 0.22mm solid #64748b; width: 18mm; margin: 0 auto 0.35mm;"></div>
                            <div style="font-size: 1.6mm; font-weight: 800; color: {{ $accentText }}; text-transform: uppercase;">
                                {{ $card['labels']['principal'] }}
                            </div>
                            @if(!empty($card['principal_name']))
                                <div style="font-size: 1.35mm; color: #475569; margin-top: 0.15mm;">{{ $card['principal_name'] }}</div>
                            @endif
                        </div>
                    </td>
                </tr>
            </table>
        </td>
    </tr>

    {{-- Row 4: Bottom Accent Bar --}}
    <tr>
        <td style="height: {{ $isLandscape ? '2mm' : '2.5mm' }}; background-color: {{ $accent }}; padding: 0; font-size: 0; line-height: 0;">&nbsp;</td>
    </tr>
</table>
