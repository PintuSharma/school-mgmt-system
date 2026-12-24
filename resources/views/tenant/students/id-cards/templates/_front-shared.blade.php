@php
    $isLandscape = ($layoutMode ?? 'portrait') === 'landscape';
    $layoutStyle = $layoutStyle ?? 'bold-split';
    $headerBg = $headerBg ?? '#1559bd';
    $headerText = $headerText ?? '#ffffff';
    $accent = $accent ?? '#1559bd';
    $accentSoft = $accentSoft ?? '#eff6ff';
    $accentText = $accentText ?? $accent;
    $cardBg = $cardBg ?? '#ffffff';
    $photoBorder = $photoBorder ?? $accent;
    $badgeBg = $badgeBg ?? '#ffffff';
    $badgeText = $badgeText ?? $accentText;
    $subAccent = $subAccent ?? $accent;
@endphp

@if($layoutStyle === 'dark-sidebar' && $isLandscape)
    {{-- STUDIO RED BLACK LANDSCAPE: Left Dark Sidebar + Right Content Panel --}}
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: #ffffff;">
        <tr>
            <td style="width: 28mm; height: 53.4mm; background-color: #111111; color: #ffffff; vertical-align: top; padding: 0; border-right: 0.9mm solid #db1f26;">
                <div style="padding: 2mm 1.8mm; text-align: center;">
                    @if(!empty($card['school_logo_path']))
                        <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 7mm; height: 7mm; border-radius: 50%; background: #ffffff; margin-bottom: 0.8mm;">
                    @endif
                    <div style="font-size: 1.7mm; font-weight: 800; color: #ffffff; line-height: 1.1; text-transform: uppercase;">{{ $card['school_name'] }}</div>
                    @if(!empty($card['school_contact']))
                        <div style="font-size: 1.25mm; color: #cbd5e1; margin-top: 0.35mm;">{{ $card['school_contact'] }}</div>
                    @endif

                    <div style="width: 15mm; height: 18.5mm; border: 0.45mm solid #db1f26; background: #1e293b; margin: 1.8mm auto 1mm;">
                        @if(!empty($card['student_photo_path']))
                            <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 15mm; height: 18.5mm; display: block;">
                        @else
                            <div style="padding-top: 8mm; font-size: 1.4mm; color: #94a3b8;">{{ $card['labels']['photo'] }}</div>
                        @endif
                    </div>
                    <div style="font-size: 1.85mm; font-weight: 800; color: #ffffff; line-height: 1.1;">{{ $card['name'] }}</div>
                    @if(!empty($card['class_name']))
                        <div style="display: inline-block; background: #db1f26; color: #ffffff; font-size: 1.35mm; font-weight: 700; padding: 0.35mm 1mm; margin-top: 0.6mm;">{{ $card['class_name'] }}</div>
                    @endif
                </div>
            </td>
            <td style="vertical-align: top; padding: 0;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="height: 7mm; background-color: #db1f26; color: #ffffff; padding: 0 2.2mm; vertical-align: middle;">
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="font-size: 1.85mm; font-weight: 800; color: #ffffff; text-transform: uppercase;">{{ $card['labels']['identity_card'] }}</td>
                                    @if(!empty($card['session']))
                                        <td style="text-align: right; font-size: 1.45mm; font-weight: 700; color: #ffe4e6;">{{ $card['labels']['session'] }}: {{ $card['session'] }}</td>
                                    @endif
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="height: 34.4mm; vertical-align: top; padding: 0;">
                            <div style="padding: 1.5mm 2.2mm 0.5mm;">
                                @include('tenant.students.id-cards.templates._front-details', [
                                    'card' => $card,
                                    'accentText' => '#b91c1c',
                                    'compact' => true,
                                    'keyWidth' => '18mm',
                                ])
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="height: 12mm; vertical-align: bottom; padding: 0; border-top: 0.2mm solid #e2e8f0; background-color: #fef2f2;">
                            <div style="padding: 0.6mm 2.2mm;">
                                @include('tenant.students.id-cards.templates._front-footer', [
                                    'card' => $card,
                                    'accentText' => '#b91c1c',
                                    'isLandscape' => true,
                                ])
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
@elseif($layoutStyle === 'left-stripe')
    {{-- EMERALD STRIPE: Full-Height Vertical Left Stripe --}}
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $cardBg }};">
        <tr>
            <td style="width: 3.5mm; height: {{ $isLandscape ? '53.4mm' : '85.4mm' }}; background-color: {{ $accent }}; padding: 0; font-size: 0;">&nbsp;</td>
            <td style="vertical-align: top; padding: 0;">
                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="height: {{ $isLandscape ? '10.5mm' : '13.5mm' }}; background-color: {{ $accentSoft }}; border-bottom: 0.45mm solid {{ $accent }}; padding: 0; vertical-align: middle;">
                            <div style="padding: 0.8mm 2.2mm;">
                                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                    <tr>
                                        @if(!empty($card['school_logo_path']))
                                            <td style="width: 8mm; vertical-align: middle; padding-right: 1.3mm;">
                                                <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 7mm; height: 7mm; border-radius: 50%; border: 0.2mm solid {{ $accent }}; background: #ffffff;">
                                            </td>
                                        @endif
                                        <td style="vertical-align: middle;">
                                            <div style="font-size: {{ $isLandscape ? '2.05mm' : '2.15mm' }}; font-weight: 800; color: {{ $accentText }}; line-height: 1.08; text-transform: uppercase;">{{ $card['school_name'] }}</div>
                                            @if(!empty($card['school_address']))
                                                <div style="font-size: 1.32mm; color: #475569; margin-top: 0.25mm;">{{ $card['school_address'] }}</div>
                                            @endif
                                        </td>
                                        <td style="width: 14mm; text-align: right; vertical-align: middle;">
                                            <span style="display: inline-block; background-color: {{ $accent }}; color: #ffffff; font-size: 1.35mm; font-weight: 800; padding: 0.45mm 1mm;">{{ $card['labels']['identity_card'] }}</span>
                                        </td>
                                    </tr>
                                </table>
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="height: {{ $isLandscape ? '30.9mm' : '58.9mm' }}; vertical-align: top; padding: 0;">
                            <div style="padding: {{ $isLandscape ? '1.2mm 2.2mm' : '1.8mm 2.2mm' }};">
                                @if($isLandscape)
                                    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                        <tr>
                                            <td style="width: 17mm; vertical-align: top; text-align: center; padding-right: 1.8mm;">
                                                <div style="width: 15mm; height: 19mm; border: 0.4mm solid {{ $photoBorder }}; background: {{ $accentSoft }}; margin: 0 auto;">
                                                    @if(!empty($card['student_photo_path']))
                                                        <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 15mm; height: 19mm; display: block;">
                                                    @else
                                                        <div style="padding-top: 8.5mm; font-size: 1.5mm; color: #64748b;">{{ $card['labels']['photo'] }}</div>
                                                    @endif
                                                </div>
                                                <div style="margin-top: 0.7mm; font-size: 1.75mm; font-weight: 800; color: {{ $accentText }};">{{ $card['name'] }}</div>
                                            </td>
                                            <td style="vertical-align: top;">
                                                @include('tenant.students.id-cards.templates._front-details', ['card' => $card, 'accentText' => $accentText, 'compact' => true])
                                            </td>
                                        </tr>
                                    </table>
                                @else
                                    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 1.6mm;">
                                        <tr>
                                            <td style="width: 17.5mm; vertical-align: middle;">
                                                <div style="width: 16mm; height: 20mm; border: 0.45mm solid {{ $photoBorder }}; background: {{ $accentSoft }};">
                                                    @if(!empty($card['student_photo_path']))
                                                        <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 16mm; height: 20mm; display: block;">
                                                    @else
                                                        <div style="padding-top: 8.5mm; font-size: 1.5mm; color: #64748b; text-align: center;">{{ $card['labels']['photo'] }}</div>
                                                    @endif
                                                </div>
                                            </td>
                                            <td style="vertical-align: middle; padding-left: 1.6mm;">
                                                <div style="font-size: 2.35mm; font-weight: 800; color: {{ $accentText }}; line-height: 1.1;">{{ $card['name'] }}</div>
                                                @if(!empty($card['class_name']))
                                                    <div style="font-size: 1.65mm; font-weight: 700; color: #0f172a; margin-top: 0.4mm;">{{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}</div>
                                                @endif
                                                @if(!empty($card['session']))
                                                    <div style="font-size: 1.5mm; color: #475569; margin-top: 0.25mm;">{{ $card['labels']['session'] }}: {{ $card['session'] }}</div>
                                                @endif
                                            </td>
                                        </tr>
                                    </table>
                                    @include('tenant.students.id-cards.templates._front-details', ['card' => $card, 'accentText' => $accentText])
                                @endif
                            </div>
                        </td>
                    </tr>
                    <tr>
                        <td style="height: {{ $isLandscape ? '12mm' : '13mm' }}; vertical-align: bottom; padding: 0; background-color: {{ $accentSoft }}; border-top: 0.25mm solid #d1fae5;">
                            <div style="padding: 0.6mm 2.2mm;">
                                @include('tenant.students.id-cards.templates._front-footer', ['card' => $card, 'accentText' => $accentText, 'isLandscape' => $isLandscape])
                            </div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
@else
    {{-- CLASSIC-CREST / BOLD-SPLIT / DARK-SIDEBAR (PORTRAIT) / DUAL-BAND / DOUBLE-FRAME / RIGHT-PHOTO --}}
    @php
        $outerBorder = $layoutStyle === 'classic-crest'
            ? "border: 0.55mm solid {$accent};"
            : ($layoutStyle === 'double-frame' ? "border: 0.7mm solid {$accent};" : '');
    @endphp
    <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; background-color: {{ $cardBg }}; {{ $outerBorder }}">
        {{-- Row 1: Header Band --}}
        <tr>
            <td style="height: {{ $isLandscape ? '10.5mm' : ($layoutStyle === 'classic-crest' ? '12.5mm' : '13.5mm') }}; background-color: {{ $headerBg }}; color: {{ $headerText }}; padding: 0; vertical-align: middle; @if($layoutStyle === 'dual-band') border-bottom: 0.9mm solid {{ $subAccent }}; @endif @if($layoutStyle === 'dark-sidebar') border-bottom: 0.9mm solid #db1f26; @endif">
                <div style="padding: {{ $isLandscape ? '0.8mm 2.4mm' : '1mm 2.2mm' }};">
                    @if($layoutStyle === 'classic-crest' && !$isLandscape)
                        <div style="text-align: center;">
                            @if(!empty($card['school_logo_path']))
                                <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: 6mm; height: 6mm; border-radius: 50%; background: #ffffff; margin-bottom: 0.3mm;">
                            @endif
                            <div style="font-family: Georgia, serif; font-size: 2.25mm; font-weight: 800; color: {{ $headerText }}; line-height: 1.08; text-transform: uppercase;">{{ $card['school_name'] }}</div>
                            @if(!empty($card['school_contact']))
                                <div style="font-size: 1.3mm; color: {{ $headerText }}; margin-top: 0.2mm;">{{ $card['school_contact'] }}</div>
                            @endif
                        </div>
                    @else
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            <tr>
                                @if(!empty($card['school_logo_path']))
                                    <td style="width: {{ $isLandscape ? '8.5mm' : '9mm' }}; vertical-align: middle; padding-right: 1.4mm;">
                                        <img src="{{ $card['school_logo_path'] }}" alt="Logo" style="width: {{ $isLandscape ? '7mm' : '7.8mm' }}; height: {{ $isLandscape ? '7mm' : '7.8mm' }}; border-radius: 50%; background: #ffffff; border: 0.25mm solid #ffffff;">
                                    </td>
                                @endif
                                <td style="vertical-align: middle;">
                                    <div style="font-size: {{ $isLandscape ? '2.15mm' : '2.25mm' }}; font-weight: 800; color: {{ $headerText }}; line-height: 1.08; text-transform: uppercase;">{{ $card['school_name'] }}</div>
                                    @if(!empty($card['school_address']) || !empty($card['school_contact']))
                                        <div style="font-size: {{ $isLandscape ? '1.28mm' : '1.35mm' }}; color: {{ $headerText }}; line-height: 1.12; margin-top: 0.25mm;">
                                            {{ $card['school_address'] }}
                                            @if(!empty($card['school_contact'])) {{ !empty($card['school_address']) ? ' · ' : '' }}{{ $card['school_contact'] }} @endif
                                        </div>
                                    @endif
                                </td>
                                <td style="width: {{ $isLandscape ? '21mm' : '14.5mm' }}; text-align: right; vertical-align: middle;">
                                    <span style="display: inline-block; background-color: {{ $badgeBg }}; color: {{ $badgeText }}; font-size: {{ $isLandscape ? '1.45mm' : '1.35mm' }}; font-weight: 800; padding: 0.45mm 1.1mm; text-transform: uppercase;">
                                        {{ $card['labels']['identity_card'] }}
                                    </span>
                                </td>
                            </tr>
                        </table>
                    @endif
                </div>
            </td>
        </tr>

        {{-- Row 2: Body (Unique Layout Per Theme) --}}
        <tr>
            <td style="height: {{ $isLandscape ? '29.5mm' : ($layoutStyle === 'classic-crest' ? '56.4mm' : '55.4mm') }}; vertical-align: top; padding: 0;">
                <div style="padding: {{ $isLandscape ? '1.2mm 2.4mm 0.5mm' : '1.6mm 2.2mm 0.6mm' }};">
                    @if($isLandscape)
                        <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                            <tr>
                                @if($layoutStyle === 'right-photo')
                                    <td style="vertical-align: top; padding-right: 2mm;">
                                        @include('tenant.students.id-cards.templates._front-details', ['card' => $card, 'accentText' => $accentText, 'compact' => true, 'showNameRow' => true])
                                    </td>
                                    <td style="width: 17.5mm; vertical-align: top; text-align: center;">
                                        <div style="width: 15.5mm; height: 19.5mm; border: 0.45mm solid {{ $photoBorder }}; background: {{ $accentSoft }}; margin: 0 auto;">
                                            @if(!empty($card['student_photo_path']))
                                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 15.5mm; height: 19.5mm; display: block;">
                                            @else
                                                <div style="padding-top: 8.5mm; font-size: 1.5mm; color: #64748b;">{{ $card['labels']['photo'] }}</div>
                                            @endif
                                        </div>
                                        @if(!empty($card['class_name']))
                                            <div style="margin-top: 0.7mm; font-size: 1.45mm; font-weight: 800; color: {{ $accentText }};">{{ $card['class_name'] }}</div>
                                        @endif
                                    </td>
                                @else
                                    <td style="width: 18mm; vertical-align: top; text-align: center; padding-right: 2mm;">
                                        <div style="width: 15.5mm; height: 19.5mm; border: 0.45mm solid {{ $photoBorder }}; background: {{ $accentSoft }}; margin: 0 auto;">
                                            @if(!empty($card['student_photo_path']))
                                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 15.5mm; height: 19.5mm; display: block;">
                                            @else
                                                <div style="padding-top: 8.5mm; font-size: 1.5mm; color: #64748b;">{{ $card['labels']['photo'] }}</div>
                                            @endif
                                        </div>
                                        <div style="margin-top: 0.7mm; font-size: 1.8mm; font-weight: 800; color: {{ $accentText }}; line-height: 1.1;">{{ $card['name'] }}</div>
                                        @if(!empty($card['class_name']))
                                            <div style="margin-top: 0.25mm; font-size: 1.4mm; font-weight: 700; color: #475569;">{{ $card['class_name'] }}</div>
                                        @endif
                                    </td>
                                    <td style="vertical-align: top;">
                                        @include('tenant.students.id-cards.templates._front-details', ['card' => $card, 'accentText' => $accentText, 'compact' => true])
                                    </td>
                                @endif
                            </tr>
                        </table>
                    @else
                        {{-- Portrait Body Variants --}}
                        @if($layoutStyle === 'right-photo')
                            {{-- MAROON CREST PORTRAIT: Top Name Banner + Left Details / Right Photo --}}
                            <div style="background-color: {{ $accentSoft }}; border-left: 0.8mm solid {{ $accent }}; padding: 1mm 1.5mm; margin-bottom: 1.6mm;">
                                <div style="font-size: 2.3mm; font-weight: 800; color: {{ $accentText }}; line-height: 1.1;">{{ $card['name'] }}</div>
                                @if(!empty($card['class_name']) || !empty($card['session']))
                                    <div style="font-size: 1.55mm; font-weight: 700; color: #475569; margin-top: 0.25mm;">
                                        {{ collect([$card['class_name'] ?? null, !empty($card['session']) ? $card['labels']['session'].': '.$card['session'] : null])->filter()->join(' · ') }}
                                    </div>
                                @endif
                            </div>
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse;">
                                <tr>
                                    <td style="vertical-align: top; padding-right: 1.5mm;">
                                        @include('tenant.students.id-cards.templates._front-details', ['card' => $card, 'accentText' => $accentText, 'keyWidth' => '15mm', 'fontSize' => '1.6mm'])
                                    </td>
                                    <td style="width: 15.5mm; vertical-align: top; text-align: center;">
                                        <div style="width: 14.5mm; height: 18.5mm; border: 0.45mm solid {{ $photoBorder }}; background: {{ $accentSoft }};">
                                            @if(!empty($card['student_photo_path']))
                                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 14.5mm; height: 18.5mm; display: block;">
                                            @else
                                                <div style="padding-top: 8mm; font-size: 1.4mm; color: #64748b;">{{ $card['labels']['photo'] }}</div>
                                            @endif
                                        </div>
                                    </td>
                                </tr>
                            </table>
                        @elseif($layoutStyle === 'bold-split')
                            {{-- SCHOOL PRIDE PORTRAIT: Left Photo + Right Name/Class header, full-width details below --}}
                            <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; margin-bottom: 1.6mm;">
                                <tr>
                                    <td style="width: 17.5mm; vertical-align: middle;">
                                        <div style="width: 16mm; height: 20mm; border: 0.5mm solid {{ $photoBorder }}; background: {{ $accentSoft }};">
                                            @if(!empty($card['student_photo_path']))
                                                <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 16mm; height: 20mm; display: block;">
                                            @else
                                                <div style="padding-top: 8.5mm; font-size: 1.5mm; color: #64748b; text-align: center;">{{ $card['labels']['photo'] }}</div>
                                            @endif
                                        </div>
                                    </td>
                                    <td style="vertical-align: middle; padding-left: 1.8mm;">
                                        <div style="font-size: 2.4mm; font-weight: 800; color: {{ $accentText }}; line-height: 1.1;">{{ $card['name'] }}</div>
                                        @if(!empty($card['class_name']))
                                            <div style="font-size: 1.65mm; font-weight: 700; color: #0f172a; margin-top: 0.45mm;">{{ $card['labels']['class_name'] }}: {{ $card['class_name'] }}</div>
                                        @endif
                                        @if(!empty($card['session']))
                                            <div style="font-size: 1.55mm; font-weight: 600; color: #475569; margin-top: 0.3mm;">{{ $card['labels']['session'] }}: {{ $card['session'] }}</div>
                                        @endif
                                    </td>
                                </tr>
                            </table>
                            @include('tenant.students.id-cards.templates._front-details', ['card' => $card, 'accentText' => $accentText])
                        @else
                            {{-- CLASSIC-CREST / DARK-SIDEBAR / DUAL-BAND / DOUBLE-FRAME: Centered Photo via <table align="center"> --}}
                            @if($layoutStyle === 'classic-crest')
                                <table cellspacing="0" cellpadding="0" style="width: 100%; border-collapse: collapse; border-bottom: 0.25mm solid #cbd5e1; margin-bottom: 1.2mm; padding-bottom: 0.6mm;">
                                    <tr>
                                        <td style="font-size: 1.55mm; font-weight: 700; color: {{ $accentText }}; width: 50%;">{{ $card['labels']['session'] }}: {{ $card['session'] ?? $card['academic_session'] }}</td>
                                        <td style="font-size: 1.55mm; font-weight: 700; color: {{ $accentText }}; text-align: right; width: 50%;">{{ $card['labels']['class_name'] }}: {{ $card['class_name'] ?? '-' }}</td>
                                    </tr>
                                </table>
                            @endif
                            <table align="center" cellspacing="0" cellpadding="0" style="border-collapse: collapse; margin: 0 auto 1.2mm;">
                                <tr>
                                    <td style="width: 16mm; height: 19.5mm; border: {{ $layoutStyle === 'dark-sidebar' ? '0.6mm solid #db1f26' : '0.45mm solid '.$photoBorder }}; background-color: {{ $accentSoft }}; text-align: center; vertical-align: middle; padding: 0;">
                                        @if(!empty($card['student_photo_path']))
                                            <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}" style="width: 16mm; height: 19.5mm; display: block;">
                                        @else
                                            <span style="font-size: 1.6mm; color: #64748b; text-transform: uppercase;">{{ $card['labels']['photo'] }}</span>
                                        @endif
                                    </td>
                                </tr>
                            </table>
                            <div style="text-align: center; margin-bottom: 1.2mm;">
                                <div style="font-size: 2.3mm; font-weight: 800; color: {{ $accentText }}; line-height: 1.1;">{{ $card['name'] }}</div>
                                @if($layoutStyle !== 'classic-crest' && (!empty($card['class_name']) || !empty($card['session'])))
                                    <div style="font-size: 1.55mm; font-weight: 700; color: #475569; margin-top: 0.25mm;">
                                        {{ collect([$card['class_name'] ?? null, !empty($card['session']) ? $card['labels']['session'].': '.$card['session'] : null])->filter()->join(' · ') }}
                                    </div>
                                @endif
                            </div>
                            @include('tenant.students.id-cards.templates._front-details', ['card' => $card, 'accentText' => $accentText])
                        @endif
                    @endif
                </div>
            </td>
        </tr>

        {{-- Row 3: Footer (QR Code + Principal Signature) --}}
        <tr>
            <td style="height: {{ $isLandscape ? '11mm' : '13.5mm' }}; padding: 0; vertical-align: bottom; border-top: 0.2mm solid #e2e8f0; background-color: {{ $accentSoft }};">
                <div style="padding: {{ $isLandscape ? '0.5mm 2.4mm' : '0.8mm 2.2mm' }};">
                    @include('tenant.students.id-cards.templates._front-footer', ['card' => $card, 'accentText' => $accentText, 'isLandscape' => $isLandscape])
                </div>
            </td>
        </tr>

        {{-- Row 4: Bottom Accent Bar --}}
        <tr>
            <td style="height: {{ $isLandscape ? '2.4mm' : '3mm' }}; background-color: {{ $accent }}; padding: 0; font-size: 0; line-height: 0;">&nbsp;</td>
        </tr>
    </table>
@endif
