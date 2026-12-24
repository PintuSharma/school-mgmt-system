@php
    if (! function_exists('mw_rounded_image_uri')) {
        function mw_rounded_image_uri(?string $path, int $w, int $h, int $radius, ?string $borderHex = null, bool $innerWhiteRing = false): ?string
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
            $whiteColor = imagecolorallocatealpha($out, 255, 255, 255, 0);

            $borderThickness = $borderColor !== null ? 4 : 0;
            $whiteRingThickness = ($borderColor !== null && $innerWhiteRing) ? 5 : 0;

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

                    $totalRing = $borderThickness + $whiteRingThickness;
                    $isWhiteRing = ! $isBorder && $whiteRingThickness > 0 && (
                        ($dist > 0 && $dist >= $r - $totalRing)
                        || $x < $totalRing
                        || $x >= $w - $totalRing
                        || $y < $totalRing
                        || $y >= $h - $totalRing
                    );

                    if ($isBorder && $borderColor !== null) {
                        imagesetpixel($out, $x, $y, $borderColor);
                    } elseif ($isWhiteRing) {
                        imagesetpixel($out, $x, $y, $whiteColor);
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

    if (! function_exists('mw_left_arch_image_uri')) {
        function mw_left_arch_image_uri(?string $path, int $w, int $h): ?string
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
            $scale = max($w / $srcW, $h / $srcH);
            $cropW = (int) round($w / $scale);
            $cropH = (int) round($h / $scale);
            $cropX = (int) max(0, floor(($srcW - $cropW) / 2));
            $cropY = (int) max(0, floor(($srcH - $cropH) / 2));

            $resized = imagecreatetruecolor($w, $h);
            imagecopyresampled($resized, $src, 0, 0, $cropX, $cropY, $w, $h, $cropW, $cropH);
            imagedestroy($src);

            $out = imagecreatetruecolor($w, $h);
            imagealphablending($out, false);
            imagesavealpha($out, true);
            $trans = imagecolorallocatealpha($out, 0, 0, 0, 127);
            imagefill($out, 0, 0, $trans);
            $white = imagecolorallocatealpha($out, 255, 255, 255, 0);

            $r = (int) floor($h / 2);
            $border = 4;

            for ($y = 0; $y < $h; $y++) {
                for ($x = 0; $x < $w; $x++) {
                    if ($x < $r) {
                        $dx = $r - $x - 0.5;
                        $dy = $r - $y - 0.5;
                        $dist = sqrt($dx * $dx + $dy * $dy);
                        if ($dist > $r) {
                            continue;
                        }
                        if ($dist >= $r - $border) {
                            imagesetpixel($out, $x, $y, $white);
                            continue;
                        }
                    }

                    if ($y < $border || $y >= $h - $border) {
                        imagesetpixel($out, $x, $y, $white);
                    } else {
                        imagesetpixel($out, $x, $y, imagecolorat($resized, $x, $y));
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
