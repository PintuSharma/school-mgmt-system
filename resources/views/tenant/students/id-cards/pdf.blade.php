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
            position: absolute;
            z-index: 2;
        }

        .portrait .logo {
            height: 10mm;
            left: 3mm;
            top: 2.4mm;
            width: 10mm;
        }

        .landscape .logo {
            height: 9mm;
            left: 3mm;
            top: 2mm;
            width: 9mm;
        }

        .identity-title {
            font-weight: 700;
            letter-spacing: 0.35mm;
            position: absolute;
            text-transform: uppercase;
            z-index: 2;
        }

        .classic-wave .identity-title {
            color: #ffffff;
        }

        .school-pride .identity-title {
            color: #ffe827;
        }

        .portrait .identity-title {
            font-size: 4.8mm;
            right: 3mm;
            top: 3.2mm;
        }

        .landscape .identity-title {
            font-size: 4.4mm;
            right: 3mm;
            top: 2.5mm;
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

        .portrait .school-name {
            font-size: 4.6mm;
            margin: 1.5mm 3.5mm 0;
        }

        .landscape .school-name {
            font-size: 4.8mm;
            margin: -10.5mm 13mm 0 13mm;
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

        .portrait .school-meta {
            font-size: 2.3mm;
            margin: 0.9mm 3.5mm 0;
        }

        .landscape .school-meta {
            font-size: 2.2mm;
            margin: 0.6mm 12mm 0;
        }

        .content {
            box-sizing: border-box;
            position: relative;
            z-index: 2;
        }

        .portrait .content {
            padding: 2.5mm 2.6mm 2.2mm;
        }

        .landscape .content {
            padding: 1.8mm 2.4mm 1.6mm;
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

        .portrait .photo-box {
            height: 24mm;
            width: 17mm;
        }

        .landscape .photo-box {
            float: left;
            height: 21mm;
            margin-right: 2mm;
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

        .portrait .details {
            margin-left: 19.5mm;
            min-height: 25mm;
        }

        .landscape .details {
            min-height: 22mm;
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
            clear: both;
        }

        .portrait .address-box {
            margin-top: 1.6mm;
        }

        .landscape .address-box {
            margin-top: 1.1mm;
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
            vertical-align: bottom;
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
        }

        .signature-box {
            margin: 0 auto 0.5mm;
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

                @if($card['school_logo_path'])
                    <img class="logo" src="{{ $card['school_logo_path'] }}" alt="School Logo">
                @endif

                <div class="identity-title">{{ $card['labels']['identity_card'] }}</div>
                <div class="school-name">{{ $card['school_name'] }}</div>
                <div class="school-meta">
                    {{ $card['school_address'] }}
                    @if($card['school_contact'])
                        <br>Tel. : {{ $card['school_contact'] }}
                    @endif
                </div>

                <div class="content">
                    <div class="photo-box">
                        @if($card['student_photo_path'])
                            <img src="{{ $card['student_photo_path'] }}" alt="{{ $card['name'] }}">
                        @else
                            <div class="photo-placeholder">{{ $card['labels']['photo'] }}</div>
                        @endif
                    </div>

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
                    </div>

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
