<?php

namespace App\Services\Tenant;

use RuntimeException;

/** Builds a conflict-free class grid from the administrator's weekly rules. */
class AutomaticTimetableGenerator
{
    public function generate(array $data): array
    {
        $days = collect($data['days']);
        $periods = collect($data['periods'])->map(fn ($p) => (int) $p['number'])->values();
        $classes = collect($data['classes'])->keyBy(fn ($c) => (int) $c['class_id']);
        $rules = collect($data['subjects'])->filter(fn ($r) => (int) ($r['periods_per_week'] ?? 0) > 0);
        $slots = $days->flatMap(fn ($day) => $periods->map(fn ($period) => [$day['key'], $period]))->values();
        $blocked = collect();
        foreach ($data['vacant_teacher_periods'] ?? [] as $vacant) {
            $teacherId = (int) $vacant['teacher_id'];
            $count = max(1, (int) ($vacant['period_count'] ?? 1));
            if (! empty($vacant['period_numbers'])) {
                foreach ($vacant['day_keys'] ?? [] as $day) foreach ($vacant['period_numbers'] as $period) {
                    $blocked->put($teacherId.'|'.$day.'|'.$period, true);
                }
                continue;
            }
            if (! empty($vacant['period_number'])) {
                $blocked->put($teacherId.'|'.$vacant['day_key'].'|'.$vacant['period_number'], true);
                continue;
            }
            foreach ($slots ?? [] as [$day, $period]) {
                $key = $teacherId.'|'.$day.'|'.$period;
                if (! $blocked->has($key)) { $blocked->put($key, true); if (--$count === 0) break; }
            }
        }
        $teacherBusy = []; $teacherBusyGroups = []; $classBusy = []; $classGroups = []; $entries = [];
        foreach ($classes as $classId => $class) $classGroups[$classId] = $class['sitting_group'] ?? null;
        if (!empty($data['force_class_teacher_period_one'])) {
            foreach ($classes as $classId => $class) {
                $day = $days->first()['key'] ?? null;
                $period = 1;
                $teacherId = (int) ($class['class_teacher_id'] ?? 0);
                $key = $day.'|'.$period;
                $sameGroup = !empty($classGroups[$classId]) && in_array($classGroups[$classId], $teacherBusyGroups[$teacherId][$key] ?? [], true);
                $teacherIsBusy = $teacherBusy[$teacherId][$key] ?? false;
                if ($day && $teacherId && !$blocked->has($teacherId.'|'.$key) && (!$teacherIsBusy || $sameGroup)) {
                    $classBusy[$classId][$key] = true;
                    $teacherBusy[$teacherId][$key] = true;
                    $teacherBusyGroups[$teacherId][$key][] = $classGroups[$classId];
                    $entries[] = $this->entry($classId, $day, $period, ['subject_label_en' => 'Class teacher period', 'subject_label_hi' => 'कक्षा शिक्षक पीरियड'], $teacherId, '');
                }
            }
        }
        foreach ($rules as $rule) {
            $classIds = collect($rule['class_ids'] ?? [])->map(fn ($id) => (int) $id)->filter()->values();
            if ($classIds->isEmpty() && isset($rule['class_id'])) $classIds = collect([(int) $rule['class_id']]);
            $teacherId = (int) ($rule['teacher_id'] ?? 0);
            if (!$teacherId || $classIds->isEmpty()) continue;
            $group = trim((string) ($rule['together_group'] ?? ''));
            $needed = (int) $rule['periods_per_week'];
            for ($n = 0; $n < $needed; $n++) {
                $placed = false;
                foreach ($slots as [$day, $period]) {
                    $key = $day.'|'.$period;
                    if ($blocked->has($teacherId.'|'.$key) || isset($teacherBusy[$teacherId][$key])) continue;
                    if ($classIds->contains(fn ($id) => isset($classBusy[$id][$key]))) continue;
                    foreach ($classIds as $classId) { $classBusy[$classId][$key] = true; $entries[] = $this->entry($classId, $day, $period, $rule, $teacherId, $group); }
                    $teacherBusy[$teacherId][$key] = true; $placed = true; break;
                }
                if (!$placed) throw new RuntimeException('Could not place all weekly periods for '.($rule['subject_label_en'] ?? 'a subject').'. Reduce periods or add teacher capacity.');
            }
        }

        // Every class slot receives an activity, so class grids never contain blanks.
        foreach ($classes as $classId => $class) foreach ($slots as [$day, $period]) {
            $key = $day.'|'.$period; if (isset($classBusy[$classId][$key])) continue;
            $teacherId = (int) ($class['class_teacher_id'] ?? 0);
            $sameGroup = !empty($classGroups[$classId]) && in_array($classGroups[$classId], $teacherBusyGroups[$teacherId][$key] ?? [], true);
            if (!$teacherId || $blocked->has($teacherId.'|'.$key) || (isset($teacherBusy[$teacherId][$key]) && !$sameGroup)) throw new RuntimeException('A class has an unfilled period and its class teacher is unavailable: '.($class['class_label_en'] ?? $classId));
            $classBusy[$classId][$key] = true; $teacherBusy[$teacherId][$key] = true;
            $teacherBusyGroups[$teacherId][$key][] = $classGroups[$classId];
            $entries[] = $this->entry($classId, $day, $period, ['subject_label_en' => 'Class activity', 'subject_label_hi' => 'कक्षा गतिविधि'], $teacherId, '');
        }
        return $entries;
    }

    private function entry(int $classId, string $day, int $period, array $rule, int $teacherId, string $group): array
    { return ['class_id'=>$classId,'day_key'=>$day,'period_number'=>$period,'subject_id'=>$rule['subject_id'] ?? null,'teacher_id'=>$teacherId,'subject_label_en'=>$rule['subject_label_en'] ?? null,'subject_label_hi'=>$rule['subject_label_hi'] ?? null,'notes_en'=>$group ? 'Combined class: '.$group : null]; }
}
