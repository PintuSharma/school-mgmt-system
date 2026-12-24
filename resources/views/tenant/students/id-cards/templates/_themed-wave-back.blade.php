@php
    $isLandscape = ($layoutMode ?? 'portrait') === 'landscape';
    $primary = $primary ?? '#0755a5';
    $secondary = $secondary ?? '#2389dc';
    $accent = $accent ?? '#f9bd31';
    $light = $light ?? '#eaf5ff';

    $hdrW = $isLandscape ? '86mm' : '54mm';
    $hdrH = $isLandscape ? '11.8mm' : '15mm';
    $backHeaderSvg = base64_encode(<<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="{$hdrW}" height="{$hdrH}" viewBox="0 0 540 135" preserveAspectRatio="none">
  <rect width="540" height="135" fill="#ffffff"/>
  <rect width="540" height="108" fill="{$primary}"/>
  <path d="M-30,96 C120,66 350,72 570,104 L570,135 L-30,135 Z" fill="{$secondary}"/>
  <path d="M-20,114 C140,86 390,86 560,114 L560,135 L-20,135 Z" fill="#ffffff"/>
</svg>
SVG);

    $ftrH = $isLandscape ? '5mm' : '5.5mm';
    $bottomWaveSvg = base64_encode(<<<SVG
<svg xmlns="http://www.w3.org/2000/svg" width="{$hdrW}" height="{$ftrH}" viewBox="0 0 540 50" preserveAspectRatio="none">
  <rect width="540" height="50" fill="{$light}"/>
  <path d="M-20,24 C140,4 390,4 560,24 L560,50 L-20,50 Z" fill="{$secondary}"/>
  <polygon points="0,38 180,16 540,38 540,50 0,50" fill="{$accent}"/>
  <path d="M-10,36 C170,28 370,28 550,36 L550,50 L-10,50 Z" fill="{$primary}"/>
</svg>
SVG);

    $calIconSvg = base64_encode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='{$primary}' stroke-width='2'><rect x='3' y='4' width='18' height='17' rx='2'/><line x1='3' y1='10' x2='21' y2='10'/></svg>");
    $idIconSvg = base64_encode("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='{$primary}' stroke-width='2'><rect x='2' y='5' width='20' height='14' rx='2'/><line x1='7' y1='10' x2='17' y2='10'/><line x1='7' y1='14' x2='14' y2='14'/></svg>");
@endphp

@if($isLandscape)
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
        {{-- Row 1: Curved Back Header --}}
        <tr>
            <td style="height: 11.8mm; padding: 1.2mm 3mm 1.8mm; vertical-align: middle; text-align: center; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $backHeaderSvg }}'); background-repeat: no-repeat; background-position: center top; background-size: 100% 100%; background-image-resize: 6;">
                <div style="font-size: 2.2mm; font-weight: bold; color: #ffffff; line-height: 1.15; text-transform: uppercase;">
                    {{ $card['school_name'] }}
                </div>
                <div style="font-size: 1.42mm; color: #f8fafc; line-height: 1.15; margin-top: 0.25mm;">
                    {{ collect([\Illuminate\Support\Str::limit($card['school_address'] ?? '', 44), !empty($card['school_contact']) ? $card['labels']['contact_number'].': '.$card['school_contact'] : null])->filter()->join(' • ') }}
                </div>
            </td>
        </tr>

        {{-- Row 2: 2-Column Back Content with Gradient Background --}}
        <tr>
            <td style="height: 36.8mm; vertical-align: top; padding: 1mm 3.2mm 0.4mm; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="width: 67%; vertical-align: top; padding-right: 2.5mm;">
                            <div style="background-color: #ffffff; border: 0.25mm solid {{ $secondary }}; border-radius: 1.8mm; padding: 1mm 1.8mm; margin-bottom: 1.4mm;">
                                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        <td style="font-size: 1.68mm; font-weight: bold; color: {{ $primary }}; padding: 0.25mm 0;">
                                            <img src="data:image/svg+xml;base64,{{ $calIconSvg }}" alt="" style="width: 1.8mm; height: 1.8mm; vertical-align: middle;"> {{ $card['labels']['issue_date'] }}
                                        </td>
                                        <td style="font-size: 1.68mm; font-weight: bold; color: #111827; text-align: right; padding: 0.25mm 0;">{{ $card['issue_date'] }}</td>
                                    </tr>
                                    <tr>
                                        <td style="font-size: 1.68mm; font-weight: bold; color: {{ $primary }}; padding: 0.25mm 0;">
                                            <img src="data:image/svg+xml;base64,{{ $calIconSvg }}" alt="" style="width: 1.8mm; height: 1.8mm; vertical-align: middle;"> {{ $card['labels']['expiry_date'] }}
                                        </td>
                                        <td style="font-size: 1.68mm; font-weight: bold; color: #111827; text-align: right; padding: 0.25mm 0;">{{ $card['expiry_date'] }}</td>
                                    </tr>
                                    @if(!empty($card['admission_number']))
                                        <tr>
                                            <td style="font-size: 1.68mm; font-weight: bold; color: {{ $primary }}; padding: 0.25mm 0;">
                                                <img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 1.8mm; height: 1.8mm; vertical-align: middle;"> {{ $card['labels']['admission_number'] }}
                                            </td>
                                            <td style="font-size: 1.68mm; font-weight: bold; color: #111827; text-align: right; padding: 0.25mm 0;">{{ $card['admission_number'] }}</td>
                                        </tr>
                                    @endif
                                </table>
                            </div>

                            <div style="background-color: {{ $primary }}; color: #ffffff; font-size: 1.8mm; font-weight: bold; text-transform: uppercase; padding: 0.7mm 2mm; border-radius: 3mm; text-align: center; margin-bottom: 1.1mm;">
                                {{ $card['labels']['terms_conditions'] }}
                            </div>

                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                @foreach($card['terms'] as $term)
                                    <tr>
                                        <td style="width: 2.5mm; vertical-align: top; font-size: 1.7mm; color: {{ $secondary }}; font-weight: bold; line-height: 1.25;">&#9679;</td>
                                        <td style="vertical-align: top; font-size: 1.58mm; color: #202938; line-height: 1.25; padding-bottom: 0.55mm;">{{ $term }}</td>
                                    </tr>
                                @endforeach
                            </table>
                        </td>

                        <td style="width: 33%; vertical-align: middle; text-align: center;">
                            @if(!empty($card['qr_code']))
                                <div style="display: inline-block; background-color: #ffffff; border: 0.22mm solid {{ $secondary }}; border-radius: 1.6mm; padding: 0.8mm;">
                                    <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 18.5mm; height: 18.5mm; display: block;">
                                </div>
                            @endif
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 3: Layered Bottom Wave --}}
        <tr>
            <td style="height: 5mm; padding: 0; font-size: 0; line-height: 0; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}'); background-repeat: no-repeat; background-position: center bottom; background-size: 100% 100%; background-image-resize: 6;">&nbsp;</td>
        </tr>
    </table>
@else
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
        {{-- Row 1: Curved Back Header --}}
        <tr>
            <td style="height: 15mm; padding: 1.4mm 2.6mm 2.2mm; vertical-align: middle; text-align: center; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $backHeaderSvg }}'); background-repeat: no-repeat; background-position: center top; background-size: 100% 100%; background-image-resize: 6;">
                <div style="font-size: 2.15mm; font-weight: bold; color: #ffffff; line-height: 1.15; text-transform: uppercase;">
                    {{ $card['school_name'] }}
                </div>
                @if(!empty($card['school_address']))
                    <div style="font-size: 1.45mm; color: #f8fafc; line-height: 1.15; margin-top: 0.45mm;">
                        {{ \Illuminate\Support\Str::limit($card['school_address'], 42) }}
                    </div>
                @endif
                @if(!empty($card['school_contact']))
                    <div style="font-size: 1.45mm; color: #f8fafc; line-height: 1.15;">
                        {{ $card['labels']['contact_number'] }}: {{ $card['school_contact'] }}
                    </div>
                @endif
            </td>
        </tr>

        {{-- Row 2: Back Content with Gradient Background --}}
        <tr>
            <td style="height: 65mm; vertical-align: top; padding: 1mm 2.8mm 0.4mm; background: linear-gradient(150deg, #ffffff 25%, {{ $light }} 100%);">
                {{-- Rounded Details Box --}}
                <div style="background-color: #ffffff; border: 0.25mm solid {{ $secondary }}; border-radius: 2mm; padding: 1.2mm 2mm; margin-bottom: 2.2mm;">
                    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="font-size: 1.82mm; font-weight: bold; color: {{ $primary }}; padding: 0.42mm 0;">
                                <img src="data:image/svg+xml;base64,{{ $calIconSvg }}" alt="" style="width: 2mm; height: 2mm; vertical-align: middle;"> {{ $card['labels']['issue_date'] }}
                            </td>
                            <td style="font-size: 1.82mm; font-weight: bold; color: #111827; text-align: right; padding: 0.42mm 0;">{{ $card['issue_date'] }}</td>
                        </tr>
                        <tr>
                            <td style="font-size: 1.82mm; font-weight: bold; color: {{ $primary }}; padding: 0.42mm 0;">
                                <img src="data:image/svg+xml;base64,{{ $calIconSvg }}" alt="" style="width: 2mm; height: 2mm; vertical-align: middle;"> {{ $card['labels']['expiry_date'] }}
                            </td>
                            <td style="font-size: 1.82mm; font-weight: bold; color: #111827; text-align: right; padding: 0.42mm 0;">{{ $card['expiry_date'] }}</td>
                        </tr>
                        @if(!empty($card['admission_number']))
                            <tr>
                                <td style="font-size: 1.82mm; font-weight: bold; color: {{ $primary }}; padding: 0.42mm 0;">
                                    <img src="data:image/svg+xml;base64,{{ $idIconSvg }}" alt="" style="width: 2mm; height: 2mm; vertical-align: middle;"> {{ $card['labels']['admission_number'] }}
                                </td>
                                <td style="font-size: 1.82mm; font-weight: bold; color: #111827; text-align: right; padding: 0.42mm 0;">{{ $card['admission_number'] }}</td>
                            </tr>
                        @endif
                    </table>
                </div>

                {{-- Centered QR Code --}}
                @if(!empty($card['qr_code']))
                    <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 2.4mm;">
                        <tr>
                            <td style="text-align: center;">
                                <div style="display: inline-block; background-color: #ffffff; border: 0.22mm solid {{ $secondary }}; border-radius: 1.6mm; padding: 0.8mm;">
                                    <img src="{{ $card['qr_code'] }}" alt="QR Code" style="width: 17.5mm; height: 17.5mm; display: block; margin: 0 auto;">
                                </div>
                            </td>
                        </tr>
                    </table>
                @endif

                {{-- TERMS & CONDITIONS Pill --}}
                <div style="background-color: {{ $primary }}; color: #ffffff; font-size: 2mm; font-weight: bold; text-transform: uppercase; padding: 0.85mm 2mm; border-radius: 3mm; text-align: center; margin-bottom: 1.8mm; letter-spacing: 0.08mm;">
                    {{ $card['labels']['terms_conditions'] }}
                </div>

                {{-- Terms List --}}
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    @foreach($card['terms'] as $term)
                        <tr>
                            <td style="width: 2.8mm; vertical-align: top; font-size: 1.85mm; color: {{ $secondary }}; font-weight: bold; line-height: 1.3;">&#9679;</td>
                            <td style="vertical-align: top; font-size: 1.75mm; color: #202938; line-height: 1.32; padding-bottom: 1.1mm;">{{ $term }}</td>
                        </tr>
                    @endforeach
                </table>
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-top: 0.4mm;">
                    <tr>
                        <td style="text-align: right; padding: 0;">
                            <img src="data:image/svg+xml;base64,{{ base64_encode('<svg xmlns="http://www.w3.org/2000/svg" width="9mm" height="6mm" viewBox="0 0 90 60"><g fill="'.$secondary.'" opacity="0.2"><path d="M46,10 C64,2 80,10 78,24 C66,32 50,26 46,10 Z"/><path d="M26,28 C44,18 64,26 62,40 C50,48 32,42 26,28 Z"/></g></svg>') }}" alt="" style="width: 9mm; height: 6mm; display: inline-block;">
                        </td>
                    </tr>
                </table>
            </td>
        </tr>

        {{-- Row 3: Layered Bottom Wave --}}
        <tr>
            <td style="height: 5.5mm; padding: 0; font-size: 0; line-height: 0; background-color: {{ $primary }}; background-image: url('data:image/svg+xml;base64,{{ $bottomWaveSvg }}'); background-repeat: no-repeat; background-position: center bottom; background-size: 100% 100%; background-image-resize: 6;">&nbsp;</td>
        </tr>
    </table>
@endif
