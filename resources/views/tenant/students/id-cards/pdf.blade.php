<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student ID Cards</title>
    <style>
        @font-face {
            font-family: 'Lohit Devanagari';
            font-style: normal;
            font-weight: normal;
            src: url('{{ storage_path('fonts/Lohit-Devanagari.ttf') }}') format('truetype');
        }

        @page {
            margin: 0;
            size: {{ $page['width_mm'] }}mm {{ $page['height_mm'] }}mm;
        }

        body {
            color: #0f172a;
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            font-size: 7.8px;
            margin: 0;
        }

        .page {
            height: {{ $page['height_mm'] }}mm;
            page-break-after: always;
            position: relative;
            width: {{ $page['width_mm'] }}mm;
        }

        .page:last-child {
            page-break-after: auto;
        }

        .card {
            border: 0.35mm solid #c7d3e0;
            border-radius: 3.2mm;
            box-sizing: border-box;
            height: 100%;
            overflow: hidden;
            position: relative;
            width: 100%;
        }

        .watermark {
            align-items: center;
            color: rgba(225, 29, 72, 0.28);
            display: flex;
            font-size: 8.5mm;
            font-weight: 700;
            inset: 0;
            justify-content: center;
            letter-spacing: 1.2mm;
            pointer-events: none;
            position: absolute;
            text-align: center;
            text-transform: uppercase;
            transform: rotate(-28deg);
            z-index: 6;
        }

        .portrait {
            padding: 0;
        }

        .landscape {
            padding: 0;
        }

        .classic-wave {
            background: linear-gradient(180deg, #ffffff 0%, #f5faff 100%);
        }

        .school-pride {
            background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
        }

        .emerald-stripe {
            background: linear-gradient(180deg, #fcfffd 0%, #eefaf4 100%);
        }

        .sunrise-band {
            background: linear-gradient(180deg, #fffdf8 0%, #fff4e6 100%);
        }

        .royal-frame {
            background: linear-gradient(180deg, #fcfdff 0%, #eef3ff 100%);
        }

        .maroon-crest {
            background: linear-gradient(180deg, #fffafb 0%, #fef1f3 100%);
        }

        .portrait .top-band {
            height: 18mm;
        }

        .landscape .top-band {
            height: 14mm;
        }

        .classic-wave .top-band {
            background: linear-gradient(140deg, #1187da 0%, #1f66d6 55%, #ffffff 56%, #ffffff 100%);
            position: relative;
        }

        .classic-wave .top-band:after {
            background: linear-gradient(140deg, #6ec8f7 0%, #6ec8f7 28%, transparent 29%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .school-pride .top-band {
            background: #0d57e1;
            position: relative;
        }

        .emerald-stripe .top-band {
            background: linear-gradient(120deg, #0f8a5f 0%, #16a34a 52%, #e8fff4 53%, #e8fff4 100%);
            position: relative;
        }

        .emerald-stripe .top-band:after {
            background: linear-gradient(90deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.18) 18%, transparent 18%, transparent 31%, rgba(255,255,255,0.12) 31%, rgba(255,255,255,0.12) 36%, transparent 36%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .sunrise-band .top-band {
            background: linear-gradient(115deg, #f97316 0%, #fb923c 38%, #facc15 72%, #fff7dd 73%, #fff7dd 100%);
            position: relative;
        }

        .sunrise-band .top-band:after {
            background: radial-gradient(circle at right top, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0) 42%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .royal-frame .top-band {
            background: linear-gradient(90deg, #1d3b8f 0%, #365ed9 48%, #ecf1ff 49%, #ecf1ff 100%);
            position: relative;
        }

        .royal-frame .top-band:after {
            border-bottom: 0.5mm solid rgba(255,255,255,0.35);
            content: '';
            inset: 0;
            position: absolute;
        }

        .maroon-crest .top-band {
            background: linear-gradient(120deg, #7f1d1d 0%, #be123c 56%, #fff0f4 57%, #fff0f4 100%);
            position: relative;
        }

        .maroon-crest .top-band:after {
            background: linear-gradient(90deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.14) 24%, transparent 24%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .school-pride.landscape .top-band:after,
        .school-pride.portrait .top-band:after {
            background: linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(18,87,255,0.18) 65%, rgba(18,87,255,0.92) 66%, rgba(18,87,255,0.92) 100%);
            bottom: -12mm;
            content: '';
            height: 14mm;
            left: 0;
            position: absolute;
            width: 100%;
        }

        .logo {
            background: #fff;
            border-radius: 50%;
            object-fit: contain;
            z-index: 2;
        }

        .logo-cell {
            vertical-align: middle;
            width: 12mm;
        }

        .portrait .logo {
            display: block;
            height: 10mm;
            margin: 0;
            width: 10mm;
        }

        .landscape .logo {
            display: block;
            height: 9mm;
            margin: 0;
            width: 9mm;
        }

        .identity-title {
            font-weight: 700;
            letter-spacing: 0.35mm;
            text-align: right;
            text-transform: uppercase;
            z-index: 2;
        }

        .classic-wave .identity-title {
            color: #ffffff;
        }

        .school-pride .identity-title {
            color: #ffe827;
        }

        .emerald-stripe .identity-title {
            color: #ffffff;
        }

        .sunrise-band .identity-title {
            color: #7c2d12;
        }

        .royal-frame .identity-title {
            color: #ffffff;
        }

        .maroon-crest .identity-title {
            color: #fff1b8;
        }

        .identity-cell {
            vertical-align: middle;
        }

        .portrait .identity-title {
            font-size: 4.8mm;
        }

        .landscape .identity-title {
            font-size: 4.4mm;
        }

        .header-wrap {
            position: relative;
            z-index: 2;
        }

        .portrait .header-wrap {
            margin-top: -16mm;
            padding: 1.8mm 3mm 0;
        }

        .landscape .header-wrap {
            margin-top: -12.3mm;
            padding: 1.3mm 3mm 0;
        }

        .header-table,
        .content-table,
        .footer-table {
            border-collapse: collapse;
            width: 100%;
        }

        .header-table td,
        .content-table td,
        .footer-table td {
            padding: 0;
        }

        .school-name {
            font-weight: 700;
            line-height: 1.08;
            position: relative;
            text-align: center;
            z-index: 2;
        }

        .classic-wave .school-name {
            color: #1381c5;
        }

        .school-pride .school-name {
            color: #eff92f;
        }

        .emerald-stripe .school-name {
            color: #146c43;
        }

        .sunrise-band .school-name {
            color: #b45309;
        }

        .royal-frame .school-name {
            color: #2846a7;
        }

        .maroon-crest .school-name {
            color: #9f1239;
        }

        .portrait .school-name {
            font-size: 4.6mm;
            margin: 1.4mm 2.8mm 0;
        }

        .landscape .school-name {
            font-size: 4.8mm;
            margin: 0.8mm 10mm 0;
        }

        .school-meta {
            line-height: 1.25;
            position: relative;
            text-align: center;
            z-index: 2;
        }

        .classic-wave .school-meta {
            color: #3e556d;
        }

        .school-pride .school-meta {
            color: #ffffff;
        }

        .emerald-stripe .school-meta {
            color: #35594a;
        }

        .sunrise-band .school-meta {
            color: #7c5a1b;
        }

        .royal-frame .school-meta {
            color: #46598c;
        }

        .maroon-crest .school-meta {
            color: #6b3342;
        }

        .portrait .school-meta {
            font-size: 2.3mm;
            margin: 0.7mm 3.2mm 0;
        }

        .landscape .school-meta {
            font-size: 2.2mm;
            margin: 0.5mm 10mm 0;
        }

        .content {
            box-sizing: border-box;
            position: relative;
            z-index: 2;
        }

        .portrait .content {
            padding: 2.3mm 2.6mm 16mm;
        }

        .landscape .content {
            padding: 1.6mm 2.4mm 13mm;
        }

        .photo-box {
            background: #eef6ff;
            border-radius: 1.7mm;
            overflow: hidden;
            text-align: center;
        }

        .classic-wave .photo-box {
            background: #b8252f;
            border: 0.35mm solid #a81f2d;
        }

        .school-pride .photo-box {
            border: 0.35mm solid #25a1ef;
        }

        .emerald-stripe .photo-box {
            background: #e5f9ef;
            border: 0.35mm solid #27a36a;
        }

        .sunrise-band .photo-box {
            background: #fff1dc;
            border: 0.35mm solid #f59e0b;
        }

        .royal-frame .photo-box {
            background: #edf1ff;
            border: 0.35mm solid #3f67d8;
        }

        .maroon-crest .photo-box {
            background: #fff0f3;
            border: 0.35mm solid #be123c;
        }

        .portrait .photo-box {
            height: 24mm;
            width: 17mm;
        }

        .landscape .photo-box {
            height: 21mm;
            width: 15mm;
        }

        .photo-box img {
            height: 100%;
            object-fit: cover;
            width: 100%;
        }

        .photo-placeholder {
            color: #5b6b81;
            font-size: 2mm;
            line-height: 24mm;
            text-transform: uppercase;
        }

        .landscape .photo-placeholder {
            line-height: 21mm;
        }

        .photo-cell {
            vertical-align: top;
        }

        .portrait .photo-cell {
            width: 18.8mm;
        }

        .landscape .photo-cell {
            width: 16.8mm;
        }

        .portrait .details {
            min-height: 25mm;
        }

        .landscape .details {
            min-height: 22mm;
        }

        .details-cell {
            padding-left: 1.8mm;
            vertical-align: top;
        }

        .detail-line {
            margin-bottom: 0.85mm;
        }

        .detail-label {
            color: #34495e;
            font-weight: 700;
        }

        .detail-value {
            color: #0f172a;
            font-weight: 700;
        }

        .portrait .detail-line {
            font-size: 2.45mm;
            line-height: 1.14;
        }

        .landscape .detail-line {
            font-size: 2.18mm;
            line-height: 1.12;
        }

        .address-box {
            border-top: 0.2mm solid #d7e2ee;
        }

        .portrait .address-box {
            margin-top: 1.5mm;
            padding-top: 1mm;
        }

        .landscape .address-box {
            margin-top: 1mm;
            padding-top: 0.8mm;
        }

        .footer-zone {
            bottom: 2mm;
            left: 2.4mm;
            position: absolute;
            right: 2.4mm;
        }

        .footer-table {
            width: 100%;
        }

        .footer-table td {
            vertical-align: middle;
        }

        .qr-box {
            border: 0.25mm solid #cfd8e3;
            border-radius: 1.2mm;
            padding: 0.8mm;
            text-align: center;
        }

        .portrait .qr-box {
            width: 11mm;
        }

        .landscape .qr-box {
            width: 10mm;
        }

        .qr-box img {
            display: block;
            margin: 0 auto;
        }

        .portrait .qr-box img {
            height: 8mm;
            width: 8mm;
        }

        .landscape .qr-box img {
            height: 7mm;
            width: 7mm;
        }

        .qr-note {
            color: #55677a;
            font-size: 1.55mm;
            line-height: 1.15;
            margin-top: 0.4mm;
        }

        .signature-wrap {
            text-align: center;
            width: 100%;
        }

        .signature-box {
            margin: 0 auto 0.7mm;
        }

        .portrait .signature-box {
            height: 6mm;
            width: 17mm;
        }

        .landscape .signature-box {
            height: 5.3mm;
            width: 16mm;
        }

        .signature-box img {
            display: block;
            height: 100%;
            object-fit: contain;
            width: 100%;
        }

        .signature-label {
            font-size: 2.1mm;
            font-weight: 700;
        }

        .school-pride .signature-label {
            color: #ffe66c;
        }

        .classic-wave .signature-label {
            color: #1f2937;
        }

        .emerald-stripe .signature-label {
            color: #166534;
        }

        .sunrise-band .signature-label {
            color: #b45309;
        }

        .royal-frame .signature-label {
            color: #1d4ed8;
        }

        .maroon-crest .signature-label {
            color: #9f1239;
        }

        .principal-name {
            font-size: 1.8mm;
            margin-top: 0.2mm;
        }
    </style>
</head>
<body>
    @foreach($cards as $card)
        <div class="page">
            <div class="card {{ $card['template_key'] }} {{ $layoutMode }}">
                @if(!empty($watermarkText))
                    <div class="watermark">{{ $watermarkText }}</div>
                @endif

                <div class="top-band"></div>

                <div class="header-wrap">
                    <table class="header-table" cellspacing="0" cellpadding="0">
                        <tr>
                            <td class="logo-cell">
                                @if($card['school_logo_path'])
                                    <img class="logo" src="{{ $card['school_logo_path'] }}" alt="School Logo">
                                @endif
                            </td>
                            <td class="identity-cell">
                                <div class="identity-title">{{ $card['labels']['identity_card'] }}</div>
                            </td>
                        </tr>
                    </table>

                    <div class="school-name">{{ $card['school_name'] }}</div>
                    <div class="school-meta">
                        {{ $card['school_address'] }}
                        @if($card['school_contact'])
                            <br>Tel. : {{ $card['school_contact'] }}
                        @endif
                    </div>
                </div>

                <div class="content">
                    <table class="content-table" cellspacing="0" cellpadding="0">
                        <tr>
                            <td class="photo-cell">
                                <div class="photo-box">
                                    @if($card['student_photo_path'])
                                        <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}">
                                    @else
                                        <div class="photo-placeholder">{{ $card['labels']['photo'] }}</div>
                                    @endif
                                </div>
                            </td>
                            <td class="details-cell">
                                <div class="details">
                                    <div class="detail-line"><span class="detail-label">{{ $card['labels']['name'] }} :</span> <span class="detail-value">{{ $card['name'] }}</span></div>
                                    @if($card['father_name'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['father_name'] }} :</span> <span class="detail-value">{{ $card['father_name'] }}</span></div>
                                    @endif
                                    @if($card['mother_name'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['mother_name'] }} :</span> <span class="detail-value">{{ $card['mother_name'] }}</span></div>
                                    @endif
                                    @if($card['class_name'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['class_name'] }} :</span> <span class="detail-value">{{ $card['class_name'] }}</span></div>
                                    @endif
                                    @if($card['roll_number'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['roll_number'] }} :</span> <span class="detail-value">{{ $card['roll_number'] }}</span></div>
                                    @endif
                                    @if($card['session'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['session'] }} :</span> <span class="detail-value">{{ $card['session'] }}</span></div>
                                    @endif
                                    @if($card['date_of_birth'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['date_of_birth'] }} :</span> <span class="detail-value">{{ $card['date_of_birth'] }}</span></div>
                                    @endif
                                    @if($card['gender'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['gender'] }} :</span> <span class="detail-value">{{ $card['gender'] }}</span></div>
                                    @endif
                                    @if($card['admission_number'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['admission_number'] }} :</span> <span class="detail-value">{{ $card['admission_number'] }}</span></div>
                                    @endif
                                    <div class="detail-line"><span class="detail-label">{{ $card['labels']['student_nic_code'] }} :</span> <span class="detail-value">{{ $card['student_nic_code'] }}</span></div>
                                    @if($card['apaar_id'])
                                        <div class="detail-line"><span class="detail-label">{{ $card['labels']['apaar_id'] }} :</span> <span class="detail-value">{{ $card['apaar_id'] }}</span></div>
                                    @endif

                                    @if($card['address'] || $card['contact_number'])
                                        <div class="address-box">
                                            @if($card['address'])
                                                <div class="detail-line"><span class="detail-label">{{ $card['labels']['address'] }} :</span> <span class="detail-value">{{ $card['address'] }}</span></div>
                                            @endif
                                            @if($card['contact_number'])
                                                <div class="detail-line"><span class="detail-label">{{ $card['labels']['contact_number'] }} :</span> <span class="detail-value">{{ $card['contact_number'] }}</span></div>
                                            @endif
                                        </div>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    </table>
                </div>

                <div class="footer-zone">
                    <table class="footer-table" cellspacing="0" cellpadding="0">
                        <tr>
                            <td width="25%">
                                <div class="qr-box">
                                    <img src="{{ $card['qr_code'] }}" alt="QR Code">
                                    <div class="qr-note">{{ $card['labels']['scan_qr'] }}</div>
                                </div>
                            </td>
                            <td width="75%">
                                <div class="signature-wrap">
                                    <div class="signature-box">
                                        @if($card['principal_signature_path'])
                                            <img src="{{ $card['principal_signature_path'] }}" alt="Principal Signature">
                                        @endif
                                    </div>
                                    <div class="signature-label">{{ $card['labels']['principal'] }}</div>
                                    @if($card['principal_name'])
                                        <div class="principal-name">{{ $card['principal_name'] }}</div>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    </table>
                </div>
            </div>
        </div>
    @endforeach
</body>
</html>
