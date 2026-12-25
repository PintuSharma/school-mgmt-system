<?php

namespace App\Support;

class FinalExamSeatingArrangementGenerator
{
    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function generate(array $payload): array
    {
        $skippedRollNumbers = $this->parseRollNumberList((string) ($payload['skipped_roll_numbers'] ?? ''));
        $skipLookup = array_fill_keys($skippedRollNumbers, true);
        $rooms = [];
        $totalSeats = 0;
        $filledSeats = 0;

        foreach ($payload['rooms'] as $roomIndex => $room) {
            $rows = (int) $room['rows'];
            $columns = (int) $room['columns'];
            $seatMultiplier = ($room['desk_mode'] ?? 'single') === 'double' ? 2 : 1;
            $roomGrid = array_fill(0, $rows, array_fill(0, $columns, []));
            $rangeSummaries = [];
            $roomFilledSeats = 0;

            foreach ($room['ranges'] as $columnIndex => $range) {
                $start = (string) $range['start_roll_number'];
                $end = (string) $range['end_roll_number'];
                $secondStart = trim((string) ($range['second_start_roll_number'] ?? ''));
                $secondEnd = trim((string) ($range['second_end_roll_number'] ?? ''));
                $hasSecondRange = $seatMultiplier === 2 && $secondStart !== '' && $secondEnd !== '';
                $rollNumbers = $this->buildRollNumberSequence($start, $end, $skipLookup);
                $capacity = $rows * $seatMultiplier;

                if ($hasSecondRange) {
                    $secondRollNumbers = $this->buildRollNumberSequence($secondStart, $secondEnd, $skipLookup);
                    $firstAssigned = array_slice($rollNumbers['values'], 0, $rows);
                    $secondAssigned = array_slice($secondRollNumbers['values'], 0, $rows);

                    for ($rowIndex = 0; $rowIndex < $rows; $rowIndex++) {
                        $roomGrid[$rowIndex][$columnIndex] = array_values(array_filter(
                            [$firstAssigned[$rowIndex] ?? null, $secondAssigned[$rowIndex] ?? null],
                            static fn (?string $value) => filled($value),
                        ));
                    }

                    $assignedCount = count($firstAssigned) + count($secondAssigned);
                    $overflowCount = max(0, count($rollNumbers['values']) - $rows) + max(0, count($secondRollNumbers['values']) - $rows);
                    $skippedCount = $rollNumbers['skipped_count'] + $secondRollNumbers['skipped_count'];
                    $rangeLabel = $start.' - '.$end.' | '.$secondStart.' - '.$secondEnd;
                } else {
                    $assigned = array_slice($rollNumbers['values'], 0, $capacity);
                    $overflow = array_slice($rollNumbers['values'], $capacity);

                    for ($rowIndex = 0; $rowIndex < $rows; $rowIndex++) {
                        $offset = $rowIndex * $seatMultiplier;
                        $roomGrid[$rowIndex][$columnIndex] = array_values(array_filter(
                            array_slice($assigned, $offset, $seatMultiplier),
                            static fn (?string $value) => filled($value),
                        ));
                    }

                    $assignedCount = count($assigned);
                    $overflowCount = count($overflow);
                    $skippedCount = $rollNumbers['skipped_count'];
                    $rangeLabel = $start.' - '.$end;
                }

                $roomFilledSeats += $assignedCount;

                $rangeSummaries[] = [
                    'column_number' => $columnIndex + 1,
                    'label' => $range['label'] ?? 'Column '.($columnIndex + 1),
                    'start_roll_number' => $start,
                    'end_roll_number' => $end,
                    'second_start_roll_number' => $secondStart,
                    'second_end_roll_number' => $secondEnd,
                    'range_label' => $rangeLabel,
                    'assigned_count' => $assignedCount,
                    'overflow_count' => $overflowCount,
                    'skipped_count' => $skippedCount,
                    'empty_seats' => max(0, $capacity - $assignedCount),
                ];
            }

            $roomSeatCapacity = $rows * $columns * $seatMultiplier;
            $totalSeats += $roomSeatCapacity;
            $filledSeats += $roomFilledSeats;

            $rooms[] = [
                'room_number' => trim((string) $room['room_number']),
                'rows' => $rows,
                'columns' => $columns,
                'desk_mode' => $room['desk_mode'],
                'seat_multiplier' => $seatMultiplier,
                'seat_label' => $seatMultiplier === 2 ? 'Double seating' : 'Single seating',
                'seat_capacity' => $roomSeatCapacity,
                'filled_seats' => $roomFilledSeats,
                'grid' => $roomGrid,
                'ranges' => $rangeSummaries,
                'room_label' => 'Room '.trim((string) $room['room_number']),
                'serial' => $roomIndex + 1,
            ];
        }

        return [
            'school_name' => trim((string) $payload['school_name']),
            'exam_name' => trim((string) $payload['exam_name']),
            'skipped_roll_numbers' => $skippedRollNumbers,
            'total_rooms' => count($rooms),
            'total_seats' => $totalSeats,
            'filled_seats' => $filledSeats,
            'rooms' => $rooms,
        ];
    }

    /**
     * @param  array<int, bool>  $skipLookup
     * @return array{values: list<string>, skipped_count: int}
     */
    protected function buildRollNumberSequence(string $start, string $end, array $skipLookup): array
    {
        $startNumber = (int) $start;
        $endNumber = (int) $end;
        $width = max(strlen($start), strlen($end));
        $values = [];
        $skippedCount = 0;

        for ($number = $startNumber; $number <= $endNumber; $number++) {
            if (isset($skipLookup[$number])) {
                $skippedCount++;

                continue;
            }

            $values[] = str_pad((string) $number, $width, '0', STR_PAD_LEFT);
        }

        return [
            'values' => $values,
            'skipped_count' => $skippedCount,
        ];
    }

    /**
     * @return list<int>
     */
    protected function parseRollNumberList(string $value): array
    {
        return collect(preg_split('/[^0-9]+/', $value) ?: [])
            ->filter(static fn (string $item) => $item !== '')
            ->map(static fn (string $item) => (int) $item)
            ->unique()
            ->sort()
            ->values()
            ->all();
    }
}
