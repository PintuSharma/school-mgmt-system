<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Fee Receipt {{ $receipt['receipt_number'] }}</title>
    <style>
        body {
            font-family: sans-serif;
            color: #0f172a;
            font-size: 13px;
        }
        .sheet {
            border: 1px solid #cbd5e1;
            border-radius: 18px;
            padding: 24px;
        }
        .header {
            border-bottom: 2px solid #0f766e;
            padding-bottom: 16px;
            margin-bottom: 20px;
        }
        .eyebrow {
            text-transform: uppercase;
            letter-spacing: 0.18em;
            font-size: 10px;
            color: #475569;
        }
        .title {
            font-size: 28px;
            font-weight: bold;
            margin-top: 8px;
        }
        .grid {
            width: 100%;
            border-collapse: collapse;
            margin-top: 18px;
        }
        .grid td {
            border: 1px solid #e2e8f0;
            padding: 10px 12px;
            vertical-align: top;
        }
        .label {
            width: 28%;
            color: #475569;
            font-weight: bold;
            background: #f8fafc;
        }
        .summary {
            margin-top: 24px;
            width: 100%;
            border-collapse: collapse;
        }
        .summary th,
        .summary td {
            border: 1px solid #e2e8f0;
            padding: 10px 12px;
            text-align: left;
        }
        .summary th {
            background: #ecfeff;
            color: #134e4a;
        }
        .footer {
            margin-top: 28px;
            display: table;
            width: 100%;
        }
        .footer-cell {
            display: table-cell;
            width: 50%;
            vertical-align: top;
        }
        .signature {
            text-align: right;
        }
    </style>
</head>
<body>
    <div class="sheet">
        <div class="header">
            <div class="eyebrow">Fee receipt</div>
            <div class="title">{{ $receipt['school_name'] }}</div>
            <div>Receipt No. {{ $receipt['receipt_number'] }}</div>
        </div>

        <table class="grid">
            <tr>
                <td class="label">Student name</td>
                <td>{{ $receipt['student_name'] }}</td>
                <td class="label">Admission no.</td>
                <td>{{ $receipt['admission_number'] ?: '-' }}</td>
            </tr>
            <tr>
                <td class="label">Class</td>
                <td>{{ $receipt['class_name'] ?: '-' }}</td>
                <td class="label">Session</td>
                <td>{{ $receipt['session_name'] ?: '-' }}</td>
            </tr>
            <tr>
                <td class="label">Fee title</td>
                <td>{{ $receipt['title'] }}</td>
                <td class="label">Status</td>
                <td>{{ strtoupper($receipt['status']) }}</td>
            </tr>
            <tr>
                <td class="label">Payment method</td>
                <td>{{ $receipt['payment_method'] }}</td>
                <td class="label">Paid at</td>
                <td>{{ $receipt['paid_at'] }}</td>
            </tr>
            <tr>
                <td class="label">Reference</td>
                <td>{{ $receipt['payment_reference'] ?: '-' }}</td>
                <td class="label">Collected by</td>
                <td>{{ $receipt['collector_name'] ?: '-' }}</td>
            </tr>
        </table>

        <table class="summary">
            <thead>
                <tr>
                    <th>Particular</th>
                    <th>Amount (INR)</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Base fee amount</td>
                    <td>{{ number_format((float) $receipt['base_amount'], 2) }}</td>
                </tr>
                <tr>
                    <td>Exempted amount</td>
                    <td>{{ number_format((float) $receipt['exempted_amount'], 2) }}</td>
                </tr>
                <tr>
                    <td>Paid amount</td>
                    <td>{{ number_format((float) $receipt['paid_amount'], 2) }}</td>
                </tr>
            </tbody>
        </table>

        @if(!empty($receipt['exemption_reason']))
            <p><strong>Exemption reason:</strong> {{ $receipt['exemption_reason'] }}</p>
        @endif

        <div class="footer">
            <div class="footer-cell">
                <div class="eyebrow">School account</div>
                <div>{{ $receipt['account']['account_name'] ?: 'Not set' }}</div>
                <div>{{ $receipt['account']['bank_name'] ?: 'Bank name not set' }}</div>
                <div>{{ $receipt['account']['account_number'] ?: 'Account number not set' }}</div>
                <div>{{ $receipt['account']['ifsc_code'] ?: 'IFSC not set' }}</div>
                <div>{{ $receipt['account']['upi_id'] ?: 'UPI not set' }}</div>
            </div>
            <div class="footer-cell signature">
                <div>Authorized signatory</div>
                <div style="margin-top: 56px; border-top: 1px solid #94a3b8; padding-top: 8px;">
                    School office
                </div>
            </div>
        </div>
    </div>
</body>
</html>
