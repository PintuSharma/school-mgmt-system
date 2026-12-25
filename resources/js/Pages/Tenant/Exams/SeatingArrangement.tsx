import { Link, useForm } from '@inertiajs/react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import React from 'react';
import { DashboardSection } from '@/Components/DashboardPrimitives';
import FormCard from '@/Components/FormCard';
import InputError from '@/components/input-error';
import TenantLayout from '@/Layouts/TenantLayout';

type RangeDraft = {
    label: string;
    start_roll_number: string;
    end_roll_number: string;
    second_start_roll_number?: string;
    second_end_roll_number?: string;
};

type RoomDraft = {
    room_number: string;
    rows: string;
    columns: string;
    desk_mode: 'single' | 'double';
    ranges: RangeDraft[];
};

type SeatingForm = {
    school_name: string;
    exam_name: string;
    skipped_roll_numbers: string;
    rooms: RoomDraft[];
};

type PreviewRoom = {
    room_number: string;
    rows: number;
    columns: number;
    seat_label: string;
    seat_capacity: number;
    filled_seats: number;
    grid: string[][][];
    ranges: {
        column_number: number;
        label: string;
        range_label: string;
        assigned_count: number;
        overflow_count: number;
        skipped_count: number;
        empty_seats: number;
    }[];
};

type PreviewPayload = {
    school_name: string;
    exam_name: string;
    skipped_roll_numbers: number[];
    total_rooms: number;
    total_seats: number;
    filled_seats: number;
    rooms: PreviewRoom[];
};

type Props = {
    form: SeatingForm;
    preview: PreviewPayload | null;
    saved_arrangement: {
        id: number;
        created_at: string | null;
    } | null;
    recent_arrangements: {
        id: number;
        school_name: string;
        exam_name: string;
        rooms_count: number;
        created_at: string | null;
        show_url: string;
    }[];
    submit_url: string;
    index_url: string;
};

const inputClassName =
    'block w-full rounded-[16px] border border-[var(--dashboard-line)] bg-white/80 px-4 py-3 text-sm text-[var(--dashboard-heading)] outline-none transition focus:border-violet-400 dark:bg-white/5';

const textareaClassName = `${inputClassName} min-h-[110px]`;

function createRange(columnNumber: number): RangeDraft {
    return {
        label: `Column ${columnNumber}`,
        start_roll_number: '',
        end_roll_number: '',
        second_start_roll_number: '',
        second_end_roll_number: '',
    };
}

function createRoom(roomNumber: number): RoomDraft {
    return {
        room_number: String(100 + roomNumber),
        rows: '5',
        columns: '4',
        desk_mode: 'single',
        ranges: [
            createRange(1),
            createRange(2),
            createRange(3),
            createRange(4),
        ],
    };
}

export default function SeatingArrangement({
    form: initialForm,
    preview,
    saved_arrangement,
    recent_arrangements,
    submit_url,
    index_url,
}: Props) {
    const form = useForm<SeatingForm>(initialForm);

    const updateRoom = (
        roomIndex: number,
        updater: (room: RoomDraft) => RoomDraft,
    ) => {
        form.setData(
            'rooms',
            form.data.rooms.map((room, index) =>
                index === roomIndex ? updater(room) : room,
            ),
        );
    };

    const syncRangeCount = (
        room: RoomDraft,
        nextColumnsValue: string,
    ): RoomDraft => {
        const nextColumns = Math.max(1, Number(nextColumnsValue) || 1);
        const nextRanges = Array.from({ length: nextColumns }, (_, index) => ({
            label: `Column ${index + 1}`,
            start_roll_number: room.ranges[index]?.start_roll_number ?? '',
            end_roll_number: room.ranges[index]?.end_roll_number ?? '',
            second_start_roll_number:
                room.ranges[index]?.second_start_roll_number ?? '',
            second_end_roll_number:
                room.ranges[index]?.second_end_roll_number ?? '',
        }));

        return {
            ...room,
            columns: String(nextColumns),
            ranges: nextRanges,
        };
    };

    return (
        <div className="space-y-6">
            <style>{`
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 10mm;
                    }
                    .print-hidden { display: none !important; }
                    .print-room { break-after: page; page-break-after: always; }
                    .print-room:last-child { break-after: auto; page-break-after: auto; }
                    body { background: white !important; }
                    .print-room-shell {
                        width: 190mm;
                        min-height: 277mm;
                        margin: 0 auto;
                        box-shadow: none !important;
                        border: none !important;
                        border-radius: 0 !important;
                        padding: 0 !important;
                    }
                    .print-table td, .print-table th {
                        font-size: 11px;
                    }
                }
            `}</style>

            <div className="print-hidden flex justify-end">
                <Link
                    href={index_url}
                    className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)] no-underline"
                >
                    Back to exams
                </Link>
            </div>

            <FormCard
                title="Final exam seating arrangement"
                description="Enter room details, rows, columns, desk type, per-column roll-number ranges, and any skipped roll numbers. The generated preview is designed for direct browser printing."
            >
                <form
                    className="print-hidden space-y-6"
                    onSubmit={(event) => {
                        event.preventDefault();
                        form.post(submit_url);
                    }}
                >
                    <div className="grid gap-4 md:grid-cols-2">
                        <Field
                            label="School name"
                            error={form.errors.school_name}
                        >
                            <input
                                className={inputClassName}
                                value={form.data.school_name}
                                onChange={(event) =>
                                    form.setData(
                                        'school_name',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                        <Field label="Exam name" error={form.errors.exam_name}>
                            <input
                                className={inputClassName}
                                value={form.data.exam_name}
                                onChange={(event) =>
                                    form.setData(
                                        'exam_name',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                    </div>

                    <Field
                        label="Skipped roll numbers"
                        error={form.errors.skipped_roll_numbers}
                    >
                        <textarea
                            className={textareaClassName}
                            value={form.data.skipped_roll_numbers}
                            onChange={(event) =>
                                form.setData(
                                    'skipped_roll_numbers',
                                    event.target.value,
                                )
                            }
                            placeholder="Example: 1005, 1012, 1031"
                        />
                    </Field>

                    <div className="space-y-5">
                        {form.data.rooms.map((room, roomIndex) => (
                            <div
                                key={`room-${roomIndex}`}
                                className="rounded-[24px] border border-[var(--dashboard-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,244,255,0.92))] p-5 dark:bg-[linear-gradient(180deg,rgba(23,37,61,0.96),rgba(19,31,51,0.92))]"
                            >
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div>
                                        <div className="text-xs font-bold tracking-[0.22em] text-[var(--dashboard-muted)] uppercase">
                                            Room {roomIndex + 1}
                                        </div>
                                        <div className="mt-1 text-lg font-semibold text-[var(--dashboard-heading)]">
                                            Room seating setup
                                        </div>
                                    </div>
                                    {form.data.rooms.length > 1 ? (
                                        <button
                                            type="button"
                                            className="inline-flex items-center justify-center rounded-[14px] border border-rose-300/70 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200"
                                            onClick={() =>
                                                form.setData(
                                                    'rooms',
                                                    form.data.rooms.filter(
                                                        (_, index) =>
                                                            index !== roomIndex,
                                                    ),
                                                )
                                            }
                                        >
                                            <Trash2 className="mr-2 size-4" />
                                            Remove room
                                        </button>
                                    ) : null}
                                </div>

                                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                    <Field
                                        label="Room number"
                                        error={
                                            form.errors[
                                                `rooms.${roomIndex}.room_number`
                                            ]
                                        }
                                    >
                                        <input
                                            className={inputClassName}
                                            value={room.room_number}
                                            onChange={(event) =>
                                                updateRoom(
                                                    roomIndex,
                                                    (item) => ({
                                                        ...item,
                                                        room_number:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Rows"
                                        error={
                                            form.errors[
                                                `rooms.${roomIndex}.rows`
                                            ]
                                        }
                                    >
                                        <input
                                            className={inputClassName}
                                            type="number"
                                            min="1"
                                            value={room.rows}
                                            onChange={(event) =>
                                                updateRoom(
                                                    roomIndex,
                                                    (item) => ({
                                                        ...item,
                                                        rows: event.target
                                                            .value,
                                                    }),
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Columns"
                                        error={
                                            form.errors[
                                                `rooms.${roomIndex}.columns`
                                            ]
                                        }
                                    >
                                        <input
                                            className={inputClassName}
                                            type="number"
                                            min="1"
                                            value={room.columns}
                                            onChange={(event) =>
                                                updateRoom(roomIndex, (item) =>
                                                    syncRangeCount(
                                                        item,
                                                        event.target.value,
                                                    ),
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        label="Desk seating"
                                        error={
                                            form.errors[
                                                `rooms.${roomIndex}.desk_mode`
                                            ]
                                        }
                                    >
                                        <select
                                            className={inputClassName}
                                            value={room.desk_mode}
                                            onChange={(event) =>
                                                updateRoom(
                                                    roomIndex,
                                                    (item) => ({
                                                        ...item,
                                                        desk_mode: event.target
                                                            .value as
                                                            | 'single'
                                                            | 'double',
                                                    }),
                                                )
                                            }
                                        >
                                            <option value="single">
                                                Single student per desk
                                            </option>
                                            <option value="double">
                                                Double student per desk
                                            </option>
                                        </select>
                                    </Field>
                                </div>

                                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                    {room.ranges.map((range, rangeIndex) => (
                                        <div
                                            key={`room-${roomIndex}-range-${rangeIndex}`}
                                            className="space-y-3 rounded-[18px] border border-[var(--dashboard-line)] bg-white/75 p-4 dark:bg-white/5"
                                        >
                                            <div className="text-sm font-semibold text-[var(--dashboard-heading)]">
                                                {range.label}
                                            </div>
                                            <Field
                                                label={
                                                    room.desk_mode === 'double'
                                                        ? 'Seat 1 start roll number'
                                                        : 'Start roll number'
                                                }
                                                error={
                                                    form.errors[
                                                        `rooms.${roomIndex}.ranges.${rangeIndex}.start_roll_number`
                                                    ]
                                                }
                                            >
                                                <input
                                                    className={inputClassName}
                                                    inputMode="numeric"
                                                    placeholder="e.g. 901"
                                                    value={
                                                        range.start_roll_number
                                                    }
                                                    onChange={(event) =>
                                                        updateRoom(
                                                            roomIndex,
                                                            (item) => ({
                                                                ...item,
                                                                ranges: item.ranges.map(
                                                                    (
                                                                        currentRange,
                                                                        currentRangeIndex,
                                                                    ) =>
                                                                        currentRangeIndex ===
                                                                        rangeIndex
                                                                            ? {
                                                                                  ...currentRange,
                                                                                  start_roll_number:
                                                                                      event
                                                                                          .target
                                                                                          .value,
                                                                              }
                                                                            : currentRange,
                                                                ),
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label={
                                                    room.desk_mode === 'double'
                                                        ? 'Seat 1 end roll number'
                                                        : 'End roll number'
                                                }
                                                error={
                                                    form.errors[
                                                        `rooms.${roomIndex}.ranges.${rangeIndex}.end_roll_number`
                                                    ]
                                                }
                                            >
                                                <input
                                                    className={inputClassName}
                                                    inputMode="numeric"
                                                    placeholder="e.g. 920"
                                                    value={
                                                        range.end_roll_number
                                                    }
                                                    onChange={(event) =>
                                                        updateRoom(
                                                            roomIndex,
                                                            (item) => ({
                                                                ...item,
                                                                ranges: item.ranges.map(
                                                                    (
                                                                        currentRange,
                                                                        currentRangeIndex,
                                                                    ) =>
                                                                        currentRangeIndex ===
                                                                        rangeIndex
                                                                            ? {
                                                                                  ...currentRange,
                                                                                  end_roll_number:
                                                                                      event
                                                                                          .target
                                                                                          .value,
                                                                              }
                                                                            : currentRange,
                                                                ),
                                                            }),
                                                        )
                                                    }
                                                />
                                            </Field>
                                            {room.desk_mode === 'double' ? (
                                                <>
                                                    <Field
                                                        label="Seat 2 start roll number"
                                                        error={
                                                            form.errors[
                                                                `rooms.${roomIndex}.ranges.${rangeIndex}.second_start_roll_number`
                                                            ]
                                                        }
                                                    >
                                                        <input
                                                            className={
                                                                inputClassName
                                                            }
                                                            inputMode="numeric"
                                                            placeholder="Optional (e.g. 1001)"
                                                            value={
                                                                range.second_start_roll_number ??
                                                                ''
                                                            }
                                                            onChange={(event) =>
                                                                updateRoom(
                                                                    roomIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        ranges: item.ranges.map(
                                                                            (
                                                                                currentRange,
                                                                                currentRangeIndex,
                                                                            ) =>
                                                                                currentRangeIndex ===
                                                                                rangeIndex
                                                                                    ? {
                                                                                          ...currentRange,
                                                                                          second_start_roll_number:
                                                                                              event
                                                                                                  .target
                                                                                                  .value,
                                                                                      }
                                                                                    : currentRange,
                                                                        ),
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                    </Field>
                                                    <Field
                                                        label="Seat 2 end roll number"
                                                        error={
                                                            form.errors[
                                                                `rooms.${roomIndex}.ranges.${rangeIndex}.second_end_roll_number`
                                                            ]
                                                        }
                                                    >
                                                        <input
                                                            className={
                                                                inputClassName
                                                            }
                                                            inputMode="numeric"
                                                            placeholder="Optional (e.g. 1020)"
                                                            value={
                                                                range.second_end_roll_number ??
                                                                ''
                                                            }
                                                            onChange={(event) =>
                                                                updateRoom(
                                                                    roomIndex,
                                                                    (item) => ({
                                                                        ...item,
                                                                        ranges: item.ranges.map(
                                                                            (
                                                                                currentRange,
                                                                                currentRangeIndex,
                                                                            ) =>
                                                                                currentRangeIndex ===
                                                                                rangeIndex
                                                                                    ? {
                                                                                          ...currentRange,
                                                                                          second_end_roll_number:
                                                                                              event
                                                                                                  .target
                                                                                                  .value,
                                                                                      }
                                                                                    : currentRange,
                                                                        ),
                                                                    }),
                                                                )
                                                            }
                                                        />
                                                    </Field>
                                                </>
                                            ) : null}
                                        </div>
                                    ))}
                                </div>

                                <InputError
                                    className="mt-3"
                                    message={
                                        form.errors[`rooms.${roomIndex}.ranges`]
                                    }
                                />
                            </div>
                        ))}
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-[16px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)] px-4 py-3 text-sm font-semibold text-[var(--dashboard-heading)]"
                            onClick={() =>
                                form.setData('rooms', [
                                    ...form.data.rooms,
                                    createRoom(form.data.rooms.length + 1),
                                ])
                            }
                        >
                            <Plus className="mr-2 size-4" />
                            Add room
                        </button>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg transition hover:opacity-95 disabled:opacity-60"
                        >
                            Save and generate A4 format
                        </button>
                    </div>
                </form>
            </FormCard>

            <DashboardSection
                title="Saved Arrangements"
                subtitle="Recently saved seating arrangements from the tenant database."
                className="print-hidden"
            >
                {recent_arrangements.length === 0 ? (
                    <div className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-4 py-6 text-sm text-[var(--dashboard-muted)]">
                        No seating arrangement has been saved yet.
                    </div>
                ) : (
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                        {recent_arrangements.map((arrangement) => (
                            <Link
                                key={arrangement.id}
                                href={arrangement.show_url}
                                className="rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/45 px-4 py-4 text-sm no-underline transition hover:bg-[var(--dashboard-chip)]"
                            >
                                <div className="font-semibold text-[var(--dashboard-heading)]">
                                    {arrangement.exam_name}
                                </div>
                                <div className="mt-1 text-[var(--dashboard-muted)]">
                                    {arrangement.school_name}
                                </div>
                                <div className="mt-2 text-xs tracking-[0.18em] text-[var(--dashboard-muted)] uppercase">
                                    {arrangement.rooms_count} room
                                    {arrangement.rooms_count === 1 ? '' : 's'}
                                </div>
                                <div className="mt-2 text-xs text-[var(--dashboard-muted)]">
                                    {arrangement.created_at ?? 'Saved record'}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </DashboardSection>

            {preview ? (
                <>
                    <DashboardSection
                        title="Print Preview"
                        subtitle={`${preview.total_rooms} room${preview.total_rooms === 1 ? '' : 's'}, ${preview.filled_seats} roll number${preview.filled_seats === 1 ? '' : 's'} placed, ${preview.total_seats} total seats available.`}
                        action={
                            <button
                                type="button"
                                className="print-hidden inline-flex items-center justify-center rounded-[16px] bg-[var(--dashboard-button)] px-5 py-3 text-sm font-semibold text-[var(--dashboard-button-foreground)] shadow-lg"
                                onClick={() => window.print()}
                            >
                                <Printer className="mr-2 size-4" />
                                Print now
                            </button>
                        }
                    >
                        <div className="space-y-3">
                            {saved_arrangement ? (
                                <div className="print-hidden rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-3 text-sm text-[var(--dashboard-muted)]">
                                    Saved arrangement ID:{' '}
                                    <span className="font-semibold text-[var(--dashboard-heading)]">
                                        #{saved_arrangement.id}
                                    </span>{' '}
                                    {saved_arrangement.created_at
                                        ? `| Saved on ${saved_arrangement.created_at}`
                                        : ''}
                                </div>
                            ) : null}
                            {preview.skipped_roll_numbers.length > 0 ? (
                                <div className="print-hidden rounded-[18px] border border-[var(--dashboard-line)] bg-[var(--dashboard-chip)]/55 px-4 py-3 text-sm text-[var(--dashboard-muted)]">
                                    Skipped roll numbers:{' '}
                                    {preview.skipped_roll_numbers.join(', ')}
                                </div>
                            ) : null}
                        </div>
                    </DashboardSection>

                    <div className="space-y-6">
                        {preview.rooms.map((room, roomIndex) => (
                            <section
                                key={`${room.room_number}-${roomIndex}`}
                                className="print-room print-room-shell rounded-[24px] border border-[var(--dashboard-line)] bg-white p-6 shadow-[var(--dashboard-shadow)]"
                            >
                                <div className="border-b border-slate-200 pb-4 text-center">
                                    <div className="text-2xl font-bold tracking-wide text-slate-900">
                                        {preview.school_name}
                                    </div>
                                    <div className="mt-2 text-lg font-semibold text-slate-700">
                                        {preview.exam_name}
                                    </div>
                                    <div className="mt-2 text-sm font-semibold tracking-[0.22em] text-slate-500 uppercase">
                                        Room No: {room.room_number}
                                    </div>
                                    <div className="mt-2 text-sm text-slate-600">
                                        {room.seat_label} | Rows: {room.rows} |
                                        Columns: {room.columns}
                                    </div>
                                </div>

                                <div className="mt-6 overflow-x-auto">
                                    <table className="print-table min-w-full border-collapse border border-slate-300 text-center text-sm text-slate-800">
                                        <thead>
                                            <tr>
                                                <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                                                    Row / Column
                                                </th>
                                                {Array.from(
                                                    { length: room.columns },
                                                    (_, columnIndex) => (
                                                        <th
                                                            key={`room-${roomIndex}-column-${columnIndex}`}
                                                            className="border border-slate-300 bg-slate-100 px-3 py-2"
                                                        >
                                                            C{columnIndex + 1}
                                                        </th>
                                                    ),
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {room.grid.map((row, rowNumber) => (
                                                <tr
                                                    key={`room-${roomIndex}-row-${rowNumber}`}
                                                >
                                                    <td className="border border-slate-300 bg-slate-50 px-3 py-3 font-semibold">
                                                        R{rowNumber + 1}
                                                    </td>
                                                    {row.map(
                                                        (cell, cellIndex) => (
                                                            <td
                                                                key={`room-${roomIndex}-row-${rowNumber}-cell-${cellIndex}`}
                                                                className="border border-slate-300 px-3 py-3 align-top"
                                                            >
                                                                {cell.length >
                                                                0 ? (
                                                                    <div
                                                                        className={
                                                                            cell.length >
                                                                            1
                                                                                ? 'grid grid-cols-2 gap-1.5'
                                                                                : 'space-y-1'
                                                                        }
                                                                    >
                                                                        {cell.map(
                                                                            (
                                                                                rollNumber,
                                                                            ) => (
                                                                                <div
                                                                                    key={
                                                                                        rollNumber
                                                                                    }
                                                                                    className="rounded-md border border-slate-200 px-2 py-1 font-semibold"
                                                                                >
                                                                                    {
                                                                                        rollNumber
                                                                                    }
                                                                                </div>
                                                                            ),
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <div className="text-slate-300">
                                                                        -
                                                                    </div>
                                                                )}
                                                            </td>
                                                        ),
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="mt-6">
                                    <div className="text-sm font-bold tracking-[0.2em] text-slate-500 uppercase">
                                        Range Description
                                    </div>
                                    <div className="mt-3 overflow-x-auto">
                                        <table className="print-table min-w-full border-collapse border border-slate-300 text-left text-sm text-slate-800">
                                            <thead>
                                                <tr>
                                                    <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                                                        Column
                                                    </th>
                                                    <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                                                        Roll Range
                                                    </th>
                                                    <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                                                        Placed
                                                    </th>
                                                    <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                                                        Skipped
                                                    </th>
                                                    <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                                                        Empty Seats
                                                    </th>
                                                    <th className="border border-slate-300 bg-slate-100 px-3 py-2">
                                                        Overflow
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {room.ranges.map((range) => (
                                                    <tr
                                                        key={`${room.room_number}-${range.column_number}`}
                                                    >
                                                        <td className="border border-slate-300 px-3 py-2 font-semibold">
                                                            {range.label}
                                                        </td>
                                                        <td className="border border-slate-300 px-3 py-2">
                                                            {range.range_label}
                                                        </td>
                                                        <td className="border border-slate-300 px-3 py-2">
                                                            {
                                                                range.assigned_count
                                                            }
                                                        </td>
                                                        <td className="border border-slate-300 px-3 py-2">
                                                            {
                                                                range.skipped_count
                                                            }
                                                        </td>
                                                        <td className="border border-slate-300 px-3 py-2">
                                                            {range.empty_seats}
                                                        </td>
                                                        <td className="border border-slate-300 px-3 py-2">
                                                            {
                                                                range.overflow_count
                                                            }
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </section>
                        ))}
                    </div>
                </>
            ) : null}
        </div>
    );
}

function Field({
    label,
    error,
    children,
}: {
    label: string;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-[var(--dashboard-heading)]">
                {label}
            </label>
            {children}
            <InputError className="mt-2" message={error} />
        </div>
    );
}

SeatingArrangement.layout = (page: React.ReactNode) => (
    <TenantLayout title="Final Exam Seating">{page}</TenantLayout>
);
