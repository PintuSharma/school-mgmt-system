<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
    <tr>
        <td style="width: 34%; vertical-align: middle;">
            @if(!empty($card['qr_code']))
                <table cellspacing="0" cellpadding="0" style="border-collapse: collapse;">
                    <tr>
                        <td style="border: 0.2mm solid #cbd5e1; background: #ffffff; padding: 0.45mm;">
                            <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: {{ $isLandscape ? '7.2mm' : '8.2mm' }}; height: {{ $isLandscape ? '7.2mm' : '8.2mm' }}; display: block;">
                        </td>
                        @if($isLandscape)
                            <td style="padding-left: 1.2mm; font-size: 1.3mm; color: #475569; line-height: 1.15;">
                                {{ $card['labels']['scan_qr'] }}
                            </td>
                        @endif
                    </tr>
                </table>
            @endif
        </td>
        <td style="width: 66%; text-align: right; vertical-align: bottom;">
            <div style="display: inline-block; text-align: center; width: 22mm;">
                <div style="height: {{ $isLandscape ? '4mm' : '4.6mm' }}; width: 16mm; margin: 0 auto 0.3mm;">
                    @if(!empty($card['principal_signature_path']))
                        <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: {{ $isLandscape ? '4mm' : '4.6mm' }}; max-width: 16mm;">
                    @endif
                </div>
                <div style="border-top: 0.22mm solid #64748b; width: 18mm; margin: 0 auto 0.3mm;"></div>
                <div style="font-size: 1.55mm; font-weight: 800; color: {{ $accentText }}; text-transform: uppercase;">
                    {{ $card['labels']['principal'] }}
                </div>
                @if(!empty($card['principal_name']))
                    <div style="font-size: 1.32mm; color: #475569; margin-top: 0.15mm;">{{ $card['principal_name'] }}</div>
                @endif
            </div>
        </td>
    </tr>
</table>
