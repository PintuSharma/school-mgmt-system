<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $paper['title'] }}</title>
    <style>
        @font-face {
            font-family: 'Lohit Devanagari';
            font-style: normal;
            font-weight: normal;
            src: url('{{ storage_path('fonts/Lohit-Devanagari.ttf') }}') format('truetype');
        }

        @page {
            margin: 14mm 12mm;
        }

        body {
            color: #000;
            font-family: 'Lohit Devanagari', DejaVu Sans, sans-serif;
            font-size: 12px;
            line-height: 1.45;
            margin: 0;
        }

        .page {
            page-break-after: always;
            min-height: 268mm;
        }

        .page:last-child {
            page-break-after: auto;
        }

        .rule {
            margin-bottom: 10px;
            width: 100%;
        }

        .rule table {
            border-collapse: collapse;
            width: 100%;
        }

        .rule td {
            vertical-align: middle;
        }

        .rule-line {
            border-top: 2px solid #000;
            width: 100%;
        }

        .barcode {
            text-align: center;
            width: 120px;
        }

        .barcode span {
            background: #000;
            display: inline-block;
            margin-right: 1px;
            vertical-align: bottom;
        }

        .page-chrome {
            margin-bottom: 8px;
        }

        .page-chrome-meta {
            font-size: 11px;
            font-weight: 700;
            margin-top: 6px;
            width: 100%;
        }

        .top-meta,
        .summary-table,
        .note-table,
        .section-head,
        .question-table,
        .footer {
            width: 100%;
        }

        .top-meta td,
        .summary-table td,
        .note-table td,
        .note-table th,
        .question-table td {
            vertical-align: top;
        }

        .top-meta {
            margin-bottom: 10px;
        }

        .top-meta td {
            font-size: 13px;
            font-weight: 700;
        }

        .roll-boxes span {
            border: 1px solid #000;
            display: inline-block;
            height: 22px;
            margin-right: -1px;
            width: 22px;
        }

        .qp-code {
            font-size: 26px;
            font-weight: 700;
            line-height: 1;
        }

        .mini-meta {
            font-size: 11px;
            font-weight: 700;
            margin-bottom: 8px;
        }

        .qr-box {
            border: 1px solid #000;
            height: 40px;
            margin: 0 auto 4px;
            width: 40px;
        }

        .note-table,
        .summary-table,
        .section-wrap,
        .subject-box {
            border: 1px solid #000;
            border-collapse: collapse;
        }

        .note-table th,
        .note-table td,
        .summary-table td {
            border: 1px solid #000;
            padding: 5px 6px;
        }

        .subject-box {
            margin: 10px 0;
            text-align: center;
        }

        .subject-box .subject-hi {
            border-bottom: 1px solid #000;
            font-size: 12px;
            font-weight: 700;
            padding: 4px 0;
        }

        .subject-box .subject-en {
            font-size: 24px;
            font-weight: 700;
            padding: 5px 0 6px;
        }

        .general {
            border-top: 1px solid #000;
            margin-top: 10px;
            padding-top: 8px;
        }

        .general p {
            margin: 0 0 6px;
        }

        .muted {
            color: #222;
            font-style: italic;
        }

        .section-wrap {
            margin-top: 14px;
            page-break-inside: avoid;
        }

        .section-head {
            border-bottom: 1px solid #000;
            text-align: center;
        }

        .section-head td {
            padding: 6px;
        }

        .section-title-hi {
            font-size: 16px;
            font-weight: 700;
        }

        .section-title-en {
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
        }

        .section-note {
            padding: 8px 10px 4px;
        }

        .question-row {
            page-break-inside: avoid;
        }

        .question-table {
            border-collapse: collapse;
        }

        .question-table td {
            padding: 5px 8px;
        }

        .q-no {
            font-weight: 700;
            width: 24px;
        }

        .q-marks {
            font-weight: 700;
            white-space: nowrap;
            width: 42px;
        }

        .options {
            margin-top: 4px;
        }

        .options td {
            padding: 2px 10px 2px 0;
        }

        .footer {
            border-top: 1px solid #000;
            margin-top: 14px;
            padding-top: 8px;
        }

        .footer td {
            font-size: 11px;
            vertical-align: bottom;
        }

        .section-count {
            font-weight: 700;
            text-align: right;
        }

        .prepared-by {
            font-style: italic;
            margin-top: 2px;
        }

        .page-number {
            border: 1px solid #000;
            border-radius: 50%;
            display: inline-block;
            font-weight: 700;
            height: 20px;
            line-height: 20px;
            text-align: center;
            width: 20px;
        }
    </style>
</head>
<body>
@php
    $sections = collect($paper['sections']);
    $chunks = [];
    $current = [];
    $weight = 0;

    foreach ($sections as $section) {
        $sectionWeight = max(1, (int) ceil(count($section['questions']) / 2));

        if ($current !== [] && ($weight + $sectionWeight) > 3) {
            $chunks[] = $current;
            $current = [];
            $weight = 0;
        }

        $current[] = $section;
        $weight += $sectionWeight;
    }

    if ($current !== []) {
        $chunks[] = $current;
    }

    $instructions = [
        ['hi' => 'प्रश्नपत्र खोलने का संकेत मिलने पर ही प्रश्नपत्र खोलिए।', 'en' => 'Please check that this question paper contains all printed pages.'],
        ['hi' => 'प्रत्येक उत्तर के पहले सही प्रश्न क्रमांक लिखिए।', 'en' => 'Write down the Serial Number of the question in the answer-book at the given place.'],
        ['hi' => 'प्रश्नों तथा उनके अंक दाहिनी ओर अंकित हैं।', 'en' => 'The question numbers and marks are indicated against each question.'],
        ['hi' => 'सभी प्रश्न हल करना अनिवार्य है।', 'en' => 'Please write down the Serial Number of the question in the answer-book at the given place before attempting it.'],
        ['hi' => 'प्रश्न क्रमांक 1 से 20 तक वस्तुनिष्ठ प्रश्न हैं।', 'en' => 'This paper contains multiple sections with objective and descriptive questions.'],
    ];
    $durationLabel = $paper['duration_minutes'] % 60 === 0
        ? ((int) ($paper['duration_minutes'] / 60)).' hour'.(((int) ($paper['duration_minutes'] / 60)) === 1 ? '' : 's')
        : $paper['duration_minutes'].' minutes';
@endphp

@foreach ($chunks as $pageIndex => $pageSections)
    <div class="page">
        <div class="{{ $pageIndex === 0 ? 'rule' : 'page-chrome' }}">
            <table>
                <tr>
                    <td><div class="rule-line"></div></td>
                    <td class="barcode">
                        @for ($i = 0; $i < 20; $i++)
                            <span style="width: {{ $i % 3 === 0 ? 3 : 2 }}px; height: {{ $i % 2 === 0 ? 18 : 14 }}px;"></span>
                        @endfor
                    </td>
                    <td><div class="rule-line"></div></td>
                </tr>
            </table>
            @if ($pageIndex > 0)
                <table class="page-chrome-meta">
                    <tr>
                        <td>{{ $paper['series'] ?: '1GEFH' }}</td>
                        <td style="text-align: center;">{{ $paper['paper_code'] ?: '31/1/1' }}</td>
                        <td style="text-align: right;">Page {{ $pageIndex + 1 }}</td>
                    </tr>
                </table>
            @endif
        </div>

        @if ($pageIndex === 0)
            <table class="top-meta">
                <tr>
                    <td>Series : {{ $paper['series'] ?: '1GEFH' }}</td>
                    <td style="text-align: right;">{{ $paper['set_number'] ?: 'SET-1' }}</td>
                </tr>
            </table>

            <table style="width: 100%; margin-bottom: 10px;">
                <tr>
                    <td style="width: 165px; vertical-align: top; padding-top: 18px;">
                        <div style="font-size: 11px;">रोल नं.</div>
                        <div style="font-size: 11px;">Roll No.</div>
                        @if (($paper['pdf_settings']['show_roll_boxes'] ?? true) === true)
                            <div class="roll-boxes" style="margin-top: 8px;">
                                @for ($i = 0; $i < 8; $i++)
                                    <span></span>
                                @endfor
                            </div>
                        @endif
                    </td>
                    <td style="vertical-align: top;">
                        <div style="font-size: 11px; font-weight: 700; text-align: right;">अनु.सू. संकेतांक</div>
                        <div style="font-size: 11px; font-weight: 700; text-align: right;">Q.P. Code</div>
                        <div class="qp-code" style="text-align: right;">{{ $paper['paper_code'] ?: '31/1/1' }}</div>

                        <table class="note-table" style="margin-top: 8px;">
                            <tr>
                                <th style="width: 50%;">महत्वपूर्ण सूचना</th>
                                <th>NOTE</th>
                            </tr>
                            @foreach ($instructions as $index => $item)
                                <tr>
                                    <td>({{ ['I','II','III','IV','V'][$index] }}) {{ $item['hi'] }}</td>
                                    <td>{{ $item['en'] }}</td>
                                </tr>
                            @endforeach
                        </table>
                    </td>
                </tr>
            </table>

            <table style="width: 100%; margin-bottom: 10px;">
                <tr>
                    <td style="width: 64px; text-align: center;">
                        <div class="qr-box"></div>
                        <div style="font-size:10px;">क्यूआर</div>
                    </td>
                    <td>
                        <div class="subject-box">
                            <div class="subject-hi">{{ $paper['subject_name'] ?: 'विज्ञान' }}</div>
                            <div class="subject-en">{{ strtoupper($paper['subject_name'] ?: 'SCIENCE') }}</div>
                        </div>
                    </td>
                    <td style="width: 64px; text-align: center;">
                        <div class="qr-box"></div>
                        <div style="font-size:10px;">QR</div>
                    </td>
                </tr>
            </table>

            <table class="summary-table">
                <tr>
                    <td style="width: 50%;">
                        <strong>निर्धारित समय :</strong> {{ $durationLabel }}<br>
                        <span class="muted">Time allowed : {{ $durationLabel }}</span>
                    </td>
                    <td style="text-align: right;">
                        <strong>अधिकतम अंक :</strong> {{ $paper['max_marks'] }}<br>
                        <span class="muted">Maximum Marks : {{ $paper['max_marks'] }}</span>
                    </td>
                </tr>
            </table>

            <div style="margin-top: 10px; font-size: 11px; line-height: 1.5;">
                @if ($paper['header_notes_hi'])<div>{{ $paper['header_notes_hi'] }}</div>@endif
                @if ($paper['header_notes_en'])<div class="muted">{{ $paper['header_notes_en'] }}</div>@endif
                @if ($paper['instructions_hi'])<div style="margin-top: 4px;">{{ $paper['instructions_hi'] }}</div>@endif
                @if ($paper['instructions_en'])<div class="muted">{{ $paper['instructions_en'] }}</div>@endif
                <div>प्रश्नपत्र का कुल रूप : {{ count($paper['sections']) }} खंड।</div>
                <div class="muted">Question paper type: {{ ucfirst($paper['exam_type']) }} | Session: {{ $paper['academic_session'] ?: '2025-26' }}</div>
            </div>

            <div class="general">
                <p><strong>सामान्य निर्देश :</strong> <span class="muted">General Instructions:</span></p>
                <p>सभी प्रश्नों को ध्यानपूर्वक पढ़कर उनके उत्तर लिखिए।<br><span class="muted">Read the following instructions very carefully and strictly follow them.</span></p>
                <p>(i) इस प्रश्न पत्र में कुल {{ count($paper['sections']) }} खंड हैं।<br><span class="muted">(i) This question paper contains {{ count($paper['sections']) }} sections.</span></p>
                <p>(ii) प्रत्येक खंड के निर्देश अलग-अलग हैं, उन्हें ध्यान से पढ़िए।<br><span class="muted">(ii) This question paper is divided into sections. Read the instructions of each section carefully.</span></p>
                <p>(iii) वस्तुनिष्ठ प्रश्नों के लिए सही विकल्प चुनकर उत्तर-पुस्तिका में लिखिए।<br><span class="muted">(iii) For objective questions, choose the most appropriate option and write its answer clearly.</span></p>
                <p>(iv) लघु एवं दीर्घ उत्तरीय प्रश्नों के उत्तर क्रमवार लिखिए।<br><span class="muted">(iv) Answer short and long answer questions in sequence and in neat handwriting.</span></p>
                <p>(v) निर्धारित समय {{ $paper['duration_minutes'] }} minutes है तथा अधिकतम अंक {{ $paper['max_marks'] }} हैं।<br><span class="muted">(v) Time allowed is {{ $paper['duration_minutes'] }} minutes and maximum marks are {{ $paper['max_marks'] }}.</span></p>
                <p>(vi) जहां आवश्यक हो वहां आरेख बनाइए।<br><span class="muted">(vi) Draw neat diagrams wherever necessary.</span></p>
            </div>
        @else
            <div style="border-bottom:1px solid #000; padding-bottom:8px; font-size:11px; line-height:1.5;">
                <p style="margin:0 0 4px;"><strong>General Instructions :</strong></p>
                <p style="margin:0 0 4px;">सभी प्रश्नों को ध्यानपूर्वक पढ़कर उनके उत्तर लिखिए।<br><span class="muted">Read the following instructions very carefully and strictly follow them.</span></p>
                <p style="margin:0 0 4px;">(i) इस प्रश्न पत्र में कुल {{ count($paper['sections']) }} खंड हैं।<br><span class="muted">(i) This question paper contains {{ count($paper['sections']) }} sections.</span></p>
                <p style="margin:0 0 4px;">(ii) प्रत्येक खंड के निर्देश अलग-अलग हैं, उन्हें ध्यान से पढ़िए।<br><span class="muted">(ii) This question paper is divided into sections. Read the instructions of each section carefully.</span></p>
                <p style="margin:0 0 4px;">(iii) वस्तुनिष्ठ प्रश्नों के लिए सही विकल्प चुनकर उत्तर-पुस्तिका में लिखिए।<br><span class="muted">(iii) For objective questions, choose the most appropriate option and write its answer clearly.</span></p>
            </div>
        @endif

        @foreach ($pageSections as $section)
            <div class="section-wrap">
                <table class="section-head">
                    <tr>
                        <td>
                            <div class="section-title-hi">{{ $section['title_hi'] ?: $section['title_en'] }}</div>
                            @if (! empty($section['title_hi']) && ! empty($section['title_en']))
                                <div class="section-title-en">{{ $section['title_en'] }}</div>
                            @endif
                        </td>
                    </tr>
                </table>

                <div class="section-note">
                    @if ($section['instructions_hi'])<div>{{ $section['instructions_hi'] }}</div>@endif
                    @if ($section['instructions_en'])<div class="muted">{{ $section['instructions_en'] }}</div>@endif
                    <div class="section-count">
                        {{ $section['marks_per_question'] ? $section['marks_per_question'].' x '.$section['question_count'] : $section['question_count'].' questions' }}
                    </div>
                </div>

                <table class="question-table">
                    @foreach ($section['questions'] as $question)
                        <tr class="question-row">
                            <td class="q-no">{{ $question['question_number'] }}.</td>
                            <td>
                                @if ($question['text_hi'])<div>{{ $question['text_hi'] }}</div>@endif
                                @if ($question['text_en'])<div class="muted">{{ $question['text_en'] }}</div>@endif

                                @php
                                    $options = count($question['options_hi']) > 0 ? $question['options_hi'] : $question['options_en'];
                                @endphp

                                @if (count($options) > 0)
                                    <table class="options">
                                        @foreach ($options as $optionIndex => $option)
                                            @if ($optionIndex % 2 === 0)<tr>@endif
                                            <td>
                                                ({{ chr(65 + $optionIndex) }}) {{ $option }}
                                                @if (count($question['options_hi']) > 0 && ! empty($question['options_en'][$optionIndex]))
                                                    <span class="muted">{{ $question['options_en'][$optionIndex] }}</span>
                                                @endif
                                            </td>
                                            @if ($optionIndex % 2 === 1)</tr>@endif
                                        @endforeach
                                    </table>
                                @endif
                            </td>
                            <td class="q-marks">[{{ $question['marks'] }}]</td>
                        </tr>
                    @endforeach
                </table>
            </div>
        @endforeach

        <table class="footer">
            <tr>
                <td>
                    *{{ $paper['paper_code'] ?: '31/1/1' }}*<br>
                    @if ($paper['footer_notes_hi']){{ $paper['footer_notes_hi'] }}<br>@endif
                    @if ($paper['footer_notes_en'])<span class="muted">{{ $paper['footer_notes_en'] }}</span>@endif
                </td>
                <td style="text-align: right;">
                    <span class="page-number">{{ $pageIndex + 1 }}</span><br>
                    {{ ($pageIndex + 1) < count($chunks) ? '[ P.T.O. ]' : '[ END OF QUESTION PAPER ]' }}
                    <div class="prepared-by">Prepared by: {{ $paper['created_by'] ?: 'School Admin' }}</div>
                </td>
            </tr>
        </table>
    </div>
@endforeach
</body>
</html>
