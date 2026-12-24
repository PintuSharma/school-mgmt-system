@php
    $isLandscape = ($layoutMode ?? 'portrait') === 'landscape';
    $variant = $variant ?? 'band';
    $accent = $accent ?? '#1559bd';
    $accentSoft = $accentSoft ?? '#eff6ff';
    $accentText = $accentText ?? $accent;
    $topBarBg = $topBarBg ?? $accent;
    $bottomBarBg = $bottomBarBg ?? $accent;
    $frameBorder = $variant === 'double-frame' ? "border: 0.6mm solid {$accent};" : '';
@endphp

<table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #ffffff; {{ $frameBorder }}">
    @if($variant === 'left-stripe')
        <tr>
            <td style="width: 3.5mm; height: {{ $isLandscape ? '53.4mm' : '85.4mm' }}; background-color: {{ $accent }}; padding: 0; font-size: 0;">&nbsp;</td>
            <td style="vertical-align: top; padding: 0;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="height: {{ $isLandscape ? '41mm' : '69mm' }}; vertical-align: top; padding: 0;">
                            <div style="padding: {{ $isLandscape ? '2mm 2.4mm 1mm' : '2.6mm 2.4mm 1mm' }};">
                                {{-- Brand Header --}}
                                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; border-bottom: 0.25mm solid #e2e8f0; padding-bottom: 1.2mm;">
                                    <tr>
                                        @if(!empty($card['school_logo_path']))
                                            <td style="width: {{ $isLandscape ? '7.5mm' : '8.5mm' }}; vertical-align: middle; padding-right: 1.5mm;">
                                                <img src="{{ $card['school_logo_path'] }}" alt="School Logo" style="width: {{ $isLandscape ? '6.5mm' : '7.5mm' }}; height: {{ $isLandscape ? '6.5mm' : '7.5mm' }}; border-radius: 50%; border: 0.2mm solid #e2e8f0; background: #ffffff;">
                                            </td>
                                        @endif
                                        <td style="vertical-align: middle;">
                                            <div style="font-size: {{ $isLandscape ? '2mm' : '2.25mm' }}; font-weight: 800; color: {{ $accentText }}; line-height: 1.1; text-transform: uppercase;">
                                                {{ $card['school_name'] }}
                                            </div>
                                            @if(!empty($card['school_address']))
                                                <div style="font-size: {{ $isLandscape ? '1.35mm' : '1.45mm' }}; color: #475569; line-height: 1.15; margin-top: 0.3mm;">{{ $card['school_address'] }}</div>
                                            @endif
                                            @if(!empty($card['school_contact']))
                                                <div style="font-size: {{ $isLandscape ? '1.35mm' : '1.45mm' }}; color: #334155; font-weight: 700; margin-top: 0.2mm;">{{ $card['labels']['contact_number'] }}: {{ $card['school_contact'] }}</div>
                                            @endif
                                        </td>
                                    </tr>
                                </table>

                                @include('tenant.students.id-cards.templates._back-body', [
                                    'card' => $card,
                                    'isLandscape' => $isLandscape,
                                    'accentSoft' => $accentSoft,
                                    'accentText' => $accentText,
                                ])
                            </div>
                        </td>
                    </tr>
                    @if(!$isLandscape)
                        <tr>
                            <td style="height: 16.4mm; padding: 0; vertical-align: bottom; background-color: {{ $accentSoft }}; border-top: 0.2mm solid #e2e8f0;">
                                <div style="padding: 1mm 2.4mm;">
                                    @include('tenant.students.id-cards.templates._back-footer', [
                                        'card' => $card,
                                        'accentText' => $accentText,
                                    ])
                                </div>
                            </td>
                        </tr>
                    @else
                        <tr>
                            <td style="height: 12.4mm; padding: 0; vertical-align: bottom; background-color: {{ $accentSoft }}; border-top: 0.2mm solid #e2e8f0;">
                                <div style="padding: 0.8mm 2.4mm;">
                                    @include('tenant.students.id-cards.templates._back-footer', [
                                        'card' => $card,
                                        'accentText' => $accentText,
                                        'compact' => true,
                                    ])
                                </div>
                            </td>
                        </tr>
                    @endif
                </table>
            </td>
        </tr>
    @else
        {{-- Row 1: Top Accent Bar --}}
        <tr>
            <td style="height: {{ $isLandscape ? '2.4mm' : '3mm' }}; background-color: {{ $topBarBg }}; padding: 0; font-size: 0; line-height: 0;">&nbsp;</td>
        </tr>

        {{-- Row 2: Main Content --}}
        <tr>
            <td style="height: {{ $isLandscape ? '48.6mm' : '64.4mm' }}; vertical-align: top; padding: 0;">
                <div style="padding: {{ $isLandscape ? '1.6mm 2.4mm 0.8mm' : '2.2mm 2.4mm 1mm' }};">
                    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; border-bottom: 0.25mm solid #e2e8f0; padding-bottom: {{ $isLandscape ? '1mm' : '1.4mm' }};">
                        <tr>
                            @if(!empty($card['school_logo_path']))
                                <td style="width: {{ $isLandscape ? '8mm' : '9mm' }}; vertical-align: middle; padding-right: 1.5mm;">
                                    <img src="{{ $card['school_logo_path'] }}" alt="School Logo" style="width: {{ $isLandscape ? '6.8mm' : '7.8mm' }}; height: {{ $isLandscape ? '6.8mm' : '7.8mm' }}; border-radius: 50%; border: 0.2mm solid #e2e8f0; background: #ffffff;">
                                </td>
                            @endif
                            <td style="vertical-align: middle;">
                                <div style="font-size: {{ $isLandscape ? '2.05mm' : '2.3mm' }}; font-weight: 800; color: {{ $accentText }}; line-height: 1.1; text-transform: uppercase;">
                                    {{ $card['school_name'] }}
                                </div>
                                @if(!empty($card['school_address']))
                                    <div style="font-size: {{ $isLandscape ? '1.35mm' : '1.48mm' }}; color: #475569; line-height: 1.15; margin-top: 0.3mm;">
                                        {{ $card['school_address'] }}
                                    </div>
                                @endif
                                @if(!empty($card['school_contact']))
                                    <div style="font-size: {{ $isLandscape ? '1.35mm' : '1.48mm' }}; color: #334155; font-weight: 700; line-height: 1.15; margin-top: 0.2mm;">
                                        {{ $card['labels']['contact_number'] }}: {{ $card['school_contact'] }}
                                    </div>
                                @endif
                            </td>
                        </tr>
                    </table>

                    @include('tenant.students.id-cards.templates._back-body', [
                        'card' => $card,
                        'isLandscape' => $isLandscape,
                        'accentSoft' => $accentSoft,
                        'accentText' => $accentText,
                    ])
                </div>
            </td>
        </tr>

        @if(!$isLandscape)
            {{-- Row 3 (Portrait Only): Pinned Footer --}}
            <tr>
                <td style="height: 15mm; padding: 0; vertical-align: bottom; border-top: 0.2mm solid #e2e8f0; background-color: {{ $accentSoft }};">
                    <div style="padding: 0.8mm 2.4mm;">
                        @include('tenant.students.id-cards.templates._back-footer', [
                            'card' => $card,
                            'accentText' => $accentText,
                        ])
                    </div>
                </td>
            </tr>
        @endif

        {{-- Bottom Accent Bar --}}
        <tr>
            <td style="height: {{ $isLandscape ? '2.4mm' : '3mm' }}; background-color: {{ $bottomBarBg }}; padding: 0; font-size: 0; line-height: 0;">&nbsp;</td>
        </tr>
    @endif
</table>
