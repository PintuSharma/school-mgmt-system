@if($isLandscape)
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 1.4mm;">
        <tr>
            <td style="width: 66%; vertical-align: top; padding-right: 2mm;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $accentSoft }}; border: 0.2mm solid #e2e8f0; margin-bottom: 1.2mm;">
                    <tr>
                        <td style="padding: 0.65mm 1.2mm; font-size: 1.5mm; font-weight: 700; color: #0f172a; width: 50%;">
                            <span style="color: {{ $accentText }};">{{ $card['labels']['issue_date'] }}:</span> {{ $card['issue_date'] }}
                        </td>
                        <td style="padding: 0.65mm 1.2mm; font-size: 1.5mm; font-weight: 700; color: #0f172a; width: 50%;">
                            <span style="color: {{ $accentText }};">{{ $card['labels']['expiry_date'] }}:</span> {{ $card['expiry_date'] }}
                        </td>
                    </tr>
                    @if(!empty($card['admission_number']) || !empty($card['student_nic_code']))
                        <tr>
                            <td colspan="2" style="padding: 0 1.2mm 0.65mm; font-size: 1.42mm; color: #334155;">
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

                <div style="font-size: 1.7mm; font-weight: 800; color: {{ $accentText }}; text-transform: uppercase; margin-bottom: 0.5mm;">
                    {{ $card['labels']['terms_conditions'] }}
                </div>
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    @foreach($card['terms'] as $term)
                        <tr>
                            <td style="width: 2.2mm; vertical-align: top; font-size: 1.45mm; color: {{ $accentText }}; font-weight: 800; line-height: 1.18;">•</td>
                            <td style="vertical-align: top; font-size: 1.4mm; color: #334155; line-height: 1.18; padding-bottom: 0.45mm;">{{ $term }}</td>
                        </tr>
                    @endforeach
                </table>
            </td>
            <td style="width: 34%; vertical-align: bottom; text-align: center; border-left: 0.2mm solid #e2e8f0; padding-left: 1.8mm;">
                @if(!empty($card['qr_code']))
                    <div style="margin: 0 auto 1.2mm; width: 10.5mm; border: 0.2mm solid #cbd5e1; padding: 0.6mm; background: #ffffff;">
                        <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 8.5mm; height: 8.5mm; display: block; margin: 0 auto;">
                    </div>
                @endif
                <div style="height: 4.8mm; width: 16mm; margin: 0 auto 0.4mm;">
                    @if(!empty($card['principal_signature_path']))
                        <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: 4.8mm; max-width: 16mm;">
                    @endif
                </div>
                <div style="border-top: 0.22mm solid #64748b; width: 17mm; margin: 0 auto 0.4mm;"></div>
                <div style="font-size: 1.45mm; font-weight: 800; color: {{ $accentText }}; text-transform: uppercase;">
                    {{ $card['labels']['authorised_signature'] }}
                </div>
                @if(!empty($card['principal_name']))
                    <div style="font-size: 1.3mm; color: #475569; margin-top: 0.2mm;">{{ $card['principal_name'] }}</div>
                @endif
            </td>
        </tr>
    </table>
@else
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $accentSoft }}; border: 0.2mm solid #e2e8f0; margin-top: 2mm;">
        <tr>
            <td style="padding: 0.9mm 1.4mm; font-size: 1.65mm; font-weight: 700; color: {{ $accentText }}; width: 42%;">{{ $card['labels']['issue_date'] }}</td>
            <td style="padding: 0.9mm 1.4mm; font-size: 1.65mm; font-weight: 700; color: #0f172a;">: {{ $card['issue_date'] }}</td>
        </tr>
        <tr>
            <td style="padding: 0.4mm 1.4mm 0.9mm; font-size: 1.65mm; font-weight: 700; color: {{ $accentText }};">{{ $card['labels']['expiry_date'] }}</td>
            <td style="padding: 0.4mm 1.4mm 0.9mm; font-size: 1.65mm; font-weight: 700; color: #0f172a;">: {{ $card['expiry_date'] }}</td>
        </tr>
        @if(!empty($card['admission_number']))
            <tr>
                <td style="padding: 0.4mm 1.4mm 0.9mm; font-size: 1.6mm; font-weight: 700; color: {{ $accentText }};">{{ $card['labels']['admission_number'] }}</td>
                <td style="padding: 0.4mm 1.4mm 0.9mm; font-size: 1.6mm; font-weight: 700; color: #0f172a;">: {{ $card['admission_number'] }}</td>
            </tr>
        @endif
    </table>

    <div style="margin-top: 2.6mm;">
        <div style="font-size: 1.95mm; font-weight: 800; color: {{ $accentText }}; text-transform: uppercase; margin-bottom: 1mm;">
            {{ $card['labels']['terms_conditions'] }}
        </div>
        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
            @foreach($card['terms'] as $term)
                <tr>
                    <td style="width: 2.5mm; vertical-align: top; font-size: 1.65mm; color: {{ $accentText }}; font-weight: 800; line-height: 1.25;">•</td>
                    <td style="vertical-align: top; font-size: 1.6mm; color: #334155; line-height: 1.25; padding-bottom: 1mm;">{{ $term }}</td>
                </tr>
            @endforeach
        </table>
    </div>
@endif
