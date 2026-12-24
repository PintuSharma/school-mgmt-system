@php
    $compact = $compact ?? false;
    $keyWidth = $keyWidth ?? ($compact ? '20mm' : '19.5mm');
    $fontSize = $fontSize ?? ($compact ? '1.78mm' : '1.92mm');
    $rowPad = $rowPad ?? ($compact ? '0.45mm 0.4mm' : '0.62mm 0.5mm');
    $borderRow = $borderRow ?? 'border-bottom: 0.18mm solid #e2e8f0;';
@endphp
<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
    @if(!empty($showNameRow))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['name'] }}</td>
            <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['name'] }}</td>
        </tr>
    @endif
    @if(!empty($card['father_name']))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['father_name'] }}</td>
            <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['father_name'] }}</td>
        </tr>
    @endif
    @if(!empty($card['mother_name']))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['mother_name'] }}</td>
            <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['mother_name'] }}</td>
        </tr>
    @endif
    @if(!empty($card['date_of_birth']))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['date_of_birth'] }}</td>
            <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['date_of_birth'] }}@if(!empty($card['gender'])) ({{ $card['gender'] }})@endif</td>
        </tr>
    @endif
    @if(!empty($card['admission_number']) || !empty($card['roll_number']))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['admission_number'] }}</td>
            <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['admission_number'] ?? '-' }}@if(!empty($card['roll_number'])) · {{ $card['labels']['roll_number'] }} {{ $card['roll_number'] }}@endif</td>
        </tr>
    @endif
    <tr>
        <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['student_nic_code'] }}</td>
        <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['student_nic_code'] }}</td>
    </tr>
    @if(!empty($card['apaar_id']))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['apaar_id'] }}</td>
            <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['apaar_id'] }}</td>
        </tr>
    @endif
    @if(!empty($card['contact_number']))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; {{ $borderRow }}">{{ $card['labels']['contact_number'] }}</td>
            <td style="font-size: {{ $fontSize }}; font-weight: bold; color: #0f172a; padding: {{ $rowPad }}; {{ $borderRow }}">: {{ $card['contact_number'] }}</td>
        </tr>
    @endif
    @if(!empty($card['address']))
        <tr>
            <td style="width: {{ $keyWidth }}; font-size: {{ $fontSize }}; font-weight: bold; color: {{ $accentText }}; padding: {{ $rowPad }}; vertical-align: top;">{{ $card['labels']['address'] }}</td>
            <td style="font-size: 1.7mm; font-weight: bold; color: #334155; padding: {{ $rowPad }}; vertical-align: top;">: {{ $card['address'] }}</td>
        </tr>
    @endif
</table>
