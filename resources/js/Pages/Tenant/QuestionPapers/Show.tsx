import TenantLayout from '@/Layouts/TenantLayout';
import { Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import React from 'react';

type Question = {
    id: number;
    question_number: number;
    question_type: string;
    marks: number;
    answer_lines: number | null;
    text_en: string;
    text_hi: string | null;
    options_en: string[];
    options_hi: string[];
};

type Section = {
    id: number;
    title_en: string;
    title_hi: string | null;
    instructions_en: string | null;
    instructions_hi: string | null;
    marks_per_question: number | null;
    question_count: number;
    questions: Question[];
};

type Paper = {
    id: number;
    title: string;
    exam_type: string;
    language_mode: string;
    status: string;
    paper_code: string | null;
    series: string | null;
    set_number: string | null;
    academic_session: string | null;
    scheduled_on: string | null;
    duration_minutes: number;
    max_marks: number;
    pass_marks: number | null;
    instructions_en: string | null;
    instructions_hi: string | null;
    header_notes_en: string | null;
    header_notes_hi: string | null;
    footer_notes_en: string | null;
    footer_notes_hi: string | null;
    pdf_settings: {
        show_qr_note?: boolean;
        show_roll_boxes?: boolean;
        show_watermark?: boolean;
    };
    class_name: string | null;
    subject_name: string | null;
    created_by: string | null;
    sections: Section[];
};

type Props = {
    paper: Paper;
    index_url: string;
    pdf_url: string;
};

function examTypeLabel(value: string) {
    return value === 'ardhvarshik'
        ? 'Ardhvarshik'
        : value === 'varshik'
          ? 'Varshik'
          : 'Test';
}

function formatDuration(minutes: number) {
    if (minutes % 60 === 0) {
        const hours = minutes / 60;

        return `${hours} hour${hours === 1 ? '' : 's'}`;
    }

    return `${minutes} minutes`;
}

function toRoman(value: number) {
    const numerals = [
        'I',
        'II',
        'III',
        'IV',
        'V',
        'VI',
        'VII',
        'VIII',
        'IX',
        'X',
    ];

    return numerals[value - 1] ?? String(value);
}

function pageChunkSections(sections: Section[]): Section[][] {
    const chunks: Section[][] = [];
    let current: Section[] = [];
    let weight = 0;

    sections.forEach((section) => {
        const sectionWeight = Math.max(
            1,
            Math.ceil(section.questions.length / 2),
        );

        if (current.length > 0 && weight + sectionWeight > 3) {
            chunks.push(current);
            current = [];
            weight = 0;
        }

        current.push(section);
        weight += sectionWeight;
    });

    if (current.length > 0) {
        chunks.push(current);
    }

    return chunks;
}

function buildGeneralInstructions(paper: Paper) {
    return [
        {
            hi: 'सामान्य निर्देश :',
            en: 'General Instructions:',
            isHeading: true,
        },
        {
            hi: 'सभी प्रश्नों को ध्यानपूर्वक पढ़कर उनके उत्तर लिखिए।',
            en: 'Read the following instructions very carefully and strictly follow them.',
        },
        {
            hi: `(i) इस प्रश्न पत्र में कुल ${paper.sections.length} खंड हैं।`,
            en: `(i) This question paper contains ${paper.sections.length} sections.`,
        },
        {
            hi: `(ii) प्रत्येक खंड के निर्देश अलग-अलग हैं, उन्हें ध्यान से पढ़िए।`,
            en: '(ii) This question paper is divided into sections. Read the instructions of each section carefully.',
        },
        {
            hi: '(iii) वस्तुनिष्ठ प्रश्नों के लिए सही विकल्प चुनकर उत्तर-पुस्तिका में लिखिए।',
            en: '(iii) For objective questions, choose the most appropriate option and write its answer clearly.',
        },
        {
            hi: '(iv) लघु एवं दीर्घ उत्तरीय प्रश्नों के उत्तर क्रमवार लिखिए।',
            en: '(iv) Answer short and long answer questions in sequence and in neat handwriting.',
        },
        {
            hi: `(v) निर्धारित समय ${formatDuration(paper.duration_minutes)} है तथा अधिकतम अंक ${paper.max_marks} हैं।`,
            en: `(v) Time allowed is ${formatDuration(paper.duration_minutes)} and maximum marks are ${paper.max_marks}.`,
        },
        {
            hi: '(vi) जहां आवश्यक हो वहां आरेख बनाइए।',
            en: '(vi) Draw neat diagrams wherever necessary.',
        },
    ];
}

function BarcodeRule() {
    return (
        <div className="flex items-center gap-3">
            <div className="h-[3px] flex-1 bg-black" />
            <div className="flex h-5 items-end gap-px">
                {Array.from({ length: 20 }).map((_, index) => (
                    <span
                        key={`barcode-${index}`}
                        className="block bg-black"
                        style={{
                            width: index % 3 === 0 ? '3px' : '2px',
                            height: index % 2 === 0 ? '18px' : '14px',
                        }}
                    />
                ))}
            </div>
            <div className="h-[3px] flex-1 bg-black" />
        </div>
    );
}

function PageChrome({
    paper,
    pageNumber,
    compact = false,
}: {
    paper: Paper;
    pageNumber: number;
    compact?: boolean;
}) {
    return (
        <div className={compact ? 'mb-2' : 'mb-3'}>
            <BarcodeRule />
            <div
                className={`mt-2 flex items-center justify-between ${compact ? 'text-[11px]' : 'text-[12px]'} font-semibold`}
            >
                <div>{paper.series || '1GEFH'}</div>
                <div>{paper.paper_code || '31/1/1'}</div>
                <div>Page {pageNumber}</div>
            </div>
        </div>
    );
}

function QrPlaceholder() {
    return (
        <div className="grid h-10 w-10 grid-cols-5 gap-px border border-black bg-white p-[2px]">
            {Array.from({ length: 25 }).map((_, index) => (
                <span
                    key={`qr-${index}`}
                    className={`${[0, 1, 3, 4, 5, 9, 10, 12, 14, 15, 19, 20, 21, 23, 24].includes(index) ? 'bg-black' : 'bg-white'} block`}
                />
            ))}
        </div>
    );
}

function HeaderTableRow({
    index,
    hindi,
    english,
}: {
    index: number;
    hindi: string;
    english: string;
}) {
    return (
        <tr className="border-b border-black last:border-b-0">
            <td className="w-10 border-r border-black px-2 py-1 align-top text-[11px] font-semibold">
                ({toRoman(index)})
            </td>
            <td className="w-1/2 border-r border-black px-2 py-1 align-top text-[11px] leading-4">
                {hindi}
            </td>
            <td className="px-2 py-1 align-top text-[11px] leading-4">
                {english}
            </td>
        </tr>
    );
}

function QuestionText({ question }: { question: Question }) {
    const options =
        question.options_hi.length > 0
            ? question.options_hi
            : question.options_en;

    return (
        <div className="space-y-2">
            {question.text_hi ? (
                <div className="leading-6">{question.text_hi}</div>
            ) : null}
            {question.text_en ? (
                <div className="leading-6 text-stone-800 italic">
                    {question.text_en}
                </div>
            ) : null}
            {options.length > 0 ? (
                <div className="grid gap-x-8 gap-y-1 pl-4 sm:grid-cols-2">
                    {options.map((option, optionIndex) => (
                        <div
                            key={`${question.id}-option-${optionIndex}`}
                            className="flex gap-2"
                        >
                            <span>
                                ({String.fromCharCode(65 + optionIndex)})
                            </span>
                            <span>{option}</span>
                            {question.options_hi.length > 0 &&
                            question.options_en[optionIndex] ? (
                                <span className="text-stone-800 italic">
                                    {question.options_en[optionIndex]}
                                </span>
                            ) : null}
                        </div>
                    ))}
                </div>
            ) : null}
        </div>
    );
}

function PaperPage({
    paper,
    sections,
    pageNumber,
    totalPages,
    showFrontHeader,
}: {
    paper: Paper;
    sections: Section[];
    pageNumber: number;
    totalPages: number;
    showFrontHeader: boolean;
}) {
    const allInstructionRows = [
        {
            hindi: 'प्रश्नपत्र खोलने का संकेत मिलने पर ही प्रश्नपत्र खोलिए।',
            english:
                'Please check that this question paper contains all printed pages.',
        },
        {
            hindi: 'प्रत्येक उत्तर के पहले सही प्रश्न क्रमांक लिखिए।',
            english:
                'Write down the Serial Number of the question in the answer-book at the given place.',
        },
        {
            hindi: 'प्रश्नों तथा उनके अंक दाहिनी ओर अंकित हैं।',
            english:
                'The question numbers and marks are indicated against each question.',
        },
        {
            hindi: 'सभी प्रश्न हल करना अनिवार्य है।',
            english:
                'Please write down the Serial Number of the question in the answer-book at the given place before attempting it.',
        },
        {
            hindi: 'प्रश्न क्रमांक 1 से 20 तक वस्तुनिष्ठ प्रश्न हैं।',
            english:
                'This paper contains multiple sections with objective and descriptive questions.',
        },
    ];
    const generalInstructions = buildGeneralInstructions(paper);

    return (
        <section className="mx-auto mb-6 w-full max-w-[840px] bg-[#f7f4ef] p-4 text-black shadow-[0_12px_30px_rgba(15,23,42,0.12)] print:mb-0 print:max-w-none print:break-after-page print:shadow-none">
            <div className="border border-stone-400 bg-white p-4 print:min-h-[1120px]">
                {showFrontHeader ? (
                    <BarcodeRule />
                ) : (
                    <PageChrome paper={paper} pageNumber={pageNumber} compact />
                )}

                {showFrontHeader ? (
                    <>
                        <div className="mt-3 flex items-start justify-between text-[15px] font-bold">
                            <div>Series : {paper.series || '1GEFH'}</div>
                            <div>{paper.set_number || 'SET-1'}</div>
                        </div>

                        <div className="mt-2 flex items-start justify-between gap-4">
                            <div className="pt-5">
                                <div className="text-[11px]">रोल नं.</div>
                                <div className="text-[11px]">Roll No.</div>
                            </div>

                            {paper.pdf_settings.show_roll_boxes ? (
                                <div className="mt-5 flex gap-0">
                                    {Array.from({ length: 8 }).map(
                                        (_, index) => (
                                            <span
                                                key={`roll-${index}`}
                                                className="block h-8 w-8 border border-r-0 border-black last:border-r"
                                            />
                                        ),
                                    )}
                                </div>
                            ) : null}

                            <div className="ml-auto w-full max-w-[430px]">
                                <div className="text-right text-[11px] font-semibold">
                                    अनु.सू. संकेतांक
                                </div>
                                <div className="text-right text-[11px] font-semibold">
                                    Q.P. Code
                                </div>
                                <div className="text-right text-[30px] leading-none font-bold">
                                    {paper.paper_code || '31/1/1'}
                                </div>

                                <div className="mt-2 border border-black">
                                    <div className="grid grid-cols-[1fr_1.3fr] border-b border-black text-[10px] font-semibold">
                                        <div className="border-r border-black px-2 py-1">
                                            महत्वपूर्ण सूचना
                                        </div>
                                        <div className="px-2 py-1">NOTE</div>
                                    </div>
                                    <table className="w-full border-collapse">
                                        <tbody>
                                            {allInstructionRows.map(
                                                (row, index) => (
                                                    <HeaderTableRow
                                                        key={`header-row-${index}`}
                                                        index={index + 1}
                                                        hindi={row.hindi}
                                                        english={row.english}
                                                    />
                                                ),
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-[auto_1fr_auto] items-end gap-4">
                            <div className="flex flex-col items-center gap-1">
                                <QrPlaceholder />
                                <span className="text-[10px]">क्यूआर</span>
                            </div>

                            <div className="border border-black text-center">
                                <div className="border-b border-black px-4 py-1 text-[12px] font-semibold">
                                    {paper.subject_name || 'विज्ञान'}
                                </div>
                                <div className="px-4 py-1 text-[28px] leading-none font-bold uppercase">
                                    {paper.subject_name || 'SCIENCE'}
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-1">
                                <QrPlaceholder />
                                <span className="text-[10px]">QR</span>
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
                            <div className="border border-black px-2 py-1">
                                <div className="font-semibold">
                                    निर्धारित समय :{' '}
                                    {formatDuration(paper.duration_minutes)}
                                </div>
                                <div className="italic">
                                    Time allowed :{' '}
                                    {formatDuration(paper.duration_minutes)}
                                </div>
                            </div>
                            <div className="border border-black px-2 py-1 text-right">
                                <div className="font-semibold">
                                    अधिकतम अंक : {paper.max_marks}
                                </div>
                                <div className="italic">
                                    Maximum Marks : {paper.max_marks}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 space-y-2 text-[11px] leading-5">
                            {paper.header_notes_hi ? (
                                <p>{paper.header_notes_hi}</p>
                            ) : null}
                            {paper.header_notes_en ? (
                                <p className="italic">
                                    {paper.header_notes_en}
                                </p>
                            ) : null}
                            {paper.instructions_hi ? (
                                <p>{paper.instructions_hi}</p>
                            ) : null}
                            {paper.instructions_en ? (
                                <p className="italic">
                                    {paper.instructions_en}
                                </p>
                            ) : null}
                            <p>
                                प्रश्नपत्र का कुल रूप : {paper.sections.length}{' '}
                                खंड।
                            </p>
                            <p className="italic">
                                Question paper type:{' '}
                                {examTypeLabel(paper.exam_type)} | Session:{' '}
                                {paper.academic_session || '2025-26'}
                            </p>
                        </div>

                        <div className="mt-4 border-t border-black pt-3 text-[11px] leading-5">
                            {generalInstructions.map((item, index) => (
                                <p
                                    key={`general-instruction-${index}`}
                                    className={
                                        item.isHeading
                                            ? 'font-bold italic'
                                            : item.en.startsWith('(')
                                              ? 'mt-1'
                                              : ''
                                    }
                                >
                                    {item.hi}
                                    {!item.isHeading ? <br /> : null}
                                    {!item.isHeading ? (
                                        <span className="italic">
                                            {item.en}
                                        </span>
                                    ) : (
                                        <span className="ml-2">{item.en}</span>
                                    )}
                                </p>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="mt-3">
                        <div className="border-b border-black pb-3 text-[11px] leading-5">
                            <p className="font-bold italic">
                                General Instructions :
                            </p>
                            {generalInstructions.slice(1).map((item, index) => (
                                <p
                                    key={`repeat-instruction-${index}`}
                                    className="mt-1"
                                >
                                    {item.hi}
                                    <br />
                                    <span className="italic">{item.en}</span>
                                </p>
                            ))}
                        </div>
                    </div>
                )}

                <div className="mt-5 space-y-6">
                    {sections.map((section) => (
                        <section
                            key={section.id}
                            className="break-inside-avoid"
                        >
                            <div className="border-y border-black py-2 text-center">
                                <div className="text-[18px] font-bold tracking-wide uppercase">
                                    {section.title_hi || section.title_en}
                                </div>
                                {section.title_hi && section.title_en ? (
                                    <div className="text-[15px] font-semibold uppercase">
                                        {section.title_en}
                                    </div>
                                ) : null}
                            </div>

                            <div className="mt-2 flex items-end justify-between gap-4 text-[11px]">
                                <div className="max-w-[75%] space-y-1 leading-5">
                                    {section.instructions_hi ? (
                                        <div>{section.instructions_hi}</div>
                                    ) : null}
                                    {section.instructions_en ? (
                                        <div className="italic">
                                            {section.instructions_en}
                                        </div>
                                    ) : null}
                                </div>
                                <div className="text-right font-semibold">
                                    {section.marks_per_question
                                        ? `${section.marks_per_question} x ${section.question_count}`
                                        : `${section.question_count} questions`}
                                </div>
                            </div>

                            <div className="mt-3 space-y-4 text-[13px] leading-6">
                                {section.questions.map((question) => (
                                    <div
                                        key={question.id}
                                        className="break-inside-avoid"
                                    >
                                        <div className="grid grid-cols-[24px_1fr_auto] gap-3">
                                            <div className="font-semibold">
                                                {question.question_number}.
                                            </div>
                                            <QuestionText question={question} />
                                            <div className="font-semibold whitespace-nowrap">
                                                [{question.marks}]
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>

                <div className="mt-6 flex items-end justify-between border-t border-stone-500 pt-3 text-[11px]">
                    <div>
                        <div>*{paper.paper_code || '31/1/1'}*</div>
                        {paper.footer_notes_hi ? (
                            <div>{paper.footer_notes_hi}</div>
                        ) : null}
                        {paper.footer_notes_en ? (
                            <div className="italic">
                                {paper.footer_notes_en}
                            </div>
                        ) : null}
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full border border-black text-[11px] font-bold">
                            {pageNumber}
                        </div>
                        <div className="text-right">
                            <div>
                                {pageNumber < totalPages
                                    ? '[ P.T.O. ]'
                                    : '[ END OF QUESTION PAPER ]'}
                            </div>
                            <div className="italic">
                                Prepared by:{' '}
                                {paper.created_by || 'School Admin'}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default function QuestionPaperShow({
    paper,
    index_url,
    pdf_url,
}: Props) {
    const pages = pageChunkSections(paper.sections);

    return (
        <div
            className="space-y-6"
            style={{ fontFamily: 'var(--font-question-paper)' }}
        >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
                <div className="flex flex-wrap items-center gap-3">
                    <Link
                        href={index_url}
                        className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                    >
                        <ArrowLeft className="mr-2 size-4" />
                        Back
                    </Link>
                    <div>
                        <h1 className="text-2xl font-semibold text-[var(--dashboard-heading)]">
                            {paper.title}
                        </h1>
                        <p className="mt-1 text-sm text-[var(--dashboard-muted)]">
                            Board-style question paper preview for{' '}
                            {paper.class_name ?? 'school class'}.
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        window.open(pdf_url, '_blank', 'noopener,noreferrer')
                    }
                    className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                >
                    <Printer className="mr-2 size-4" />
                    Open PDF
                </button>
            </div>

            <div
                data-question-paper-print-root
                className="space-y-6 bg-stone-200/60 p-4 print:bg-transparent print:p-0"
            >
                {pages.map((pageSections, index) => (
                    <PaperPage
                        key={`paper-page-${index + 1}`}
                        paper={paper}
                        sections={pageSections}
                        pageNumber={index + 1}
                        totalPages={pages.length}
                        showFrontHeader={index === 0}
                    />
                ))}
            </div>
        </div>
    );
}

QuestionPaperShow.layout = (page: React.ReactNode) => (
    <TenantLayout title="Question Paper Preview">{page}</TenantLayout>
);
