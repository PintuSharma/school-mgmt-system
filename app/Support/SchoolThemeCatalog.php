<?php

namespace App\Support;

class SchoolThemeCatalog
{
    /**
     * @return array<string, array<string, string>>
     */
    public static function all(): array
    {
        return [
            'ocean' => [
                'primary' => '#0f766e',
                'secondary' => '#f59e0b',
                'accent' => '#fef3c7',
                'surface' => '#ecfeff',
                'ink' => '#102a43',
            ],
            'sunrise' => [
                'primary' => '#9a3412',
                'secondary' => '#f59e0b',
                'accent' => '#ffedd5',
                'surface' => '#fff7ed',
                'ink' => '#431407',
            ],
            'forest' => [
                'primary' => '#166534',
                'secondary' => '#0ea5e9',
                'accent' => '#dcfce7',
                'surface' => '#f0fdf4',
                'ink' => '#052e16',
            ],
            'royal' => [
                'primary' => '#1d4ed8',
                'secondary' => '#7c3aed',
                'accent' => '#dbeafe',
                'surface' => '#eff6ff',
                'ink' => '#172554',
            ],
            'rose' => [
                'primary' => '#be185d',
                'secondary' => '#fb7185',
                'accent' => '#fce7f3',
                'surface' => '#fff1f2',
                'ink' => '#500724',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function labels(): array
    {
        return [
            'ocean' => 'Ocean Teal',
            'sunrise' => 'Sunrise Amber',
            'forest' => 'Forest Green',
            'royal' => 'Royal Blue',
            'rose' => 'Rose Bloom',
        ];
    }

    /**
     * @return array<string, string>
     */
    public static function resolve(?string $key): array
    {
        $themes = static::all();

        return $themes[$key ?? ''] ?? $themes['ocean'];
    }
}
