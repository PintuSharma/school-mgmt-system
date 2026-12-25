<?php

declare(strict_types=1);

namespace App\Support;

use Normalizer;

class KrutiDevConverter
{
    /**
     * @var array<string, string>
     */
    protected const CONJUNCT_MAP = [
        'क्ष्' => '{',
        'क्ष' => '{k',
        'ज्ञ' => 'K',
        'श्र' => 'J',
        'त्र्' => '«',
        'त्र' => '=',
        'त्त्' => 'Ù',
        'त्त' => 'Ùk',
        'क्त' => 'ä',
        'क्र' => 'Ø',
        'प्र' => 'ç',
        'ग्र' => 'xz',
        'ब्र' => 'cz',
        'भ्र' => 'Hkz',
        'म्र' => 'ez',
        'स्र' => 'lz',
        'व्र' => 'oz',
        'फ्र' => 'Qz',
        'ट्र' => 'Vª',
        'ड्र' => 'Mª',
        'ढ्र' => '<ª',
        'द्र' => 'æ',
        'द्व' => 'n~o',
        'द्य' => '|',
        'द्द' => 'í',
        'द्ध' => '}',
        'ट्ट' => 'ê',
        'ट्ठ' => 'ë',
        'ड्ड' => 'ì',
        'ड्ढ' => 'ï',
        'हृ' => 'â',
        'ह्म' => 'ã',
        'ह्य' => 'á',
        'रु' => '#',
        'रू' => ':',
    ];

    /**
     * @var array<string, string>
     */
    protected const HALF_CONSONANT_MAP = [
        'क्' => 'D',
        'ख्' => '[',
        'ग्' => 'X',
        'घ्' => '?',
        'च्' => 'P',
        'ज्' => 'T',
        'ण्' => '.',
        'त्' => 'R',
        'थ्' => 'F',
        'ध्' => '/',
        'न्' => 'U',
        'प्' => 'I',
        'फ्' => '¶',
        'ब्' => 'C',
        'भ्' => 'H',
        'म्' => 'E',
        'य्' => '¸',
        'ल्' => 'Y',
        'व्' => 'O',
        'श्' => '\'',
        'ष्' => '"',
        'स्' => 'L',
    ];

    /**
     * @var array<string, string>
     */
    protected const CHAR_MAP = [
        'अ' => 'v',
        'आ' => 'vk',
        'इ' => 'b',
        'ई' => 'bZ',
        'उ' => 'm',
        'ऊ' => 'Å',
        'ए' => ',',
        'ऐ' => ',s',
        'ओ' => 'vks',
        'औ' => 'vkS',
        'ऋ' => '_',
        'क' => 'd',
        'ख' => '[k',
        'ग' => 'x',
        'घ' => '?k',
        'ङ' => '³',
        'च' => 'p',
        'छ' => 'N',
        'ज' => 't',
        'झ' => '>',
        'ञ' => '¥',
        'ट' => 'V',
        'ठ' => 'B',
        'ड' => 'M',
        'ढ' => '<',
        'ण' => '.k',
        'त' => 'r',
        'थ' => 'Fk',
        'द' => 'n',
        'ध' => '/k',
        'न' => 'u',
        'प' => 'i',
        'फ' => 'Q',
        'ब' => 'c',
        'भ' => 'Hk',
        'म' => 'e',
        'य' => ';',
        'र' => 'j',
        'ल' => 'y',
        'व' => 'o',
        'श' => '\'k',
        'ष' => '"k',
        'स' => 'l',
        'ह' => 'g',
        'ळ' => 'G',
        'क़' => 'd+',
        'ख़' => '[+k',
        'ग़' => 'x+',
        'ज़' => 't+',
        'ड़' => 'M+',
        'ढ़' => '<+',
        'फ़' => 'Q+',
        'य़' => ';+',
        'ा' => 'k',
        'ि' => "\u{E001}",
        'ी' => 'h',
        'ु' => 'q',
        'ू' => 'w',
        'ृ' => '`',
        'े' => 's',
        'ै' => 'S',
        'ो' => 'ks',
        'ौ' => 'kS',
        'ं' => 'a',
        'ः' => '%',
        'ँ' => '¡',
        'ॅ' => 'W',
        '्' => '~',
        '़' => '+',
        '।' => 'A',
        '॥' => 'AA',
        ',' => ']',
        '.' => '-',
        '-' => '&',
        '/' => '@',
        '(' => '¼',
        ')' => '½',
        '०' => '0',
        '१' => '1',
        '२' => '2',
        '३' => '3',
        '४' => '4',
        '५' => '5',
        '६' => '6',
        '७' => '7',
        '८' => '8',
        '९' => '9',
    ];

    public static function toKrutiDev(?string $html): string
    {
        if ($html === null || $html === '') {
            return '';
        }

        $segments = preg_split('/(<[^>]+>|&[a-zA-Z0-9#]+;)/u', $html, -1, PREG_SPLIT_DELIM_CAPTURE);

        if ($segments === false) {
            return $html;
        }

        $result = '';

        foreach ($segments as $segment) {
            if ($segment === '') {
                continue;
            }

            if (str_starts_with($segment, '<') || str_starts_with($segment, '&')) {
                $result .= $segment;
            } else {
                $result .= self::convertPlainText($segment);
            }
        }

        return $result;
    }

    public static function containsUnicodeDevanagari(?string $value): bool
    {
        if ($value === null || $value === '') {
            return false;
        }

        return (bool) preg_match('/[\x{0900}-\x{097F}]/u', $value);
    }

    protected static function convertPlainText(string $text): string
    {
        $output = class_exists(Normalizer::class)
            ? (Normalizer::normalize($text, Normalizer::FORM_C) ?: $text)
            : $text;

        // 1. Protect email addresses so they stay in readable sans-serif
        $emailPlaceholders = [];
        $output = preg_replace_callback(
            '/[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/u',
            static function (array $m) use (&$emailPlaceholders): string {
                $token = "\u{E010}" . count($emailPlaceholders) . "\u{E011}";
                $emailPlaceholders[$token] = '<span class="unicode" style="font-family: DejaVu Sans, sans-serif;">' . $m[0] . '</span>';

                return $token;
            },
            $output,
        ) ?? $output;

        // 2. Convert ASCII punctuation first before Kruti mapping introduces '.', '-', '/', etc.
        $output = preg_replace_callback(
            '/[,\-.\/()]/u',
            static fn (array $m): string => self::CHAR_MAP[$m[0]] ?? $m[0],
            $output,
        ) ?? $output;

        // 3. Move reph (र्) to the end of the following syllable cluster
        $output = preg_replace(
            '/र्((?:[क-हक़-य़][़]?(?:्[क-हक़-य़][़]?)*)[ािीुूृेैोौंःँॅ]*)/u',
            "$1\u{E002}",
            $output,
        ) ?? $output;

        // 4. Move short-i matra (ि) before its Unicode consonant cluster
        $output = preg_replace(
            '/((?:[क-हक़-य़][़]?्)*[क-हक़-य़][़]?)ि/u',
            "\u{E001}$1",
            $output,
        ) ?? $output;

        // 5. Replace multi-character conjuncts
        $output = strtr($output, self::CONJUNCT_MAP);

        // 6. Replace half-consonants preceding another consonant
        $halfKeys = implode('|', array_map(static fn (string $k): string => preg_quote($k, '/'), array_keys(self::HALF_CONSONANT_MAP)));
        $output = preg_replace_callback(
            "/({$halfKeys})(?=[क-ह\x{0958}-\x{095F}])/u",
            static fn (array $m): string => self::HALF_CONSONANT_MAP[$m[1]] ?? $m[1],
            $output,
        ) ?? $output;

        // 7. Replace remaining Devanagari characters and Hindi danda
        $output = preg_replace_callback(
            '/[\x{0900}-\x{097F}।॥]/u',
            static fn (array $m): string => self::CHAR_MAP[$m[0]] ?? $m[0],
            $output,
        ) ?? $output;

        // 8. Wrap colons so they render as ':' instead of Kruti 'रू'
        $output = str_replace(':', '<span class="unicode" style="font-family: DejaVu Sans, sans-serif;">:</span>', $output);

        // 9. Replace temporary markers with Kruti 'f' and 'Z'
        $output = str_replace(["\u{E001}", "\u{E002}"], ['f', 'Z'], $output);

        // 10. Restore protected email addresses
        if ($emailPlaceholders !== []) {
            $output = strtr($output, $emailPlaceholders);
        }

        return $output;
    }
}
