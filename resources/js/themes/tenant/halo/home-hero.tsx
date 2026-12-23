import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';
import { useHaloColorMode } from './color-mode';

function HaloOrbCanvas({ isLight }: { isLight: boolean }) {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);
    const isLightRef = React.useRef(isLight);

    React.useEffect(() => {
        isLightRef.current = isLight;
    }, [isLight]);

    React.useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas) {
            return;
        }

        const ctx = canvas.getContext('2d');

        if (!ctx) {
            return;
        }

        const prefersReduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let width = 0;
        let height = 0;
        let pointerX = 0;
        let pointerY = 0;
        let targetPointerX = 0;
        let targetPointerY = 0;
        let angle = 0;
        let rafId = 0;

        const count = 2200;
        const particles = Array.from({ length: count }, (_, i) => {
            const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
            const theta = Math.PI * (1 + Math.sqrt(5)) * i;
            const jitter = 0.94 + ((i * 37) % 100) / 800;

            return {
                x: Math.cos(theta) * Math.sin(phi) * jitter,
                y: Math.sin(theta) * Math.sin(phi) * jitter,
                z: Math.cos(phi) * jitter,
                size: i % 5 === 0 ? 1.7 : 1.15,
                bucket: i % 7 === 0 ? 0 : i % 3 === 0 ? 1 : 2,
            };
        });

        const syncSize = () => {
            const rect = canvas.getBoundingClientRect();
            const w = Math.max(rect.width, 320);
            const h = Math.max(rect.height, 320);

            width = canvas.width = Math.round(w * dpr);
            height = canvas.height = Math.round(h * dpr);
        };

        const observer = new ResizeObserver(syncSize);

        observer.observe(canvas);
        syncSize();

        const onWindowMouseMove = (event: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();

            if (rect.width === 0 || rect.height === 0) {
                return;
            }

            targetPointerX =
                ((event.clientX - (rect.left + rect.width / 2)) /
                    window.innerWidth) *
                1.4;
            targetPointerY =
                ((event.clientY - (rect.top + rect.height / 2)) /
                    window.innerHeight) *
                1.1;
        };

        const render = () => {
            if (width === 0 || height === 0) {
                syncSize();
            }

            ctx.clearRect(0, 0, width, height);
            pointerX += (targetPointerX - pointerX) * 0.06;
            pointerY += (targetPointerY - pointerY) * 0.06;

            const cx = width / 2;
            const cy = height / 2;
            const radius = Math.min(width, height) * 0.42;

            const rotY = angle + pointerX;
            const rotX = pointerY * 0.7;
            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);
            const lightMode = isLightRef.current;

            for (const p of particles) {
                const x1 = p.x * cosY - p.z * sinY;
                const z1 = p.z * cosY + p.x * sinY;
                const y1 = p.y * cosX - z1 * sinX;
                const z2 = z1 * cosX + p.y * sinX;

                const perspective = 2.4 / (3.1 - z2);
                const px = cx + x1 * radius * perspective;
                const py = cy + y1 * radius * perspective;
                const alpha = Math.max(0.16, Math.min(0.95, (z2 + 1.15) / 2.1));

                ctx.fillStyle = lightMode
                    ? p.bucket === 0
                        ? '#466c00'
                        : p.bucket === 1
                          ? '#6b7a52'
                          : '#8c9678'
                    : p.bucket === 0
                      ? '#f7fee7'
                      : p.bucket === 1
                        ? '#d9ff66'
                        : '#beff1a';
                ctx.globalAlpha = alpha;
                ctx.fillRect(
                    px,
                    py,
                    p.size * perspective * dpr * 0.85,
                    p.size * perspective * dpr * 0.85,
                );
            }

            ctx.globalAlpha = 1;

            if (!prefersReduced) {
                angle += 0.0038;
                rafId = window.requestAnimationFrame(render);
            }
        };

        window.addEventListener('mousemove', onWindowMouseMove, {
            passive: true,
        });
        render();

        return () => {
            observer.disconnect();
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('mousemove', onWindowMouseMove);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="block h-[360px] w-full sm:h-[440px] lg:h-[500px]"
            aria-label="Interactive 3D particle sphere"
        />
    );
}

export default function HaloThemeHomeHero({
    slides,
    primaryFallbackHref,
    secondaryFallbackHref,
    schoolName,
    schoolBoard,
    schoolHeroTitle,
    schoolHeroDescription,
    stats = [],
}: TenantThemeHomeHeroProps) {
    const { language } = useWebsiteLanguage();
    const { mode: colorMode } = useHaloColorMode();
    const visibleSlides = slides.filter((slide) => slide.is_active);
    const activeSlide = visibleSlides[0] ?? null;

    const slideBadge = pickLocalizedValue(
        language,
        activeSlide?.badge_en,
        activeSlide?.badge_hi,
    );
    const slideTitle = pickLocalizedValue(
        language,
        activeSlide?.title_en,
        activeSlide?.title_hi,
    );
    const slideDescription = pickLocalizedValue(
        language,
        activeSlide?.description_en,
        activeSlide?.description_hi,
    );

    const headline =
        slideTitle ||
        schoolHeroTitle ||
        translateWebsiteText(
            language,
            'We shape minds that move',
            'हम गढ़ते हैं भविष्य जो आगे बढ़े',
        );
    const words = headline.trim().split(' ');
    const accentWord = words.length > 1 ? words.pop() : '';
    const leadingText = words.join(' ');

    const displayStats =
        stats.length > 0
            ? stats.slice(0, 4)
            : [
                  {
                      value: '99.4%',
                      label_en: 'Board Success',
                      label_hi: 'बोर्ड सफलता',
                  },
                  {
                      value: '3D Labs',
                      label_en: 'Interactive STEM',
                      label_hi: 'इंटरैक्टिव STEM',
                  },
                  {
                      value: '50+',
                      label_en: 'Mentor Faculty',
                      label_hi: 'मार्गदर्शक शिक्षक',
                  },
                  {
                      value: '24/7',
                      label_en: 'Parent Portal',
                      label_hi: 'अभिभावक पोर्टल',
                  },
              ];

    return (
        <section className="relative overflow-hidden border-b border-[var(--halo-border)] bg-[var(--halo-bg)]">
            <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-10 pb-14 sm:px-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:py-16">
                <div className="space-y-6">
                    <div className="flex items-center gap-3 text-[11px] font-bold tracking-[0.18em] text-[var(--halo-lime-text)] uppercase">
                        <span className="h-px w-5 bg-[var(--halo-lime-text)]" />
                        <span>
                            {slideBadge ||
                                schoolBoard ||
                                translateWebsiteText(
                                    language,
                                    `DIGITAL CAMPUS / ${schoolName.toUpperCase()}`,
                                    'डिजिटल कैंपस / आधुनिक शिक्षा',
                                )}
                        </span>
                    </div>

                    <h1 className="halo-display text-4xl font-bold text-[var(--halo-ink)] sm:text-6xl lg:text-[4.5rem]">
                        {leadingText}{' '}
                        {accentWord ? (
                            <span className="text-[var(--halo-lime-text)]">
                                {accentWord}
                            </span>
                        ) : null}
                    </h1>

                    <p className="max-w-lg text-base leading-relaxed text-[var(--halo-muted)] sm:text-lg">
                        {slideDescription ||
                            schoolHeroDescription ||
                            translateWebsiteText(
                                language,
                                `${schoolName} is a modern learning campus for academics, STEM labs, and student growth. We help ambitious learners think sharper and achieve more.`,
                                `${schoolName} शैक्षणिक उत्कृष्टता, विज्ञान प्रयोगशालाओं और विद्यार्थियों के सर्वांगीण विकास का आधुनिक केंद्र है।`,
                            )}
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center gap-2 rounded-full bg-[var(--halo-btn-bg)] px-7 py-3.5 text-sm font-semibold text-[var(--halo-btn-text)] transition hover:bg-[var(--halo-btn-hover)]"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Start Admission',
                                    'प्रवेश प्रारंभ करें',
                                )}
                            </span>
                            <ArrowRight className="size-4" />
                        </Link>
                        <Link
                            href={
                                activeSlide?.secondary_href ||
                                secondaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center gap-2 rounded-full border border-[var(--halo-border)] bg-[var(--halo-surface)] px-7 py-3.5 text-sm font-semibold text-[var(--halo-ink)] transition hover:border-[#c8ff29]"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'See our campus',
                                    'परिसर देखें',
                                )}
                            </span>
                        </Link>
                    </div>
                </div>

                {/* Borderless Floating Dense 3D Particle Sphere */}
                <div data-halo-cursor="view" className="relative w-full">
                    <HaloOrbCanvas isLight={colorMode === 'light'} />
                </div>
            </div>

            {/* Glass Stats Strip */}
            <div className="border-t border-[var(--halo-border)] bg-[var(--halo-surface)]/45">
                <div className="mx-auto grid max-w-7xl divide-y divide-[var(--halo-border)] px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4">
                    {displayStats.map((item) => (
                        <div key={item.label_en} className="px-4 py-7 sm:px-6">
                            <div className="halo-display text-3xl font-bold text-[var(--halo-lime-text)]">
                                {item.value}
                            </div>
                            <div className="mt-1.5 text-sm text-[var(--halo-muted)]">
                                {pickLocalizedValue(
                                    language,
                                    item.label_en,
                                    item.label_hi,
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
