@if($isLandscape)
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 1.8mm;">
        <tr>
            <td style="width: 66%; vertical-align: top; padding-right: 2.4mm;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $accentSoft }}; border: 0.22mm solid #cbd5e1; margin-bottom: 1.6mm;">
                    <tr>
                        <td style="padding: 0.85mm 1.4mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; width: 50%;">
                            <span style="color: {{ $accentText }};">{{ $card['labels']['issue_date'] }}:</span> {{ $card['issue_date'] }}
                        </td>
                        <td style="padding: 0.85mm 1.4mm; font-size: 1.72mm; font-weight: bold; color: #0f172a; width: 50%;">
                            <span style="color: {{ $accentText }};">{{ $card['labels']['expiry_date'] }}:</span> {{ $card['expiry_date'] }}
                        </td>
                    </tr>
                    @if(!empty($card['admission_number']) || !empty($card['student_nic_code']))
                        <tr>
                            <td colspan="2" style="padding: 0 1.4mm 0.85mm; font-size: 1.65mm; color: #334155;">
                                @if(!empty($card['admission_number']))
                                    <strong style="color: #0f172a;">{{ $card['labels']['admission_number'] }}:</strong> {{ $card['admission_number'] }}
                                @endif
                                @if(!empty($card['student_nic_code']))
                                    &nbsp;|&nbsp;<strong style="color: #0f172a;">{{ $card['labels']['student_nic_code'] }}:</strong> {{ $card['student_nic_code'] }}
                                @endif
                            </td>
                        </tr>
                    @endif
                </table>

                <div style="font-size: 1.95mm; font-weight: bold; color: {{ $accentText }}; text-transform: uppercase; margin-bottom: 0.7mm;">
                    {{ $card['labels']['terms_conditions'] }}
                </div>
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    @foreach($card['terms'] as $term)
                        <tr>
                            <td style="width: 2.6mm; vertical-align: top; font-size: 1.75mm; color: {{ $accentText }}; font-weight: bold; line-height: 1.25;">•</td>
                            <td style="vertical-align: top; font-size: 1.65mm; color: #1e293b; line-height: 1.25; padding-bottom: 0.65mm;">{{ $term }}</td>
                        </tr>
                    @endforeach
                </table>
            </td>
            <td style="width: 34%; vertical-align: bottom; text-align: center; border-left: 0.22mm solid #cbd5e1; padding-left: 2mm;">
                @if(!empty($card['qr_code']))
                    <div style="margin: 0 auto 1.4mm; width: 11mm; border: 0.22mm solid #cbd5e1; padding: 0.65mm; background: #ffffff;">
                        <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 9mm; height: 9mm; display: block; margin: 0 auto;">
                    </div>
                @endif
                <div style="height: 5mm; width: 16mm; margin: 0 auto 0.45mm;">
                    @if(!empty($card['principal_signature_path']))
                        <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 5mm; max-width: 16mm;">
                    @endif
                </div>
                <div style="border-top: 0.25mm solid #64748b; width: 18mm; margin: 0 auto 0.45mm;"></div>
                <div style="font-size: 1.65mm; font-weight: bold; color: {{ $accentText }}; text-transform: uppercase;">
                    {{ $card['labels']['authorised_signature'] }}
                </div>
                @if(!empty($card['principal_name']))
                    <div style="font-size: 1.48mm; color: #475569; margin-top: 0.2mm;">{{ $card['principal_name'] }}</div>
                @endif
            </td>
        </tr>
    </table>
@else
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $accentSoft }}; border: 0.22mm solid #cbd5e1; margin-top: 2.6mm;">
        <tr>
            <td style="padding: 1.1mm 1.8mm 0.7mm; font-size: 1.9mm; font-weight: bold; color: {{ $accentText }}; width: 42%;">{{ $card['labels']['issue_date'] }}</td>
            <td style="padding: 1.1mm 1.8mm 0.7mm; font-size: 1.9mm; font-weight: bold; color: #0f172a;">: {{ $card['issue_date'] }}</td>
        </tr>
        <tr>
            <td style="padding: 0.5mm 1.8mm 0.7mm; font-size: 1.9mm; font-weight: bold; color: {{ $accentText }};">{{ $card['labels']['expiry_date'] }}</td>
            <td style="padding: 0.5mm 1.8mm 0.7mm; font-size: 1.9mm; font-weight: bold; color: #0f172a;">: {{ $card['expiry_date'] }}</td>
        </tr>
        @if(!empty($card['admission_number']))
            <tr>
                <td style="padding: 0.5mm 1.8mm 1.1mm; font-size: 1.85mm; font-weight: bold; color: {{ $accentText }};">{{ $card['labels']['admission_number'] }}</td>
                <td style="padding: 0.5mm 1.8mm 1.1mm; font-size: 1.85mm; font-weight: bold; color: #0f172a;">: {{ $card['admission_number'] }}</td>
            </tr>
        @endif
    </table>

    <div style="margin-top: 3.2mm; padding: 0 0.4mm;">
        <div style="font-size: 2.15mm; font-weight: bold; color: {{ $accentText }}; text-transform: uppercase; margin-bottom: 1.2mm;">
            {{ $card['labels']['terms_conditions'] }}
        </div>
        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
            @foreach($card['terms'] as $term)
                <tr>
                    <td style="width: 2.8mm; vertical-align: top; font-size: 1.9mm; color: {{ $accentText }}; font-weight: bold; line-height: 1.3;">•</td>
                    <td style="vertical-align: top; font-size: 1.82mm; color: #1e293b; line-height: 1.3; padding-bottom: 1.2mm;">{{ $term }}</td>
                </tr>
            @endforeach
        </table>
    </div>
@endif
