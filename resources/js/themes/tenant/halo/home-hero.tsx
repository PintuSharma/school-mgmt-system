import { Link } from '@inertiajs/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import * as React from 'react';
import { translateWebsiteText } from '@/components/school/tenant-website-copy';
import {
    pickLocalizedValue,
    useWebsiteLanguage,
} from '@/components/school/website-language';
import type { TenantThemeHomeHeroProps } from '../types';

function HaloOrbCanvas() {
    const canvasRef = React.useRef<HTMLCanvasElement>(null);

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

        let width = (canvas.width =
            canvas.offsetWidth * window.devicePixelRatio);
        let height = (canvas.height =
            canvas.offsetHeight * window.devicePixelRatio);
        let pointerX = 0;
        let pointerY = 0;
        let angle = 0;
        let rafId = 0;

        const particles = Array.from({ length: 140 }, (_, i) => {
            const phi = Math.acos(1 - (2 * (i + 0.5)) / 140);
            const theta = Math.PI * (1 + Math.sqrt(5)) * i;

            return {
                x: Math.cos(theta) * Math.sin(phi),
                y: Math.sin(theta) * Math.sin(phi),
                z: Math.cos(phi),
                size: (i % 3) + 1.4,
                hue: i % 2 === 0 ? '#22d3ee' : '#818cf8',
            };
        });

        const onResize = () => {
            if (!canvas) {
                return;
            }

            width = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
            height = canvas.height =
                canvas.offsetHeight * window.devicePixelRatio;
        };

        const onMouseMove = (event: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();

            pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 0.8;
            pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 0.8;
        };

        const render = () => {
            ctx.clearRect(0, 0, width, height);
            const cx = width / 2;
            const cy = height / 2;
            const radius = Math.min(width, height) * 0.34;

            // Ambient orb glow
            const glow = ctx.createRadialGradient(
                cx,
                cy,
                radius * 0.1,
                cx,
                cy,
                radius * 1.4,
            );

            glow.addColorStop(0, 'rgba(99, 102, 241, 0.32)');
            glow.addColorStop(0.55, 'rgba(34, 211, 238, 0.14)');
            glow.addColorStop(1, 'rgba(11, 13, 20, 0)');
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, width, height);

            const rotY = angle + pointerX;
            const rotX = pointerY * 0.6;
            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);

            for (const p of particles) {
                const x1 = p.x * cosY - p.z * sinY;
                const z1 = p.z * cosY + p.x * sinY;
                const y1 = p.y * cosX - z1 * sinX;
                const z2 = z1 * cosX + p.y * sinX;
                const scale = 2.2 / (2.8 - z2);
                const px = cx + x1 * radius * scale;
                const py = cy + y1 * radius * scale;

                ctx.beginPath();
                ctx.arc(
                    px,
                    py,
                    p.size * scale * window.devicePixelRatio * 0.55,
                    0,
                    Math.PI * 2,
                );
                ctx.fillStyle = p.hue;
                ctx.globalAlpha = Math.max(0.2, Math.min(0.95, (z2 + 1.2) / 2));
                ctx.fill();
            }

            ctx.globalAlpha = 1;

            if (!prefersReduced) {
                angle += 0.0055;
                rafId = window.requestAnimationFrame(render);
            }
        };

        window.addEventListener('resize', onResize);
        canvas.addEventListener('mousemove', onMouseMove);
        render();

        return () => {
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('resize', onResize);
            canvas.removeEventListener('mousemove', onMouseMove);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            className="h-full w-full"
            aria-label="Interactive 3D particle orb"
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
        <section className="relative overflow-hidden border-b border-white/10 bg-[#0b0d14]">
            <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:py-20">
                <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] text-cyan-300 uppercase">
                        <Sparkles className="size-3.5" />
                        <span>
                            {slideBadge ||
                                schoolBoard ||
                                translateWebsiteText(
                                    language,
                                    '3D INTERACTIVE CAMPUS',
                                    'इंटरैक्टिव डिजिटल परिसर',
                                )}
                        </span>
                    </div>

                    <h1 className="halo-display text-4xl font-bold text-white sm:text-5xl lg:text-[4.1rem]">
                        {slideTitle ||
                            schoolHeroTitle ||
                            translateWebsiteText(
                                language,
                                `Future-ready learning at ${schoolName}`,
                                `${schoolName} में भविष्य-उन्मुख शिक्षा`,
                            )}
                    </h1>

                    <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                        {slideDescription ||
                            schoolHeroDescription ||
                            translateWebsiteText(
                                language,
                                'Interactive STEM classrooms, creative studios, and real-time parent connectivity built for tomorrow.',
                                'कल के लिए निर्मित इंटरैक्टिव कक्षाएं, रचनात्मक स्टूडियो और रीयल-टाइम अभिभावक संवाद।',
                            )}
                    </p>

                    <div className="flex flex-wrap items-center gap-3.5 pt-2">
                        <Link
                            href={
                                activeSlide?.primary_href || primaryFallbackHref
                            }
                            data-halo-magnetic=""
                            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 px-7 py-3.5 text-sm font-bold text-slate-950 shadow-[0_14px_36px_-10px_rgba(34,211,238,0.6)]"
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
                            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white hover:border-cyan-400/60"
                        >
                            <span>
                                {translateWebsiteText(
                                    language,
                                    'Explore Campus',
                                    'परिसर देखें',
                                )}
                            </span>
                        </Link>
                    </div>
                </div>

                {/* Interactive 3D Particle Orb Stage */}
                <div
                    data-halo-cursor="view"
                    className="halo-glass-card relative aspect-square max-h-[430px] w-full overflow-hidden rounded-[32px]"
                >
                    <HaloOrbCanvas />
                    <div className="pointer-events-none absolute inset-x-6 bottom-5 flex items-center justify-between rounded-2xl border border-white/10 bg-[#0b0d14]/70 px-4 py-2.5 text-xs text-slate-300 backdrop-blur-md">
                        <span className="font-semibold text-white">
                            {schoolName}
                        </span>
                        <span className="text-cyan-300">
                            {translateWebsiteText(
                                language,
                                'Move cursor to orbit 3D',
                                '3D घुमाने के लिए कर्सर घुमाएं',
                            )}
                        </span>
                    </div>
                </div>
            </div>

            {/* Glass Stats Strip */}
            <div className="border-t border-white/10 bg-white/[0.02]">
                <div className="mx-auto grid max-w-7xl divide-y divide-white/10 px-4 sm:grid-cols-2 sm:divide-x sm:divide-y-0 sm:px-6 lg:grid-cols-4">
                    {displayStats.map((item) => (
                        <div key={item.label_en} className="px-4 py-7 sm:px-6">
                            <div className="halo-display text-3xl font-bold text-cyan-300">
                                {item.value}
                            </div>
                            <div className="mt-1.5 text-sm text-slate-400">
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
