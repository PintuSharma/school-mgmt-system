<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $lookup['school']['name'] }} Board Results</title>
    <style>
        body {
            color: #334155;
            font-family: DejaVu Sans, sans-serif;
            font-size: 10px;
            margin: 0;
        }

        .page {
            padding: 18px 22px 26px;
        }

        .page-break {
            page-break-after: always;
        }

        .report-header {
            background: #15264f;
            border-bottom: 4px solid #d71920;
            color: #ffffff;
            padding: 12px 18px 10px;
            text-align: center;
        }

        .report-title {
            font-size: 16px;
            font-weight: 700;
            margin: 0;
        }

        .report-meta {
            color: #f2c55f;
            font-size: 9px;
            margin-top: 4px;
        }

        .section-title {
            color: #15264f;
            font-size: 13px;
            font-weight: 700;
            margin: 18px 0 10px;
        }

        table {
            border-collapse: collapse;
            width: 100%;
        }

        .summary-table th,
        .summary-table td,
        .students-table th,
        .students-table td,
        .subject-table th,
        .subject-table td,
        .toppers-table th,
        .toppers-table td,
        .legend-table td {
            border: 1px solid #e6eaf2;
            padding: 5px 6px;
        }

        .summary-table th,
        .students-table th,
        .subject-table th,
        .toppers-table th {
            background: #15264f;
            color: #ffffff;
            font-size: 8px;
            font-weight: 700;
            text-transform: uppercase;
        }

        .summary-table td,
        .subject-table td,
        .toppers-table td {
            background: #fbfdff;
            font-size: 9px;
            text-align: center;
        }

        .students-table td {
            font-size: 8px;
            text-align: center;
        }

        .students-table tbody tr:nth-child(odd) td,
        .subject-table tbody tr:nth-child(odd) td,
        .toppers-table tbody tr:nth-child(odd) td {
            background: #f8efe2;
        }

        .students-table tbody tr:nth-child(even) td,
        .subject-table tbody tr:nth-child(even) td,
        .toppers-table tbody tr:nth-child(even) td {
            background: #fffdfa;
        }

        .students-table .highlight td {
            background: #fff3c4;
        }

        .left {
            text-align: left;
        }

        .subject-head {
            line-height: 1.15;
            white-space: pre-line;
        }

        .spacer {
            height: 250px;
        }

        .footer {
            border-top: 1px solid #94a3b8;
            color: #64748b;
            font-size: 8px;
            margin-top: 26px;
            padding-top: 4px;
            width: 100%;
        }

        .footer td {
            border: none;
            padding: 0;
        }

        .charts-grid {
            margin-top: 12px;
            width: 100%;
        }

        .charts-grid td {
            border: none;
            padding: 0 12px 0 0;
            vertical-align: top;
            width: 50%;
        }

        .chart-panel {
            border: 1px solid #e6eaf2;
            padding: 10px;
        }

        .chart-title {
            color: #15264f;
            font-size: 11px;
            font-weight: 700;
            margin: 0 0 8px;
        }

        .legend-table {
            margin-top: 8px;
        }

        .legend-table td {
            font-size: 8px;
        }

        .legend-swatch {
            width: 12px;
        }
    </style>
</head>
<body>
    @php
        $divisionGraph = $lookup['report_summary']['graphs']['division'] ?? [];
        $subjectGraph = $lookup['report_summary']['graphs']['subject_pass'] ?? [];

        $buildPieSegments = function (array $items, array $colors): array {
            $total = collect($items)->sum(fn ($item) => (float) ($item['value'] ?? 0));
            $start = 0.0;

            return collect($items)
                ->filter(fn ($item) => (float) ($item['value'] ?? 0) > 0)
                ->values()
                ->map(function ($item, $index) use (&$start, $total, $colors) {
                    $value = (float) ($item['value'] ?? 0);
                    $angle = $total > 0 ? ($value / $total) * 360 : 0;
                    $segment = [
                        'label' => $item['label'] ?? 'Item',
                        'value' => $value,
                        'start' => $start,
                        'end' => $start + $angle,
                        'color' => $colors[$index % count($colors)],
                        'percent' => $total > 0 ? round(($value / $total) * 100, 2) : 0,
                    ];
                    $start += $angle;

                    return $segment;
                })
                ->all();
        };

        $describeArc = function (float $cx, float $cy, float $radius, float $startAngle, float $endAngle): string {
            $startRad = deg2rad($startAngle - 90);
            $endRad = deg2rad($endAngle - 90);
            $x1 = $cx + ($radius * cos($startRad));
            $y1 = $cy + ($radius * sin($startRad));
            $x2 = $cx + ($radius * cos($endRad));
            $y2 = $cy + ($radius * sin($endRad));
            $largeArc = ($endAngle - $startAngle) > 180 ? 1 : 0;

            return sprintf(
                'M %.2F %.2F L %.2F %.2F A %.2F %.2F 0 %d 1 %.2F %.2F Z',
                $cx,
                $cy,
                $x1,
                $y1,
                $radius,
                $radius,
                $largeArc,
                $x2,
                $y2,
            );
        };

        $divisionPie = $buildPieSegments($divisionGraph, ['#1d4ed8', '#059669', '#7c3aed', '#dc2626', '#f59e0b', '#475569']);
        $subjectPie = $buildPieSegments($subjectGraph, ['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#0ea5e9']);
    @endphp

    <div class="page page-break">
        <div class="report-header">
            <div class="report-title">{{ $lookup['school']['class_name'] }} Result of {{ !empty($lookup['school']['code']) ? '(' . $lookup['school']['code'] . ') ' : '' }}{{ $lookup['school']['name'] }}</div>
            <div class="report-meta">Year: {{ $lookup['school']['year'] }} &nbsp; | &nbsp; Class: {{ $lookup['school']['class_name'] }}</div>
        </div>

        <div class="section-title">Student List With Results</div>
        <table class="students-table">
            <thead>
                <tr>
                    <th>S.No.</th>
                    <th>Roll No.</th>
                    <th>Name</th>
                    <th>Father's Name</th>
                    @foreach ($lookup['subject_columns'] as $column)
                        <th class="subject-head">{!! nl2br(e($column['short_label'] ?? $column['label'])) !!}</th>
                    @endforeach
                    <th>Total Marks</th>
                    <th>Percentage</th>
                    <th>Result</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($lookup['students'] as $student)
                    <tr class="{{ $student['is_highlighted'] ? 'highlight' : '' }}">
                        <td>{{ $student['sn'] }}</td>
                        <td>{{ $student['roll_number'] }}</td>
                        <td class="left">{{ $student['student_name'] }}</td>
                        <td class="left">{{ $student['father_name'] }}</td>
                        @foreach ($lookup['subject_columns'] as $column)
                            <td>{{ $student['subjects'][$column['key']] ?? '-' }}</td>
                        @endforeach
                        <td>{{ $student['total_marks'] }}</td>
                        <td>{{ $student['percentage'] }}</td>
                        <td>{{ $student['result_status'] }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <table class="footer">
            <tr>
                <td style="text-align: center;">Generated by {{ config('app.name') }} board result module</td>
                <td style="text-align: right;">Page {PAGENO}</td>
            </tr>
        </table>
    </div>

    <div class="page">
        <div class="report-header">
            <div class="report-title">{{ $lookup['school']['class_name'] }} Result of {{ !empty($lookup['school']['code']) ? '(' . $lookup['school']['code'] . ') ' : '' }}{{ $lookup['school']['name'] }}</div>
            <div class="report-meta">Year: {{ $lookup['school']['year'] }} &nbsp; | &nbsp; Class: {{ $lookup['school']['class_name'] }}</div>
        </div>

        <div class="section-title">Result Summary</div>
        <table class="summary-table">
            <thead>
                <tr>
                    <th>Total</th>
                    <th>1st Div</th>
                    <th>2nd Div</th>
                    <th>3rd Div</th>
                    <th>Failed</th>
                    <th>Supp</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>{{ $lookup['summary']['total_students'] }}</td>
                    <td>{{ $lookup['report_summary']['division_buckets']['1st Div'] ?? 0 }}</td>
                    <td>{{ $lookup['report_summary']['division_buckets']['2nd Div'] ?? 0 }}</td>
                    <td>{{ $lookup['report_summary']['division_buckets']['3rd Div'] ?? 0 }}</td>
                    <td>{{ $lookup['report_summary']['division_buckets']['Failed'] ?? 0 }}</td>
                    <td>{{ $lookup['report_summary']['division_buckets']['Supp.'] ?? 0 }}</td>
                    </tr>
            </tbody>
        </table>

        <div class="section-title">Subject-wise Result Summary</div>
        <table class="subject-table">
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Total</th>
                    <th>Pass</th>
                    <th>Fail</th>
                    <th>Average</th>
                    <th>High</th>
                    <th>Low</th>
                    <th>Pass %</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($lookup['report_summary']['subject_analysis'] as $row)
                    <tr>
                        <td class="left">{{ $row['subject'] }}</td>
                        <td>{{ $row['total'] }}</td>
                        <td>{{ $row['pass'] }}</td>
                        <td>{{ $row['fail'] }}</td>
                        <td>{{ $row['avg'] }}</td>
                        <td>{{ $row['high'] }}</td>
                        <td>{{ $row['low'] }}</td>
                        <td>{{ $row['pass_percent'] }}%</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <div class="section-title">Class Toppers</div>
        <table class="toppers-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Roll No.</th>
                    <th>Name</th>
                    <th>Father's Name</th>
                    <th>Total Marks</th>
                    <th>Percentage</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($lookup['report_summary']['toppers'] as $topper)
                    <tr>
                        <td>{{ $topper['rank'] }}</td>
                        <td>{{ $topper['roll_number'] }}</td>
                        <td class="left">{{ $topper['student_name'] }}</td>
                        <td class="left">{{ $topper['father_name'] }}</td>
                        <td>{{ $topper['total_marks'] }}</td>
                        <td>{{ $topper['percentage'] }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <div class="section-title">Analysis Charts</div>
        <table class="charts-grid">
            <tr>
                <td>
                    <div class="chart-panel">
                        <div class="chart-title">Division Pie Chart</div>
                        <svg viewBox="0 0 220 220" width="180" height="180" style="display:block; margin:0 auto;">
                            @foreach ($divisionPie as $segment)
                                <path d="{{ $describeArc(110, 110, 86, $segment['start'], $segment['end']) }}" fill="{{ $segment['color'] }}"></path>
                            @endforeach
                            <circle cx="110" cy="110" r="42" fill="#ffffff"></circle>
                            <text x="110" y="106" text-anchor="middle" font-size="12" fill="#15264f">Total</text>
                            <text x="110" y="124" text-anchor="middle" font-size="18" font-weight="700" fill="#15264f">{{ $lookup['summary']['total_students'] }}</text>
                        </svg>
                        <table class="legend-table">
                            @foreach ($divisionPie as $segment)
                                <tr>
                                    <td class="legend-swatch" style="background: {{ $segment['color'] }};"></td>
                                    <td>{{ $segment['label'] }}</td>
                                    <td style="text-align: right;">{{ (int) $segment['value'] }}</td>
                                    <td style="text-align: right;">{{ number_format($segment['percent'], 2) }}%</td>
                                </tr>
                            @endforeach
                        </table>
                    </div>
                </td>
                <td>
                    <div class="chart-panel">
                        <div class="chart-title">Subject Coverage Pie Chart</div>
                        <svg viewBox="0 0 220 220" width="180" height="180" style="display:block; margin:0 auto;">
                            @foreach ($subjectPie as $segment)
                                <path d="{{ $describeArc(110, 110, 86, $segment['start'], $segment['end']) }}" fill="{{ $segment['color'] }}"></path>
                            @endforeach
                            <circle cx="110" cy="110" r="42" fill="#ffffff"></circle>
                            <text x="110" y="106" text-anchor="middle" font-size="12" fill="#15264f">Subjects</text>
                            <text x="110" y="124" text-anchor="middle" font-size="15" font-weight="700" fill="#15264f">{{ count($subjectPie) }}</text>
                        </svg>
                        <table class="legend-table">
                            @foreach ($subjectPie as $index => $segment)
                                @php $item = $subjectGraph[$index] ?? null; @endphp
                                <tr>
                                    <td class="legend-swatch" style="background: {{ $segment['color'] }};"></td>
                                    <td>{{ $segment['label'] }}</td>
                                    <td style="text-align: right;">{{ (int) $segment['value'] }}</td>
                                    <td style="text-align: right;">{{ number_format((float) ($item['pass_percent'] ?? 0), 2) }}%</td>
                                </tr>
                            @endforeach
                        </table>
                    </div>
                </td>
            </tr>
        </table>

        <table class="footer">
            <tr>
                <td style="text-align: center;">Generated by {{ config('app.name') }} board result module</td>
                <td style="text-align: right;">Page {PAGENO}</td>
            </tr>
        </table>
    </div>
</body>
</html>
