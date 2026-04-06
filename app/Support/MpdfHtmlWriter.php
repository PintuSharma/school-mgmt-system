<?php

namespace App\Support;

use Mpdf\Mpdf;

class MpdfHtmlWriter
{
    protected const DEFAULT_CHUNK_SIZE = 400000;

    protected const MIN_BACKTRACK_LIMIT = 5000000;

    /**
     * Feed large HTML documents to mPDF in smaller chunks to avoid PCRE backtrack limit failures.
     */
    public static function writeInChunks(Mpdf $mpdf, string $html, int $chunkSize = self::DEFAULT_CHUNK_SIZE): void
    {
        self::raiseBacktrackLimit();

        foreach (self::splitHtml($html, $chunkSize) as $chunk) {
            if ($chunk === '') {
                continue;
            }

            $mpdf->WriteHTML($chunk);
        }
    }

    protected static function raiseBacktrackLimit(): void
    {
        $currentLimit = (int) ini_get('pcre.backtrack_limit');

        if ($currentLimit < self::MIN_BACKTRACK_LIMIT) {
            ini_set('pcre.backtrack_limit', (string) self::MIN_BACKTRACK_LIMIT);
        }
    }

    /**
     * @return array<int, string>
     */
    protected static function splitHtml(string $html, int $chunkSize): array
    {
        if ($html === '' || strlen($html) <= $chunkSize) {
            return [$html];
        }

        $chunks = [];
        $remaining = $html;
        $separators = ['</table>', '</tbody>', '</tr>', '</div>', '</section>', '<pagebreak', "\n"];

        while (strlen($remaining) > $chunkSize) {
            $slice = substr($remaining, 0, $chunkSize);
            $splitAt = 0;

            foreach ($separators as $separator) {
                $position = strrpos($slice, $separator);

                if ($position === false) {
                    continue;
                }

                $candidate = $position + strlen($separator);

                if ($candidate > $splitAt) {
                    $splitAt = $candidate;
                }
            }

            if ($splitAt < (int) ($chunkSize * 0.6)) {
                $splitAt = $chunkSize;
            }

            $chunks[] = substr($remaining, 0, $splitAt);
            $remaining = substr($remaining, $splitAt);
        }

        if ($remaining !== '') {
            $chunks[] = $remaining;
        }

        return $chunks;
    }
}
