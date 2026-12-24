@php
    if (! function_exists('mw_rounded_image_uri')) {
        function mw_rounded_image_uri(?string $path, int $w, int $h, int $radius, ?string $borderHex = null): ?string
        {
            if (! $path || ! is_file($path) || ! function_exists('imagecreatetruecolor') || ! function_exists('imagecreatefromstring')) {
                return null;
            }

            $raw = @file_get_contents($path);
            if ($raw === false) {
                return null;
            }

            $src = @imagecreatefromstring($raw);
            if (! $src) {
                return null;
            }

            $srcW = imagesx($src);
            $srcH = imagesy($src);
            if ($srcW <= 0 || $srcH <= 0) {
                imagedestroy($src);
                return null;
            }

            // Center-crop ("cover") into target dimensions
            $scale = max($w / $srcW, $h / $srcH);
            $cropW = (int) round($w / $scale);
            $cropH = (int) round($h / $scale);
            $cropX = (int) max(0, floor(($srcW - $cropW) / 2));
            $cropY = (int) max(0, floor(($srcH - $cropH) / 2));

            $resized = imagecreatetruecolor($w, $h);
            imagealphablending($resized, false);
            imagesavealpha($resized, true);
            $transparent = imagecolorallocatealpha($resized, 0, 0, 0, 127);
            imagefill($resized, 0, 0, $transparent);
            imagecopyresampled($resized, $src, 0, 0, $cropX, $cropY, $w, $h, $cropW, $cropH);
            imagedestroy($src);

            // Create rounded-rectangle alpha mask
            $out = imagecreatetruecolor($w, $h);
            imagealphablending($out, false);
            imagesavealpha($out, true);
            $outTrans = imagecolorallocatealpha($out, 0, 0, 0, 127);
            imagefill($out, 0, 0, $outTrans);

            $r = min($radius, (int) floor(min($w, $h) / 2));
            $borderColor = null;
            if ($borderHex && preg_match('/^#?([0-9a-fA-F]{6})$/', $borderHex, $m)) {
                $rgb = sscanf($m[1], '%02x%02x%02x');
                $borderColor = imagecolorallocatealpha($out, $rgb[0], $rgb[1], $rgb[2], 0);
            }

            $borderThickness = $borderColor !== null ? 3 : 0;

            for ($y = 0; $y < $h; $y++) {
                for ($x = 0; $x < $w; $x++) {
                    $dx = 0;
                    $dy = 0;
                    if ($x < $r && $y < $r) {
                        $dx = $r - $x - 0.5;
                        $dy = $r - $y - 0.5;
                    } elseif ($x >= $w - $r && $y < $r) {
                        $dx = $x - ($w - $r) + 0.5;
                        $dy = $r - $y - 0.5;
                    } elseif ($x < $r && $y >= $h - $r) {
                        $dx = $r - $x - 0.5;
                        $dy = $y - ($h - $r) + 0.5;
                    } elseif ($x >= $w - $r && $y >= $h - $r) {
                        $dx = $x - ($w - $r) + 0.5;
                        $dy = $y - ($h - $r) + 0.5;
                    }

                    $dist = ($dx > 0 || $dy > 0) ? sqrt($dx * $dx + $dy * $dy) : 0;
                    if ($dist > $r) {
                        continue;
                    }

                    $isBorder = $borderThickness > 0 && (
                        ($dist > 0 && $dist >= $r - $borderThickness)
                        || $x < $borderThickness
                        || $x >= $w - $borderThickness
                        || $y < $borderThickness
                        || $y >= $h - $borderThickness
                    );

                    if ($isBorder && $borderColor !== null) {
                        imagesetpixel($out, $x, $y, $borderColor);
                    } else {
                        $c = imagecolorat($resized, $x, $y);
                        imagesetpixel($out, $x, $y, $c);
                    }
                }
            }

            imagedestroy($resized);

            ob_start();
            imagepng($out);
            $png = ob_get_clean();
            imagedestroy($out);

            return $png ? 'data:image/png;base64,'.base64_encode($png) : null;
        }
    }
@endphp
