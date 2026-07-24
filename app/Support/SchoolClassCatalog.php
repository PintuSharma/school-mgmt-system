<?php

declare(strict_types=1);

namespace App\Support;

class SchoolClassCatalog
{
    /**
     * @return array<int, string>
     */
    public static function classNames(): array
    {
        return array_map(static fn (int $number): string => (string) $number, range(1, 12));
    }

    /**
     * @return array<int, string>
     */
    public static function sectionNames(): array
    {
        return ['A', 'B'];
    }

    /**
     * @return array<int, array{name_en: string, name_hi: string, section_en: string, section_hi: string, grade_en: string, grade_hi: string}>
     */
    public static function classes(): array
    {
        $classes = [];

        foreach (self::classNames() as $name) {
            foreach (self::sectionNames() as $section) {
                $classes[] = [
                    'name_en' => $name,
                    'name_hi' => $name,
                    'section_en' => $section,
                    'section_hi' => $section,
                    'grade_en' => self::gradeEn($name),
                    'grade_hi' => self::gradeHi($name),
                ];
            }
        }

        return $classes;
    }

    public static function normalizeClassName(?string $value): ?string
    {
        $value = strtoupper(trim((string) $value));

        if ($value === '') {
            return null;
        }

        if (preg_match('/^\d{1,2}$/', $value) === 1) {
            $number = (int) $value;

            return $number >= 1 && $number <= 12 ? (string) $number : null;
        }

        return match ($value) {
            'I', '1ST', 'CLASS 1', 'CLASS I' => '1',
            'II', '2ND', 'CLASS 2', 'CLASS II' => '2',
            'III', '3RD', 'CLASS 3', 'CLASS III' => '3',
            'IV', '4TH', 'CLASS 4', 'CLASS IV' => '4',
            'V', '5TH', 'CLASS 5', 'CLASS V' => '5',
            'VI', '6TH', 'CLASS 6', 'CLASS VI' => '6',
            'VII', '7TH', 'CLASS 7', 'CLASS VII' => '7',
            'VIII', '8TH', 'CLASS 8', 'CLASS VIII' => '8',
            'IX', '9TH', 'CLASS 9', 'CLASS IX' => '9',
            'X', '10TH', 'CLASS 10', 'CLASS X' => '10',
            'XI', '11TH', 'CLASS 11', 'CLASS XI' => '11',
            'XII', '12TH', 'CLASS 12', 'CLASS XII' => '12',
            default => null,
        };
    }

    public static function normalizeSection(?string $value): ?string
    {
        $value = strtoupper(trim((string) $value));

        if ($value === '') {
            return null;
        }

        return in_array($value, self::sectionNames(), true) ? $value : null;
    }

    public static function gradeEn(string $className): string
    {
        $number = (int) $className;

        return match (true) {
            $number <= 5 => 'Primary',
            $number <= 8 => 'Middle',
            $number <= 10 => 'Secondary',
            default => 'Senior Secondary',
        };
    }

    public static function gradeHi(string $className): string
    {
        $number = (int) $className;

        return match (true) {
            $number <= 5 => 'प्राथमिक',
            $number <= 8 => 'मिडिल',
            $number <= 10 => 'माध्यमिक',
            default => 'उच्च माध्यमिक',
        };
    }

    public static function numericOrderCase(?string $table = null): string
    {
        $prefix = $table ? $table.'.' : '';
        $column = "COALESCE(NULLIF({$prefix}name_en, ''), NULLIF({$prefix}name, ''), NULLIF({$prefix}grade_en, ''), NULLIF({$prefix}grade, ''))";

        return "CASE
            WHEN {$column} REGEXP '^[0-9]+'
                THEN CAST({$column} AS UNSIGNED)
            ELSE 999
        END";
    }

    public static function displayOrderColumn(?string $table = null): string
    {
        $prefix = $table ? $table.'.' : '';

        return "COALESCE(NULLIF({$prefix}name_en, ''), NULLIF({$prefix}name, ''), NULLIF({$prefix}grade_en, ''), NULLIF({$prefix}grade, ''))";
    }

    public static function sectionOrderColumn(?string $table = null): string
    {
        $prefix = $table ? $table.'.' : '';

        return "COALESCE(NULLIF({$prefix}section_en, ''), NULLIF({$prefix}section, ''), NULLIF({$prefix}section_hi, ''))";
    }
}
