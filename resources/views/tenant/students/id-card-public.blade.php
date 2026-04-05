<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $student['name'] }} - Student ID Details</title>
    <style>
        body {
            background: linear-gradient(180deg, #e8f2ff 0%, #f8fbff 100%);
            color: #0f172a;
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 24px;
        }

        .shell {
            margin: 0 auto;
            max-width: 760px;
        }

        .card {
            background: #ffffff;
            border-radius: 24px;
            box-shadow: 0 20px 45px rgba(15, 23, 42, 0.12);
            overflow: hidden;
        }

        .hero {
            background: linear-gradient(135deg, #0f74da, #2ba7f0);
            color: #ffffff;
            padding: 24px;
            text-align: center;
        }

        .logo {
            background: #ffffff;
            border-radius: 999px;
            display: inline-flex;
            height: 80px;
            justify-content: center;
            margin-bottom: 16px;
            overflow: hidden;
            width: 80px;
        }

        .logo img {
            height: 100%;
            object-fit: contain;
            width: 100%;
        }

        .content {
            display: grid;
            gap: 24px;
            grid-template-columns: 160px minmax(0, 1fr);
            padding: 24px;
        }

        .photo {
            border: 4px solid #dbeafe;
            border-radius: 20px;
            height: 200px;
            overflow: hidden;
        }

        .photo img {
            height: 100%;
            object-fit: cover;
            width: 100%;
        }

        .placeholder {
            align-items: center;
            color: #64748b;
            display: flex;
            height: 100%;
            justify-content: center;
        }

        .grid {
            display: grid;
            gap: 14px;
            grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        }

        .item {
            background: #f8fafc;
            border-radius: 16px;
            padding: 14px 16px;
        }

        .label {
            color: #475569;
            font-size: 12px;
            font-weight: 700;
            margin-bottom: 6px;
            text-transform: uppercase;
        }

        .value {
            font-size: 16px;
            font-weight: 600;
            line-height: 1.45;
        }

        @media (max-width: 720px) {
            body {
                padding: 14px;
            }

            .content {
                grid-template-columns: 1fr;
            }

            .photo {
                height: 260px;
            }
        }
    </style>
</head>
<body>
    <div class="shell">
        <div class="card">
            <div class="hero">
                @if($school['logo_url'])
                    <div class="logo">
                        <img src="{{ $school['logo_url'] }}" alt="School Logo">
                    </div>
                @endif
                <h1 style="margin: 0 0 8px;">{{ $school['name'] }}</h1>
                @if($school['address'])
                    <div>{{ $school['address'] }}</div>
                @endif
                @if($school['contact'])
                    <div style="margin-top: 6px;">Contact: {{ $school['contact'] }}</div>
                @endif
            </div>

            <div class="content">
                <div class="photo">
                    @if($student['photo_url'])
                        <img src="{{ $student['photo_url'] }}" alt="{{ $student['name'] }}">
                    @else
                        <div class="placeholder">Student Photo</div>
                    @endif
                </div>

                <div class="grid">
                    <div class="item"><div class="label">Name / नाम</div><div class="value">{{ $student['name'] }}</div></div>
                    <div class="item"><div class="label">Father Name / पिता का नाम</div><div class="value">{{ $student['father_name'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Mother Name / माता का नाम</div><div class="value">{{ $student['mother_name'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Class / कक्षा</div><div class="value">{{ $student['class_name'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Session / सत्र</div><div class="value">{{ $student['session'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Roll No. / रोल नंबर</div><div class="value">{{ $student['roll_number'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Date of Birth / जन्म तिथि</div><div class="value">{{ $student['date_of_birth'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Gender / लिंग</div><div class="value">{{ $student['gender'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Admission No. / प्रवेश संख्या</div><div class="value">{{ $student['admission_number'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">NIC Code / एनआईसी कोड</div><div class="value">{{ $student['student_nic_code'] }}</div></div>
                    <div class="item"><div class="label">APAAR ID / अपार आईडी</div><div class="value">{{ $student['apaar_id'] ?: 'NA' }}</div></div>
                    <div class="item"><div class="label">Contact / संपर्क</div><div class="value">{{ $student['contact_number'] ?: 'NA' }}</div></div>
                    <div class="item" style="grid-column: 1 / -1;"><div class="label">Address / पता</div><div class="value">{{ $student['address'] ?: 'NA' }}</div></div>
                    @if($school['principal'])
                        <div class="item" style="grid-column: 1 / -1;"><div class="label">Principal / प्रधानाचार्य</div><div class="value">{{ $school['principal'] }}</div></div>
                    @endif
                </div>
            </div>
        </div>
    </div>
</body>
</html>
