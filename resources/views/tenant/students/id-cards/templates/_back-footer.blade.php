@php
    $compact = $compact ?? false;
@endphp
<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
    <tr>
        <td style="width: 38%; vertical-align: middle;">
            @if(!empty($card['qr_code']))
                <div style="width: {{ $compact ? '9.5mm' : '11mm' }}; border: 0.22mm solid #cbd5e1; padding: 0.5mm; background: #ffffff; text-align: center;">
                    <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: {{ $compact ? '7.5mm' : '8.5mm' }}; height: {{ $compact ? '7.5mm' : '8.5mm' }}; display: block; margin: 0 auto;">
                </div>
            @endif
        </td>
        <td style="width: 62%; vertical-align: bottom; text-align: center;">
            <div style="height: {{ $compact ? '3.8mm' : '5mm' }}; width: 18mm; margin: 0 auto 0.35mm;">
                @if(!empty($card['principal_signature_path']))
                    <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature" style="height: {{ $compact ? '3.8mm' : '5mm' }}; max-width: 18mm;">
                @endif
            </div>
            <div style="border-top: 0.22mm solid #64748b; width: 19mm; margin: 0 auto 0.35mm;"></div>
            <div style="font-size: {{ $compact ? '1.35mm' : '1.5mm' }}; font-weight: 800; color: {{ $accentText }}; text-transform: uppercase;">
                {{ $card['labels']['authorised_signature'] }}
            </div>
            @if(!empty($card['principal_name']))
                <div style="font-size: {{ $compact ? '1.2mm' : '1.35mm' }}; color: #475569; margin-top: 0.15mm;">{{ $card['principal_name'] }}</div>
            @endif
        </td>
    </tr>
</table>
