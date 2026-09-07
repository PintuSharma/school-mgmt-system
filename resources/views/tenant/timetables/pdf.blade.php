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
            margin-bottom: 5mm;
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
            font-size: 10px;
            margin-top: 2px;
        }

        .meta {
            font-size: 11px;
            margin-top: 5px;
        }

        table {
            border-collapse: collapse;
            width: 100%;
        }

        th,
        td {
            border: 1px solid #111827;
            padding: 3px 3px;
            vertical-align: top;
        }

        th {
            font-size: 9px;
            font-weight: 700;
            text-align: center;
        }

        .class-col {
            font-weight: 700;
            text-align: center;
            width: 75px;
        }

        .cell {
            font-size: 8px;
            line-height: 1.15;
            min-height: 25px;
            text-align: center;
        }

        .subject {
            font-size: 10px;
            font-weight: 700;
        }

        .entry + .entry {
            border-top: 1px dotted #9ca3af;
            margin-top: 2px;
            padding-top: 2px;
        }

        .day-label {
            font-weight: 700;
        }

        .muted {
            color: #4b5563;
            font-size: 8px;
        }

        .teacher {
            font-size: 9px;
            margin-top: 3px;
        }

        .class-teacher-heading {
            font-size: 13px;
            font-weight: 700;
            margin: 8px 0 7px;
            text-align: center;
        }

        .single-class-page td.cell {
            min-height: 42px;
            padding: 7px 5px;
        }

        .single-class-page th,
        .single-class-page td {
            height: 48px;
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

        /* Keep the normal class-wise landscape print compact enough to span
           at most two sheets. Single-class pages keep their larger layout. */
        .landscape-layout:not(.single-class-page) .header {
            margin-bottom: 2mm;
        }

        .landscape-layout:not(.single-class-page) .school {
            font-size: 13px;
        }

        .landscape-layout:not(.single-class-page) .title {
            font-size: 16px;
            margin-top: 2px;
        }

        .landscape-layout:not(.single-class-page) .meta {
            font-size: 9px;
            margin-top: 2px;
        }

        .landscape-layout:not(.single-class-page) th,
        .landscape-layout:not(.single-class-page) td {
            padding: 2px;
        }

        .landscape-layout:not(.single-class-page) .cell {
            font-size: 7px;
            line-height: 1.05;
        }

        .landscape-layout:not(.single-class-page) .subject {
            font-size: 8px;
        }

        .landscape-layout:not(.single-class-page) .teacher,
        .landscape-layout:not(.single-class-page) .note {
            font-size: 7px;
            margin-top: 1px;
        }

        .landscape-layout:not(.single-class-page) .muted {
            font-size: 6px;
        }

        .landscape-layout:not(.single-class-page) .footer {
            font-size: 8px;
            margin-top: 2mm;
        }

        /* Legal landscape is intended for the complete timetable on one sheet. */
        .legal-layout:not(.single-class-page) th,
        .legal-layout:not(.single-class-page) td {
            padding: 1px;
        }

        .legal-layout:not(.single-class-page) .cell {
            font-size: 6px;
            line-height: 1;
        }

        .legal-layout:not(.single-class-page) .subject,
        .legal-layout:not(.single-class-page) .teacher {
            font-size: 7px;
        }

        .legal-layout:not(.single-class-page) {
            padding: 0;
        }

        .legal-layout:not(.single-class-page) .header {
            margin-bottom: 1mm;
        }

        .legal-layout:not(.single-class-page) .school {
            font-size: 10px;
        }

        .legal-layout:not(.single-class-page) .title {
            font-size: 12px;
            margin-top: 0;
        }

        .legal-layout:not(.single-class-page) .subtitle,
        .legal-layout:not(.single-class-page) .meta {
            font-size: 6px;
            margin-top: 0;
        }

        .legal-layout:not(.single-class-page) th,
        .legal-layout:not(.single-class-page) td {
            padding: 0.5px;
        }

        .legal-layout:not(.single-class-page) .class-col {
            width: 28px;
            font-size: 7px;
            font-weight: 800;
        }

        .legal-layout:not(.single-class-page) thead th:first-child {
            font-weight: 800;
        }

        .legal-layout:not(.single-class-page) .cell {
            font-size: 6px;
            line-height: 0.95;
            min-height: 0;
        }

        .legal-layout:not(.single-class-page) .subject {
            font-size: 6.5px;
        }

        .legal-layout:not(.single-class-page) .teacher,
        .legal-layout:not(.single-class-page) .day-label,
        .legal-layout:not(.single-class-page) .muted {
            font-size: 5.5px;
            margin-top: 0;
        }

        .legal-layout:not(.single-class-page) .entry + .entry {
            margin-top: 0;
            padding-top: 0;
        }

        .legal-layout:not(.single-class-page) .legal-one-line {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: clip;
        }

        .legal-layout:not(.single-class-page) .legal-break-note {
            display: block;
            font-size: 5px;
            margin-top: 1mm !important;
            white-space: nowrap;
        }

        .single-class-page {
            padding: 4mm 3mm;
        }

        .single-class-page .header {
            margin-bottom: 8mm;
        }

        .single-class-page table {
            margin: 0 auto;
            width: 96%;
            border: 2px solid #1e293b;
        }

        .single-class-page th,
        .single-class-page td {
            border: 1.5px solid #475569;
            padding: 6px 5px;
        }

        .single-class-page th {
            background: #e0e7ff;
            color: #1e1b4b;
            font-size: 12px;
            font-weight: 800;
            line-height: 1.25;
        }

        .single-class-page .class-col {
            background: #eef2ff;
            font-size: 14px;
        }

        .single-class-page .cell {
            font-size: 11px;
            font-weight: 600;
            line-height: 1.3;
            min-height: 38px;
        }

        .single-class-page .subject {
            font-size: 13px;
            font-weight: 800;
        }

        .single-class-page .teacher {
            font-size: 12px;
            font-weight: 700;
        }

        .single-class-page .day-label {
            font-size: 13px;
            font-weight: 800;
            line-height: 1.35;
        }

        .single-class-page .muted {
            font-size: 10px;
            font-weight: 600;
        }

        .single-class-page .class-teacher-heading {
            font-size: 15px;
            font-weight: 800;
        }
    </style>
</head>
<body>
    @php
        $printLanguage = $timetable['print_language'] ?? $timetable['language_mode'] ?? 'bilingual';
        $printType = $timetable['print_type'] ?? 'class';
        $printRows = $timetable['print_rows'] ?? $timetable['class_rows'];
        $onePageLegal = in_array($printType, ['class', 'teacher'], true)
            && ($timetable['print_paper'] ?? 'A4') === 'Legal';
        $printPages = $printType === 'class_per_page'
            ? collect($printRows)->map(fn ($row) => [$row])->all()
            : [$printRows];
    @endphp
    @foreach ($printPages as $pageRows)
    <div class="page {{ $printType === 'class_per_page' ? 'single-class-page' : '' }} {{ ($timetable['print_orientation'] ?? 'landscape') === 'landscape' ? 'landscape-layout' : '' }} {{ $onePageLegal ? 'legal-layout' : '' }}">
        <div class="header">
            <div class="school">{{ $printLanguage === 'hindi' ? ($timetable['school_name_hi'] ?: $timetable['school_name_en'] ?: $timetable['school_name']) : ($timetable['school_name_en'] ?: $timetable['school_name_hi'] ?: $timetable['school_name']) }}</div>
            @if ($printLanguage === 'bilingual' && ! empty($timetable['school_name_hi']) && ! empty($timetable['school_name_en']))
                <div class="school">{{ $timetable['school_name_hi'] }}</div>
            @endif
            <div class="title">{{ $printLanguage === 'english' ? ($timetable['title_en'] ?: $timetable['title_hi'] ?: $timetable['title']) : ($timetable['title_hi'] ?: $timetable['title_en'] ?: $timetable['title']) }}</div>
            @if ($printLanguage === 'bilingual' && ! empty($timetable['title_hi']) && ! empty($timetable['title_en']))
                <div class="subtitle">{{ $timetable['title_en'] }}</div>
            @endif
            <div class="meta">
                @if (! empty($timetable['academic_session']))
                    Session: {{ $timetable['academic_session'] }}
                @endif
                @if (! empty($timetable['effective_date']))
                    | प्रभावित तिथि: {{ $timetable['effective_date'] }} / Effective Date: {{ $timetable['effective_date'] }}
                @endif
            </div>
            @if ($printType === 'class_per_page' && ! empty($pageRows[0]['class_teacher_en']))
                <div class="class-teacher-heading">Class Teacher: {{ $pageRows[0]['class_teacher_en'] }}</div>
            @endif
        </div>

        <table>
            <thead>
                <tr>
            <th class="class-col">{{ $printType === 'teacher' ? 'Teacher' : 'Class' }}</th>
                    @foreach ($timetable['periods'] as $period)
                        <th>
                            <div>{{ $printLanguage === 'english' ? ($period['label_en'] ?: $period['label_hi']) : ($period['label_hi'] ?: $period['label_en']) }}</div>
                            @if ($printLanguage === 'bilingual' && ! empty($period['label_hi']))
                                <div class="muted">{{ $period['label_en'] }}</div>
                            @endif
                            @if (! empty($period['time_range']))
                                <div class="muted">{{ $period['time_range'] }}</div>
                            @endif
                        </th>
                        @foreach ($timetable['intervals'] ?? [] as $interval)
                            @if ((int) ($interval['after_period'] ?? 0) === (int) ($period['number'] ?? 0))
                                <th style="background: #fef3c7; color: #92400e;">
                                    <div>{{ $printLanguage === 'english' ? ($interval['label_en'] ?? $interval['label_hi'] ?? 'Lunch Break') : ($interval['label_hi'] ?? $interval['label_en'] ?? 'Lunch Break') }}</div>
                                    @if (! empty($interval['start_time']) || ! empty($interval['end_time']))
                                        <div class="muted">{{ $interval['start_time'] ?? '--:--' }} - {{ $interval['end_time'] ?? '--:--' }}</div>
                                    @endif
                                </th>
                            @endif
                        @endforeach
                    @endforeach
                </tr>
            </thead>
            <tbody>
                @forelse ($pageRows as $row)
                    <tr>
                        <td class="class-col">
                            <div>{{ $printLanguage === 'english' ? ($row['class_en'] ?: $row['class_hi']) : ($row['class_hi'] ?: $row['class_en']) }}</div>
                            @if ($printLanguage === 'bilingual' && ! empty($row['class_hi']))
                                <div class="muted">{{ $row['class_en'] }}</div>
                            @endif
                        </td>
                        @foreach ($row['cells'] as $cell)
                            <td class="cell">
                                @forelse ($cell['entries'] as $entry)
                                    <div class="entry">
                                    @if ($onePageLegal)
                                        @php
                                            $legalSubject = $entry['subject_en'] ?: $entry['subject_hi'] ?: '';
                                            if ($printLanguage !== 'english' && ! empty($entry['subject_hi'])) {
                                                $legalSubject = $entry['subject_hi'];
                                            }
                                        @endphp
                                        <div class="legal-one-line">
                                            <span class="subject">{{ $legalSubject }}</span>
                                            <span class="day-label">{{ $entry['day_number'] ?? '' }}</span>
                                            @if ($printType === 'teacher' && ! empty($entry['class_en']))
                                                <span class="teacher">({{ $entry['class_en'] }})</span>
                                            @elseif (! empty($entry['teacher_short']))
                                                <span class="teacher">({{ $entry['teacher_short'] }})</span>
                                            @endif
                                        </div>
                                    @else
                                        <div class="muted day-label">
                                            {{ $printLanguage === 'english' ? ($entry['day_en'] ?: $entry['day_hi']) : ($entry['day_hi'] ?: $entry['day_en']) }}
                                            @if ($printLanguage === 'bilingual' && ! empty($entry['day_hi']))
                                                ({{ $entry['day_en'] }})
                                            @endif
                                        </div>
                                        <div>
                                            @if ($printLanguage === 'english')
                                                <span class="subject">{{ $entry['subject_en'] ?: $entry['subject_hi'] }}</span>
                                            @elseif ($printLanguage === 'hindi')
                                                <span class="subject">{{ $entry['subject_hi'] ?: $entry['subject_en'] }}</span>
                                            @else
                                                <span class="subject">{{ $entry['subject_hi'] ?: $entry['subject_en'] }}</span>
                                                @if (! empty($entry['subject_hi']) && ! empty($entry['subject_en']))
                                                    <div class="muted">{{ $entry['subject_en'] }}</div>
                                                @endif
                                            @endif
                                    @endif
                                    </div>
                                        @if (! $onePageLegal && $printType === 'teacher')
                                            <div class="muted">
                                                {{ $printLanguage === 'english' ? ($entry['class_en'] ?? '') : ($entry['class_hi'] ?? $entry['class_en'] ?? '') }}
                                                @if ($printLanguage === 'bilingual' && ! empty($entry['class_hi']) && ! empty($entry['class_en']) && trim($entry['class_hi']) !== trim($entry['class_en']))
                                                    ({{ $entry['class_en'] }})
                                                @endif
                                            </div>
                                        @endif
                                        @if (! $onePageLegal && $printType !== 'teacher' && (! empty($entry['teacher_en']) || ! empty($entry['teacher_hi'])))
                                            <div class="teacher">
                                                @if ($onePageLegal)
                                                {{ $entry['teacher_short'] ?? '' }}
                                                @elseif ($printLanguage === 'english')
                                                    {{ $entry['teacher_en'] ?: $entry['teacher_hi'] }}
                                                @elseif ($printLanguage === 'hindi')
                                                    {{ $entry['teacher_hi'] ?: $entry['teacher_en'] }}
                                                @else
                                                    {{ $entry['teacher_hi'] ?: $entry['teacher_en'] }}
                                                    @if (! empty($entry['teacher_hi']) && ! empty($entry['teacher_en']))
                                                        <div class="muted">{{ $entry['teacher_en'] }}</div>
                                                    @endif
                                                @endif
                                            </div>
                                        @endif
                                    </div>
                                @empty
                                    <span class="empty">-</span>
                                @endforelse
                            </td>
                            @foreach ($timetable['intervals'] ?? [] as $interval)
                                @if ((int) ($interval['after_period'] ?? 0) === (int) ($cell['period_number'] ?? 0))
                                    <td class="cell" style="background: #fffbeb; color: #92400e; font-weight: 700;">
                                        {{ $printLanguage === 'english' ? ($interval['label_en'] ?? $interval['label_hi'] ?? 'Lunch Break') : ($interval['label_hi'] ?? $interval['label_en'] ?? 'Lunch Break') }}
                                    </td>
                                @endif
                            @endforeach
                        @endforeach
                    </tr>
                @empty
                    <tr>
                        <td colspan="{{ count($timetable['periods']) + count($timetable['intervals'] ?? []) + 1 }}" style="text-align: center;">No entries saved.</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        @if (! empty($timetable['intervals']))
            <div class="{{ ($timetable['print_paper'] ?? 'A4') === 'Legal' ? 'legal-break-note' : '' }}" style="margin-top: 6mm;">
                <strong>Lunch break:</strong>
                @foreach ($timetable['intervals'] as $interval)
                    <span style="margin-left: 8px;">
                        {{ $interval['label_en'] ?? $interval['label_hi'] ?? 'Interval' }}
                        (after period {{ $interval['after_period'] ?? '' }})
                        @if (! empty($interval['start_time']) || ! empty($interval['end_time']))
                            {{ $interval['start_time'] ?? '--:--' }} - {{ $interval['end_time'] ?? '--:--' }}
                        @endif
                    </span>
                @endforeach
                @if ($onePageLegal)
                    @php
                        $teacherLegend = $timetable['teacher_legend'] ?? [];
                    @endphp
                    @if (! empty($teacherLegend))
                        <div style="margin-top: 1mm;">
                            Teachers:
                            {{ collect($teacherLegend)->map(fn ($teacher) => $teacher['short'].' - '.$teacher['name'])->implode(', ') }}
                        </div>
                    @endif
                @endif
            </div>
        @endif

    </div>
    @endforeach
</body>
</html>
