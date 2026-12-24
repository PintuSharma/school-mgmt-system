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
            padding: 0;
        }

        .page {
            box-sizing: border-box;
            height: {{ $page['height_mm'] }}mm;
            overflow: hidden;
            position: relative;
            width: {{ $page['width_mm'] }}mm;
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
            bottom: 0;
            color: rgba(225, 29, 72, 0.12);
            font-size: 6.8mm;
            font-weight: 700;
            left: 0;
            letter-spacing: 0.9mm;
            pointer-events: none;
            position: absolute;
            text-align: center;
            top: 0;
            text-transform: uppercase;
            transform: rotate(-32deg);
            transform-origin: center center;
            width: 100%;
            z-index: 0;
        }

        .watermark span {
            display: inline-block;
            line-height: 1;
            margin-top: 42%;
            white-space: nowrap;
        }

        .card > :not(.watermark) {
            position: relative;
            z-index: 1;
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

        .card.classic-wave {
            border: none;
            border-radius: 0;
        }

        .school-pride {
            background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%);
        }

        .studio-red-black {
            background: #ffffff;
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
            height: 15mm;
        }

        .landscape .top-band {
            height: 11.5mm;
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

        .studio-red-black .top-band {
            background: linear-gradient(90deg, #db1f26 0%, #ef2c2c 68%, #ffffff 68%, #ffffff 100%);
            position: relative;
        }

        .studio-red-black .top-band:before {
            background: linear-gradient(135deg, #101010 0%, #101010 28%, transparent 28%);
            content: '';
            inset: 0 auto 0 0;
            position: absolute;
            width: 16mm;
        }

        .studio-red-black .top-band:after {
            background:
                linear-gradient(135deg, transparent 0 28%, #db1f26 28% 40%, transparent 40% 52%, #101010 52% 64%, transparent 64%),
                linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 100%);
            content: '';
            inset: 0 auto 0 0;
            position: absolute;
            width: 24mm;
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

        .studio-red-black .identity-title {
            color: #ffffff;
            font-weight: 800;
            letter-spacing: 0.22mm;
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

        .studio-red-black .school-name {
            color: #d81921;
            font-weight: 800;
            text-transform: uppercase;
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

        .studio-red-black .school-meta {
            color: #3b3b3b;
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

        .studio-red-black .photo-box {
            background: #ffffff;
            border: 0.55mm solid #d81b23;
            border-radius: 50%;
            box-shadow: inset 0 0 0 0.5mm #efefef;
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

        .studio-red-black.portrait .photo-box {
            height: 17.5mm;
            width: 17.5mm;
        }

        .landscape .photo-box {
            height: 21mm;
            width: 15mm;
        }

        .studio-red-black.landscape .photo-box {
            height: 16mm;
            width: 16mm;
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

        .studio-red-black .detail-label {
            color: #111111;
            font-weight: 800;
        }

        .detail-value {
            color: #0f172a;
            font-weight: 700;
        }

        .studio-red-black .detail-value {
            color: #505050;
            font-weight: 700;
        }

        .portrait .detail-line {
            font-size: 2.05mm;
            line-height: 1.1;
            margin-bottom: 0.45mm;
        }

        .studio-red-black.portrait .detail-line {
            margin-bottom: 0.55mm;
        }

        .landscape .detail-line {
            font-size: 1.82mm;
            line-height: 1.06;
            margin-bottom: 0.32mm;
        }

        .studio-red-black .details-cell {
            padding-left: 2.2mm;
        }

        .studio-red-black.portrait .details {
            min-height: 24mm;
            padding-top: 0.6mm;
            text-align: center;
        }

        .studio-red-black.landscape .details {
            min-height: 20mm;
            padding-top: 0.4mm;
        }

        .studio-red-black.portrait .details-cell {
            padding-left: 0;
        }

        .studio-red-black.portrait .content-table td {
            display: block;
            width: auto;
        }

        .studio-red-black.portrait .photo-cell {
            padding-bottom: 1.4mm;
            text-align: center;
            width: auto;
        }

        .studio-red-black.portrait .photo-box {
            margin: 0 auto;
        }

        .address-box {
            border-top: 0.2mm solid #d7e2ee;
        }

        .studio-red-black .address-box {
            border-top: 0.3mm solid #ececec;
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

        .studio-red-black .footer-zone {
            bottom: 0;
            left: 0;
            padding: 2mm 2.4mm 2.2mm;
            right: 0;
        }

        .studio-red-black .footer-zone:before {
            background: linear-gradient(90deg, #db1f26 0%, #ef2c2c 70%, #ffffff 70%, #ffffff 100%);
            content: '';
            height: 4.2mm;
            inset: auto 0 0 0;
            position: absolute;
            z-index: -1;
        }

        .studio-red-black .footer-zone:after {
            background:
                linear-gradient(135deg, #111111 0%, #111111 32%, transparent 32%),
                linear-gradient(135deg, transparent 0 18%, #db1f26 18% 30%, transparent 30% 42%, #111111 42% 54%, transparent 54%);
            content: '';
            height: 7mm;
            inset: auto auto 0 0;
            position: absolute;
            width: 18mm;
            z-index: -1;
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

        .studio-red-black .qr-box {
            background: #ffffff;
            border: 0.25mm solid #e7e7e7;
            border-radius: 1.6mm;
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
            color: #0d57e1;
        }

        .studio-red-black .signature-label {
            color: #1f1f1f;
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

        .studio-red-black .principal-name {
            color: #555555;
        }

        .studio-shell {
            box-sizing: border-box;
            height: 100%;
            position: relative;
            width: 100%;
        }

        .studio-shell.portrait {
            padding: 4.2mm 3.2mm 5mm;
        }

        .studio-shell.landscape {
            padding: 3mm 3.2mm 3.4mm;
        }

        .studio-shell .studio-accent-top,
        .studio-shell .studio-accent-bottom {
            height: 3.8mm;
            left: 0;
            position: absolute;
            right: 0;
        }

        .studio-shell .studio-accent-top {
            top: 0;
        }

        .studio-shell .studio-accent-bottom {
            bottom: 0;
        }

        .studio-shell .studio-accent-top:before,
        .studio-shell .studio-accent-bottom:before {
            background: linear-gradient(90deg, #d61e25 0%, #ef2f33 62%, #ffffff 62%, #ffffff 100%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .studio-shell .studio-accent-top:after,
        .studio-shell .studio-accent-bottom:after {
            background:
                linear-gradient(135deg, #111111 0%, #111111 34%, transparent 34%),
                linear-gradient(135deg, transparent 0 18%, #d61e25 18% 32%, transparent 32% 46%, #111111 46% 60%, transparent 60%);
            content: '';
            height: 100%;
            left: 0;
            position: absolute;
            top: 0;
            width: 18mm;
        }

        .studio-shell.landscape .studio-accent-top,
        .studio-shell.landscape .studio-accent-bottom {
            height: 3.2mm;
        }

        .studio-brand {
            position: relative;
            z-index: 1;
        }

        .studio-brand-grid {
            width: 100%;
        }

        .studio-brand-grid td {
            vertical-align: middle;
        }

        .studio-brand-logo {
            background: #ffffff;
            border-radius: 50%;
            display: block;
            object-fit: contain;
        }

        .studio-shell.portrait .studio-brand-logo {
            height: 8.8mm;
            width: 8.8mm;
        }

        .studio-shell.landscape .studio-brand-logo {
            height: 7.4mm;
            width: 7.4mm;
        }

        .studio-brand-tag {
            color: #d61e25;
            font-size: 2.05mm;
            font-weight: 800;
            letter-spacing: 0.16mm;
            text-transform: uppercase;
        }

        .studio-brand-contact {
            color: #666666;
            font-size: 1.6mm;
            margin-top: 0.4mm;
        }

        .studio-brand-contact span {
            color: #111111;
            font-weight: 700;
        }

        .studio-id-badge {
            background: #111111;
            border-radius: 999px;
            color: #ffffff;
            display: inline-block;
            font-size: 1.55mm;
            font-weight: 700;
            letter-spacing: 0.18mm;
            padding: 0.9mm 2.2mm;
            text-transform: uppercase;
        }

        .studio-school-title {
            color: #d61e25;
            font-weight: 900;
            letter-spacing: 0.1mm;
            line-height: 1.04;
            text-transform: uppercase;
        }

        .studio-shell.portrait .studio-school-title {
            font-size: 3.6mm;
            margin-top: 2.2mm;
            text-align: center;
        }

        .studio-shell.landscape .studio-school-title {
            font-size: 3mm;
            margin-top: 1.2mm;
        }

        .studio-school-subtitle {
            color: #575757;
            line-height: 1.22;
        }

        .studio-shell.portrait .studio-school-subtitle {
            font-size: 1.72mm;
            margin-top: 0.8mm;
            text-align: center;
        }

        .studio-shell.landscape .studio-school-subtitle {
            font-size: 1.58mm;
            margin-top: 0.55mm;
        }

        .studio-photo-stack {
            text-align: center;
        }

        .studio-shell.portrait .studio-photo-stack {
            margin-top: 2mm;
        }

        .studio-shell.landscape .studio-photo-stack {
            margin-top: 1.2mm;
        }

        .studio-photo-frame {
            background: #ffffff;
            border: 0.7mm solid #d61e25;
            border-radius: 50%;
            box-shadow: inset 0 0 0 0.45mm #efefef;
            margin: 0 auto;
            overflow: hidden;
        }

        .studio-shell.portrait .studio-photo-frame {
            height: 18mm;
            width: 18mm;
        }

        .studio-shell.landscape .studio-photo-frame {
            height: 15.5mm;
            width: 15.5mm;
        }

        .studio-photo-frame img {
            height: 100%;
            object-fit: cover;
            width: 100%;
        }

        .studio-photo-placeholder {
            color: #7a7a7a;
            display: block;
            font-size: 1.8mm;
            line-height: 18mm;
            text-transform: uppercase;
        }

        .studio-shell.landscape .studio-photo-placeholder {
            line-height: 15.5mm;
        }

        .studio-student-name {
            color: #d61e25;
            font-weight: 900;
            letter-spacing: 0.08mm;
            line-height: 1.08;
            text-transform: uppercase;
        }

        .studio-shell.portrait .studio-student-name {
            font-size: 3.35mm;
            margin-top: 1.6mm;
            text-align: center;
        }

        .studio-shell.landscape .studio-student-name {
            font-size: 2.95mm;
            margin-top: 1.1mm;
            text-align: left;
        }

        .studio-student-subtitle {
            color: #666666;
            font-size: 1.55mm;
            margin-top: 0.35mm;
        }

        .studio-shell.portrait .studio-student-subtitle {
            text-align: center;
        }

        .studio-detail-table {
            width: 100%;
        }

        .studio-detail-table td {
            border-bottom: 0.18mm solid #ececec;
            padding: 0.75mm 0;
            vertical-align: top;
        }

        .studio-shell.landscape .studio-detail-table td {
            padding: 0.62mm 0;
        }

        .studio-detail-key {
            color: #111111;
            font-size: 1.78mm;
            font-weight: 800;
            text-transform: uppercase;
            width: 28%;
        }

        .studio-shell.landscape .studio-detail-key {
            font-size: 1.58mm;
            width: 31%;
        }

        .studio-detail-value {
            color: #4f4f4f;
            font-size: 1.78mm;
            font-weight: 700;
            line-height: 1.18;
            padding-left: 1.1mm;
        }

        .studio-shell.landscape .studio-detail-value {
            font-size: 1.58mm;
        }

        .studio-detail-section {
            margin-top: 1.8mm;
        }

        .studio-shell.landscape .studio-detail-section {
            margin-top: 1.2mm;
        }

        .studio-footer-grid {
            margin-top: 2.1mm;
            width: 100%;
        }

        .studio-footer-grid td {
            vertical-align: bottom;
        }

        .studio-shell.landscape .studio-footer-grid {
            margin-top: 1.3mm;
        }

        .studio-qr-box {
            background: #ffffff;
            border: 0.22mm solid #e5e5e5;
            border-radius: 1.4mm;
            padding: 0.8mm;
            text-align: center;
        }

        .studio-shell.portrait .studio-qr-box {
            width: 10.8mm;
        }

        .studio-shell.landscape .studio-qr-box {
            width: 9.4mm;
        }

        .studio-qr-box img {
            display: block;
            margin: 0 auto;
        }

        .studio-shell.portrait .studio-qr-box img {
            height: 7.7mm;
            width: 7.7mm;
        }

        .studio-shell.landscape .studio-qr-box img {
            height: 6.7mm;
            width: 6.7mm;
        }

        .studio-qr-note {
            color: #666666;
            font-size: 1.3mm;
            line-height: 1.15;
            margin-top: 0.35mm;
        }

        .studio-sign-area {
            text-align: right;
        }

        .studio-shell.portrait .studio-sign-area {
            text-align: center;
        }

        .studio-sign-box {
            height: 5.8mm;
            margin-left: auto;
            width: 16mm;
        }

        .studio-shell.portrait .studio-sign-box {
            margin: 0 auto;
            width: 17mm;
        }

        .studio-shell.landscape .studio-sign-box {
            height: 4.9mm;
            width: 14.5mm;
        }

        .studio-sign-box img {
            display: block;
            height: 100%;
            object-fit: contain;
            width: 100%;
        }

        .studio-sign-line {
            border-top: 0.25mm solid #808080;
            margin: 0.25mm 0 0.5mm auto;
            width: 16.5mm;
        }

        .studio-shell.portrait .studio-sign-line {
            margin: 0.25mm auto 0.5mm;
        }

        .studio-sign-label {
            color: #111111;
            font-size: 1.65mm;
            font-weight: 800;
            text-transform: uppercase;
        }

        .studio-sign-name {
            color: #666666;
            font-size: 1.42mm;
            margin-top: 0.2mm;
        }

        .studio-shell.landscape .studio-layout {
            width: 100%;
        }

        .studio-shell.landscape .studio-layout td {
            vertical-align: top;
        }

        .studio-side-panel {
            width: 20mm;
        }

        .studio-shell.landscape .studio-mid-panel {
            padding: 0 2mm;
        }

        .studio-shell.landscape .studio-right-panel {
            width: 19mm;
        }

        .back-shell {
            box-sizing: border-box;
            height: 100%;
            padding: 4mm 3mm 5mm;
            position: relative;
            width: 100%;
        }

        .landscape.back-face .back-shell {
            padding: 3mm 3mm 3.6mm;
        }

        .back-accent-top,
        .back-accent-bottom {
            height: 3.8mm;
            left: 0;
            position: absolute;
            right: 0;
        }

        .landscape.back-face .back-accent-top,
        .landscape.back-face .back-accent-bottom {
            height: 3.1mm;
        }

        .back-accent-top {
            top: 0;
        }

        .back-accent-bottom {
            bottom: 0;
        }

        .back-brand-table,
        .back-meta-table {
            width: 100%;
        }

        .back-logo {
            background: #ffffff;
            border-radius: 50%;
            display: block;
            height: 8.2mm;
            object-fit: contain;
            width: 8.2mm;
        }

        .landscape.back-face .back-logo {
            height: 7mm;
            width: 7mm;
        }

        .back-brand-title {
            font-size: 2.45mm;
            font-weight: 800;
            line-height: 1.08;
            text-transform: uppercase;
        }

        .landscape.back-face .back-brand-title {
            font-size: 2.1mm;
        }

        .back-brand-subtitle {
            color: #5a5a5a;
            font-size: 1.48mm;
            line-height: 1.18;
            margin-top: 0.45mm;
        }

        .back-meta-table {
            margin-top: 2.1mm;
        }

        .landscape.back-face .back-meta-table {
            margin-top: 1.5mm;
        }

        .back-meta-table td {
            padding: 0.55mm 0;
            vertical-align: top;
        }

        .back-meta-label {
            color: #111111;
            font-size: 1.8mm;
            font-weight: 800;
            width: 36%;
        }

        .back-meta-value {
            color: #4f4f4f;
            font-size: 1.8mm;
            font-weight: 700;
        }

        .landscape.back-face .back-meta-label,
        .landscape.back-face .back-meta-value {
            font-size: 1.56mm;
        }

        .back-terms-wrap {
            margin-top: 2.2mm;
        }

        .landscape.back-face .back-terms-wrap {
            margin-top: 1.5mm;
        }

        .back-terms-title {
            font-size: 2.08mm;
            font-weight: 800;
            margin-bottom: 1mm;
        }

        .landscape.back-face .back-terms-title {
            font-size: 1.8mm;
            margin-bottom: 0.7mm;
        }

        .back-term-item {
            margin-bottom: 0.95mm;
            padding-left: 3mm;
            position: relative;
        }

        .back-term-dot {
            border-radius: 50%;
            height: 1.55mm;
            left: 0;
            position: absolute;
            top: 0.55mm;
            width: 1.55mm;
        }

        .back-term-text {
            color: #555555;
            display: block;
            font-size: 1.56mm;
            line-height: 1.2;
        }

        .landscape.back-face .back-term-text {
            font-size: 1.38mm;
        }

        .back-signature-area {
            bottom: 5.5mm;
            position: absolute;
            right: 3mm;
            text-align: center;
            width: 19mm;
        }

        .landscape.back-face .back-signature-area {
            bottom: 4.2mm;
            width: 17mm;
        }

        .back-signature-box {
            height: 5.4mm;
            margin: 0 auto 0.4mm;
            width: 15mm;
        }

        .landscape.back-face .back-signature-box {
            height: 4.6mm;
            width: 13.5mm;
        }

        .back-signature-box img {
            display: block;
            height: 100%;
            object-fit: contain;
            width: 100%;
        }

        .back-signature-line {
            border-top: 0.22mm solid #848484;
            margin: 0 auto 0.45mm;
            width: 15mm;
        }

        .back-signature-label {
            color: #111111;
            font-size: 1.52mm;
            font-weight: 800;
            text-transform: uppercase;
        }

        .back-signature-name {
            color: #666666;
            font-size: 1.34mm;
            margin-top: 0.2mm;
        }

        .classic-wave.back-face .back-accent-top:before,
        .classic-wave.back-face .back-accent-bottom:before {
            background: linear-gradient(90deg, #1088da 0%, #2763d7 70%, #ffffff 70%, #ffffff 100%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .classic-wave.back-face .back-accent-bottom:after {
            background: linear-gradient(90deg, #2b5ac1 0%, #3b82f6 50%, #6ec8f7 100%);
            border-top-left-radius: 8mm;
            content: '';
            height: 6mm;
            position: absolute;
            right: 0;
            top: -2.8mm;
            width: 22mm;
        }

        .classic-wave.back-face .back-brand-title,
        .classic-wave.back-face .back-terms-title {
            color: #1565c0;
        }

        .classic-wave.back-face .back-term-dot {
            background: #2b7fff;
            border: 0.2mm solid #8bd3ff;
        }

        .classic-wave .cw-front-shell {
            box-sizing: border-box;
            height: 100%;
            padding: 1.6mm 1.6mm 1.4mm;
            position: relative;
            width: 100%;
        }

        .classic-wave .cw-front-card {
            background: #fffdfa;
            border: none;
            border-radius: 2.4mm;
            box-sizing: border-box;
            height: 100%;
            overflow: hidden;
            padding: 1.5mm 1.7mm 1.3mm;
            position: relative;
        }

        .classic-wave .cw-front-header {
            background: #124a9f;
            border-radius: 2.1mm 2.1mm 0 0;
            color: #ffffff;
            margin: -1.7mm -1.9mm 0;
            padding: 0.55mm 1.3mm 0.85mm;
            position: relative;
            text-align: center;
        }

        .classic-wave .cw-front-header:before,
        .classic-wave .cw-front-header:after {
            background: rgba(255, 255, 255, 0.82);
            content: '';
            height: 0.18mm;
            position: absolute;
            top: 2.7mm;
            width: 10.5mm;
        }

        .classic-wave .cw-front-header:before {
            left: 1.1mm;
        }

        .classic-wave .cw-front-header:after {
            right: 1.1mm;
        }

        .classic-wave .cw-front-crest {
            background: #124a9f;
            border: 0.22mm solid rgba(255, 255, 255, 0.85);
            border-radius: 1.4mm 1.4mm 2.1mm 2.1mm;
            color: #ffffff;
            display: inline-block;
            font-size: 2mm;
            font-weight: 700;
            height: 3.4mm;
            line-height: 3mm;
            margin-bottom: 0.2mm;
            position: relative;
            width: 4.4mm;
        }

        .classic-wave .cw-front-title {
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 2.65mm;
            font-weight: 700;
            letter-spacing: 0.02mm;
            line-height: 0.9;
            text-transform: uppercase;
        }

        .classic-wave .cw-front-stripe {
            border-bottom: 0.26mm solid #a61d1d;
            border-top: 0.26mm solid #a61d1d;
            margin: 0 -1.9mm;
        }

        .classic-wave .cw-front-meta {
            border-bottom: 0.22mm solid #ccd3df;
            color: #1a2650;
            font-size: 1.48mm;
            font-weight: 700;
            margin-top: 0.45mm;
            padding: 0.3mm 0 0.35mm;
            table-layout: fixed;
            width: 100%;
        }

        .classic-wave .cw-front-meta-item {
            width: 50%;
        }

        .classic-wave .cw-front-meta-label {
            display: inline-block;
            min-width: 7.5mm;
        }

        .classic-wave .cw-front-meta-sep {
            display: inline-block;
            text-align: center;
            width: 1.5mm;
        }

        .classic-wave .cw-front-meta-value {
            display: inline-block;
        }

        .classic-wave .cw-front-photo {
            background: #dce8f7;
            border: 0.22mm solid #9aa8c0;
            height: 12.5mm;
            margin: 0.8mm auto 0.55mm;
            overflow: hidden;
            width: 10.2mm;
        }

        .classic-wave .cw-front-photo img {
            height: 100%;
            object-fit: cover;
            width: 100%;
        }

        .classic-wave .cw-front-photo-placeholder {
            color: #5a6781;
            display: block;
            font-size: 1mm;
            line-height: 12.5mm;
            text-align: center;
            text-transform: uppercase;
        }

        .classic-wave .cw-front-table {
            margin-top: 0;
            table-layout: fixed;
            width: 100%;
        }

        .classic-wave .cw-front-table td {
            border-bottom: 0.18mm solid #c7ccd6;
            padding: 0.2mm 0;
            vertical-align: top;
        }

        .classic-wave .cw-front-key {
            color: #1b2650;
            font-size: 1.28mm;
            font-weight: 700;
            width: 30%;
        }

        .classic-wave .cw-front-sep {
            color: #1b2650;
            font-size: 1.28mm;
            font-weight: 700;
            text-align: center;
            width: 5%;
        }

        .classic-wave .cw-front-value {
            color: #1b2650;
            font-size: 1.28mm;
            font-weight: 700;
            line-height: 1.02;
        }

        .classic-wave .cw-front-footer {
            margin-top: 0.3mm;
        }

        .classic-wave .cw-front-signature {
            text-align: right;
        }

        .classic-wave .cw-front-sign-image {
            height: 3.2mm;
            margin-left: auto;
            width: 11mm;
        }

        .classic-wave .cw-front-sign-image img {
            display: block;
            height: 100%;
            object-fit: contain;
            width: 100%;
        }

        .classic-wave .cw-front-sign-line {
            border-top: 0.22mm solid #8a8a8a;
            margin-left: auto;
            width: 11mm;
        }

        .classic-wave .cw-front-sign-label {
            color: #111111;
            font-size: 1.9mm;
            font-style: italic;
            font-weight: 700;
            line-height: 1;
            margin-top: -0.1mm;
        }

        .classic-wave .cw-back-shell {
            box-sizing: border-box;
            height: 100%;
            padding: 1.6mm 1.6mm 1.4mm;
            position: relative;
            width: 100%;
        }

        .classic-wave .cw-back-card {
            background: #fffdfa;
            border: none;
            border-radius: 2.4mm;
            box-sizing: border-box;
            height: 100%;
            overflow: hidden;
            padding: 2.3mm 2.1mm 2.1mm;
            position: relative;
        }

        .classic-wave .cw-back-rule,
        .classic-wave .cw-back-bottom-rule {
            border-top: 0.22mm solid #1c5db2;
            left: 1.8mm;
            position: absolute;
            right: 1.8mm;
        }

        .classic-wave .cw-back-rule {
            top: 1.7mm;
        }

        .classic-wave .cw-back-bottom-rule {
            bottom: 1.7mm;
        }

        .classic-wave .cw-back-title {
            color: #124a9f;
            font-family: Georgia, 'Times New Roman', serif;
            font-size: 4.25mm;
            font-weight: 700;
            line-height: 1;
            margin-top: 1.9mm;
            text-align: center;
            text-transform: uppercase;
        }

        .classic-wave .cw-back-title-rule {
            border-top: 0.22mm solid #1c5db2;
            margin-top: 1.1mm;
        }

        .classic-wave .cw-back-qr {
            background: #ffffff;
            border: 0.18mm solid #e0e0e0;
            height: 22mm;
            margin: 2mm auto 1mm;
            padding: 1mm;
            width: 22mm;
        }

        .classic-wave .cw-back-qr img {
            display: block;
            height: 100%;
            width: 100%;
        }

        .classic-wave .cw-back-note {
            color: #505050;
            font-size: 1.74mm;
            font-style: italic;
            line-height: 1.18;
            text-align: center;
        }

        .classic-wave .cw-back-section {
            border-top: 0.18mm solid #c7ccd6;
            color: #1b2650;
            margin-top: 1.6mm;
            padding-top: 1.05mm;
        }

        .classic-wave .cw-back-section-title {
            font-size: 1.98mm;
            font-weight: 700;
            margin-bottom: 0.5mm;
        }

        .classic-wave .cw-back-section-body,
        .classic-wave .cw-back-validity {
            color: #1b2650;
            font-size: 1.9mm;
            line-height: 1.25;
        }

        .classic-wave .cw-back-validity-row {
            margin-bottom: 0.45mm;
        }

        .classic-wave .cw-back-sign {
            bottom: 3.1mm;
            position: absolute;
            right: 2.7mm;
            text-align: center;
            width: 18mm;
        }

        .classic-wave .cw-back-sign-image {
            height: 5.2mm;
            margin: 0 auto;
            width: 16mm;
        }

        .classic-wave .cw-back-sign-image img {
            display: block;
            height: 100%;
            object-fit: contain;
            width: 100%;
        }

        .classic-wave .cw-back-sign-line {
            border-top: 0.22mm solid #8a8a8a;
            margin: 0 auto 0.35mm;
            width: 16mm;
        }

        .classic-wave .cw-back-sign-script {
            color: #111111;
            font-size: 3.25mm;
            font-style: italic;
            font-weight: 700;
            line-height: 1;
        }

        .classic-wave .cw-back-sign-role {
            color: #111111;
            font-size: 1.8mm;
            font-weight: 700;
            margin-top: 0.35mm;
        }

        .school-pride.back-face .back-accent-top:before,
        .school-pride.back-face .back-accent-bottom:before {
            background: linear-gradient(115deg, #f59e0b 0%, #fbbf24 52%, #fff7d1 52%, #fff7d1 100%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .school-pride.back-face .back-brand-title,
        .school-pride.back-face .back-terms-title {
            color: #d97706;
        }

        .school-pride.back-face .back-term-dot {
            background: #f59e0b;
            border: 0.2mm solid #fde68a;
        }

        .emerald-stripe.back-face .back-accent-top:before,
        .emerald-stripe.back-face .back-accent-bottom:before {
            background: linear-gradient(90deg, #65a30d 0%, #84cc16 58%, #ffffff 58%, #ffffff 100%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .emerald-stripe.back-face .back-accent-bottom:after {
            background: radial-gradient(circle at right bottom, #84cc16 0%, #84cc16 38%, transparent 39%);
            content: '';
            height: 15mm;
            position: absolute;
            right: 0;
            top: -11.5mm;
            width: 15mm;
        }

        .emerald-stripe.back-face .back-brand-title,
        .emerald-stripe.back-face .back-terms-title {
            color: #4d7c0f;
        }

        .emerald-stripe.back-face .back-term-dot {
            background: #65a30d;
            border: 0.2mm solid #bef264;
        }

        .sunrise-band.back-face .back-accent-top:before,
        .sunrise-band.back-face .back-accent-bottom:before {
            background: linear-gradient(90deg, #f97316 0%, #fb923c 55%, #facc15 100%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .sunrise-band.back-face .back-brand-title,
        .sunrise-band.back-face .back-terms-title {
            color: #d97706;
        }

        .sunrise-band.back-face .back-term-dot {
            background: #fb923c;
            border: 0.2mm solid #fdba74;
        }

        .royal-frame.back-face .back-accent-top:before,
        .royal-frame.back-face .back-accent-bottom:before {
            background: linear-gradient(90deg, #f97316 0%, #fb923c 24%, #1f4fd1 24%, #1d3b8f 100%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .royal-frame.back-face .back-brand-title,
        .royal-frame.back-face .back-terms-title {
            color: #1e40af;
        }

        .royal-frame.back-face .back-term-dot {
            background: #fb923c;
            border: 0.2mm solid #ffedd5;
        }

        .maroon-crest.back-face .back-accent-top:before,
        .maroon-crest.back-face .back-accent-bottom:before {
            background: linear-gradient(90deg, #e11d2f 0%, #ef4444 68%, #ffffff 68%, #ffffff 100%);
            content: '';
            inset: 0;
            position: absolute;
        }

        .maroon-crest.back-face .back-accent-top:after,
        .maroon-crest.back-face .back-accent-bottom:after {
            background:
                linear-gradient(135deg, #111111 0%, #111111 34%, transparent 34%),
                linear-gradient(135deg, transparent 0 18%, #ef4444 18% 30%, transparent 30% 42%, #111111 42% 54%, transparent 54%);
            content: '';
            height: 100%;
            left: 0;
            position: absolute;
            top: 0;
            width: 18mm;
        }

        .maroon-crest.back-face .back-brand-title,
        .maroon-crest.back-face .back-terms-title {
            color: #c81e1e;
        }

        .maroon-crest.back-face .back-term-dot {
            background: #ef4444;
            border: 0.2mm solid #fecaca;
        }
    </style>
</head>
<body>
    @php
        $fallbackTemplate = 'tenant.students.id-cards.templates.classic-wave.'.$layoutMode;
    @endphp
    @foreach($cards as $card)
        @php
            $templateView = 'tenant.students.id-cards.templates.'.$card['template_key'].'.'.$layoutMode;
        @endphp
        <div class="page">
            <div class="card {{ $card['template_key'] }} {{ $layoutMode }}">
                @include(view()->exists($templateView) ? $templateView : $fallbackTemplate, [
                    'card' => $card,
                    'layoutMode' => $layoutMode,
                ])
            </div>
        </div>
        @php
            $backTemplateView = 'tenant.students.id-cards.templates.'.$card['template_key'].'.'.$layoutMode.'-back';
            $hasBackTemplate = view()->exists($backTemplateView);
        @endphp
        @if($hasBackTemplate)
            <pagebreak />
            <div class="page">
                <div class="card {{ $card['template_key'] }} {{ $layoutMode }} back-face">
                    @include($backTemplateView, [
                        'card' => $card,
                        'layoutMode' => $layoutMode,
                    ])
                </div>
            </div>
        @endif
        @if(! $loop->last)
            <pagebreak />
        @endif
    @endforeach
</body>
</html>
