<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $timetable['title'] }}</title>
    <style>
        @font-face {
            font-family: 'Lohit Devanagari';
            font-style: normal;
            font-weight: normal;
            src: url('{{ storage_path('fonts/Lohit-Devanagari.ttf') }}') format('truetype');
        }

        @page {
            margin: 10mm;
        }

        body {
            color: #111827;
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            font-size: 12px;
            margin: 0;
        }

        .page {
            page-break-after: always;
        }

        .page:last-child {
            page-break-after: auto;
        }

        .header {
            margin-bottom: 8mm;
            text-align: center;
        }

        .school {
            font-size: 16px;
            font-weight: 700;
        }

        .title {
            font-size: 20px;
            font-weight: 700;
            margin-top: 4px;
        }

        .subtitle {
            font-size: 12px;
            margin-top: 2px;
        }

        .meta {
            font-size: 11px;
            margin-top: 5px;
        }

        .day-title {
            border: 1px solid #111827;
            font-size: 14px;
            font-weight: 700;
            margin-bottom: 4mm;
            padding: 5px 6px;
            text-align: center;
        }

        table {
            border-collapse: collapse;
            width: 100%;
        }

        th,
        td {
            border: 1px solid #111827;
            padding: 6px 5px;
            vertical-align: top;
        }

        th {
            font-size: 11px;
            font-weight: 700;
            text-align: center;
        }

        .class-col {
            font-weight: 700;
            text-align: center;
            width: 90px;
        }

        .cell {
            font-size: 10px;
            line-height: 1.4;
            min-height: 42px;
            text-align: center;
        }

        .muted {
            color: #4b5563;
            font-size: 9px;
        }

        .teacher {
            font-size: 9px;
            margin-top: 3px;
        }

        .note {
            font-size: 9px;
            margin-top: 3px;
        }

        .empty {
            color: #9ca3af;
        }

        .footer {
            font-size: 10px;
            margin-top: 4mm;
            text-align: right;
        }
    </style>
</head>
<body>
@foreach ($timetable['day_tables'] as $dayTable)
    <div class="page">
        <div class="header">
            <div class="school">{{ $timetable['school_name'] }}</div>
            <div class="title">{{ $timetable['title_hi'] ?: $timetable['title_en'] ?: $timetable['title'] }}</div>
            @if (($timetable['language_mode'] ?? 'bilingual') === 'bilingual' && ! empty($timetable['title_hi']) && ! empty($timetable['title_en']))
                <div class="subtitle">{{ $timetable['title_en'] }}</div>
            @endif
            <div class="meta">
                @if (! empty($timetable['academic_session']))
                    Session: {{ $timetable['academic_session'] }}
                @endif
                @if (! empty($timetable['created_at']))
                    | Generated: {{ $timetable['created_at'] }}
                @endif
            </div>
        </div>

        <div class="day-title">
            {{ $dayTable['label_hi'] ?: $dayTable['label_en'] }}
            @if (($timetable['language_mode'] ?? 'bilingual') === 'bilingual' && ! empty($dayTable['label_hi']))
                <span class="muted">({{ $dayTable['label_en'] }})</span>
            @endif
        </div>

        <table>
            <thead>
                <tr>
                    <th class="class-col">Class</th>
                    @foreach ($timetable['periods'] as $period)
                        <th>
                            <div>{{ $period['label_hi'] ?: $period['label_en'] }}</div>
                            @if (($timetable['language_mode'] ?? 'bilingual') === 'bilingual' && ! empty($period['label_hi']))
                                <div class="muted">{{ $period['label_en'] }}</div>
                            @endif
                            @if (! empty($period['time_range']))
                                <div class="muted">{{ $period['time_range'] }}</div>
                            @endif
                        </th>
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @forelse ($dayTable['rows'] as $row)
                    <tr>
                        <td class="class-col">
                            <div>{{ $row['class_hi'] ?: $row['class_en'] }}</div>
                            @if (($timetable['language_mode'] ?? 'bilingual') === 'bilingual' && ! empty($row['class_hi']))
                                <div class="muted">{{ $row['class_en'] }}</div>
                            @endif
                        </td>
                        @foreach ($row['cells'] as $cell)
                            <td class="cell">
                                @if ($cell['has_entry'])
                                    <div>
                                        @if (($timetable['language_mode'] ?? 'bilingual') === 'english')
                                            {{ $cell['subject_en'] }}
                                        @elseif (($timetable['language_mode'] ?? 'bilingual') === 'hindi')
                                            {{ $cell['subject_hi'] ?: $cell['subject_en'] }}
                                        @else
                                            {{ $cell['subject_hi'] ?: $cell['subject_en'] }}
                                            @if (! empty($cell['subject_hi']) && ! empty($cell['subject_en']))
                                                <div class="muted">{{ $cell['subject_en'] }}</div>
                                            @endif
                                        @endif
                                    </div>
                                    @if (! empty($cell['teacher_en']) || ! empty($cell['teacher_hi']))
                                        <div class="teacher">
                                            @if (($timetable['language_mode'] ?? 'bilingual') === 'english')
                                                {{ $cell['teacher_en'] }}
                                            @elseif (($timetable['language_mode'] ?? 'bilingual') === 'hindi')
                                                {{ $cell['teacher_hi'] ?: $cell['teacher_en'] }}
                                            @else
                                                {{ $cell['teacher_hi'] ?: $cell['teacher_en'] }}
                                                @if (! empty($cell['teacher_hi']) && ! empty($cell['teacher_en']))
                                                    <div class="muted">{{ $cell['teacher_en'] }}</div>
                                                @endif
                                            @endif
                                        </div>
                                    @endif
                                    @if (! empty($cell['notes_en']) || ! empty($cell['notes_hi']))
                                        <div class="note">
                                            @if (($timetable['language_mode'] ?? 'bilingual') === 'english')
                                                {{ $cell['notes_en'] }}
                                            @elseif (($timetable['language_mode'] ?? 'bilingual') === 'hindi')
                                                {{ $cell['notes_hi'] ?: $cell['notes_en'] }}
                                            @else
                                                {{ $cell['notes_hi'] ?: $cell['notes_en'] }}
                                                @if (! empty($cell['notes_hi']) && ! empty($cell['notes_en']))
                                                    <div class="muted">{{ $cell['notes_en'] }}</div>
                                                @endif
                                            @endif
                                        </div>
                                    @endif
                                @else
                                    <span class="empty">-</span>
                                @endif
                            </td>
                        @endforeach
                    </tr>
                @empty
                    <tr>
                        <td colspan="{{ count($timetable['periods']) + 1 }}" style="text-align: center;">No entries saved for this day.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        <div class="footer">Print-ready timetable</div>
    </div>
@endforeach
</body>
</html>
