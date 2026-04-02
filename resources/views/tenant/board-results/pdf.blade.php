<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $lookup['school']['name'] }} Board Results</title>
    <style>
        body {
            color: #0f172a;
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            margin: 0;
        }

        .header {
            background: #172554;
            color: #fff;
            padding: 16px 20px;
            text-align: center;
        }

        .header h1 {
            font-size: 20px;
            margin: 0;
        }

        .header p {
            font-size: 12px;
            margin: 6px 0 0;
        }

        .summary {
            margin: 12px 0;
            width: 100%;
        }

        .summary td {
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            font-size: 10px;
            padding: 8px;
            text-align: center;
        }

        table {
            border-collapse: collapse;
            width: 100%;
        }

        th,
        td {
            border: 1px solid #cbd5e1;
            padding: 6px;
        }

        th {
            background: #1e3a8a;
            color: #fff;
            font-size: 9px;
            text-transform: uppercase;
        }

        td {
            font-size: 9px;
        }

        .highlight {
            background: #fef3c7;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>{{ $lookup['school']['name'] }}</h1>
        <p>
            Class: {{ $lookup['school']['class_name'] }}
            | Year: {{ $lookup['school']['year'] }}
            | Board: {{ $lookup['school']['board'] }}
            @if (! empty($lookup['school']['code']))
                | School Code: {{ $lookup['school']['code'] }}
            @endif
        </p>
    </div>

    <table class="summary">
        <tr>
            <td>Total Students<br><strong>{{ $lookup['summary']['total_students'] }}</strong></td>
            <td>Passed<br><strong>{{ $lookup['summary']['pass_count'] }}</strong></td>
            <td>Failed<br><strong>{{ $lookup['summary']['fail_count'] }}</strong></td>
            <td>Average %<br><strong>{{ $lookup['summary']['average_percentage'] ?? '-' }}</strong></td>
            <td>Topper<br><strong>{{ $lookup['summary']['topper_name'] ?? '-' }}</strong></td>
        </tr>
    </table>

    <table>
        <thead>
            <tr>
                <th>S.No.</th>
                <th>Roll No.</th>
                <th>Name</th>
                <th>Father's Name</th>
                <th>Group</th>
                @foreach ($lookup['subject_columns'] as $column)
                    <th>{{ $column['label'] }}</th>
                @endforeach
                <th>Total</th>
                <th>%</th>
                <th>Result</th>
                <th>Division</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($lookup['students'] as $student)
                <tr class="{{ $student['is_highlighted'] ? 'highlight' : '' }}">
                    <td>{{ $student['sn'] }}</td>
                    <td>{{ $student['roll_number'] }}</td>
                    <td>{{ $student['student_name'] }}</td>
                    <td>{{ $student['father_name'] }}</td>
                    <td>{{ $student['group_name'] }}</td>
                    @foreach ($lookup['subject_columns'] as $column)
                        <td>{{ $student['subjects'][$column['key']] ?? '-' }}</td>
                    @endforeach
                    <td>{{ $student['total_marks'] }}</td>
                    <td>{{ $student['percentage'] }}</td>
                    <td>{{ $student['result_status'] }}</td>
                    <td>{{ $student['division'] }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>
