import * as React from 'react';

export default function HaloCustomCursor() {
    const dotRef = React.useRef<HTMLDivElement>(null);
    const ringRef = React.useRef<HTMLDivElement>(null);
    const [enabled, setEnabled] = React.useState(false);

    React.useEffect(() => {
        const isFinePointer = window.matchMedia('(pointer: fine)').matches;
        const prefersReduced = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        if (!isFinePointer || prefersReduced) {
            return;
        }

        setEnabled(true);

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;
        let hasMoved = false;
        let rafId = 0;
        let activeMagneticEl: HTMLElement | null = null;

        const updateState = (target: EventTarget | null) => {
            if (!ringRef.current || !(target instanceof Element)) {
                return;
            }

            const viewTarget = target.closest('[data-halo-cursor="view"]');

            if (viewTarget) {
                ringRef.current.dataset.state = 'view';

                return;
            }

            const pointerTarget = target.closest(
                'a, button, [role="button"], input, select, textarea, [data-halo-cursor="pointer"]',
            );

            ringRef.current.dataset.state = pointerTarget ? 'pointer' : 'idle';
        };

        const onMouseMove = (event: MouseEvent) => {
            mouseX = event.clientX;
            mouseY = event.clientY;

            if (!hasMoved) {
                hasMoved = true;
                ringX = mouseX;
                ringY = mouseY;
                document.body.classList.add('halo-cursor-active');
            }

            if (dotRef.current) {
                dotRef.current.style.opacity = '1';
                dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
            }

            if (ringRef.current) {
                ringRef.current.style.opacity = '1';
            }

            updateState(event.target);

            if (event.target instanceof Element) {
                const magnetic = event.target.closest<HTMLElement>(
                    '[data-halo-magnetic]',
                );

                if (activeMagneticEl && activeMagneticEl !== magnetic) {
                    activeMagneticEl.style.transform = '';
                }

                if (magnetic) {
                    const rect = magnetic.getBoundingClientRect();
                    const offsetX =
                        (event.clientX - (rect.left + rect.width / 2)) * 0.2;
                    const offsetY =
                        (event.clientY - (rect.top + rect.height / 2)) * 0.2;

                    magnetic.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
                    activeMagneticEl = magnetic;
                } else {
                    activeMagneticEl = null;
                }
            }
        };

        const onMouseDown = () => {
            if (ringRef.current) {
                ringRef.current.dataset.pressed = 'true';
            }
        };

        const onMouseUp = () => {
            if (ringRef.current) {
                ringRef.current.dataset.pressed = 'false';
            }
        };

        const onMouseLeave = () => {
            document.body.classList.remove('halo-cursor-active');
            hasMoved = false;

            if (dotRef.current) {
                dotRef.current.style.opacity = '0';
            }

            if (ringRef.current) {
                ringRef.current.style.opacity = '0';
            }

            if (activeMagneticEl) {
                activeMagneticEl.style.transform = '';
                activeMagneticEl = null;
            }
        };

        const tick = () => {
            if (hasMoved && ringRef.current) {
                ringX += (mouseX - ringX) * 0.18;
                ringY += (mouseY - ringY) * 0.18;
                ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
            }

            rafId = window.requestAnimationFrame(tick);
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        window.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mouseup', onMouseUp);
        document.addEventListener('mouseleave', onMouseLeave);
        rafId = window.requestAnimationFrame(tick);

        return () => {
            document.body.classList.remove('halo-cursor-active');
            window.cancelAnimationFrame(rafId);
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mousedown', onMouseDown);
            window.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('mouseleave', onMouseLeave);

            if (activeMagneticEl) {
                activeMagneticEl.style.transform = '';
            }
        };
    }, []);

    if (!enabled) {
        return null;
    }

    return (
        <>
            <div
                ref={dotRef}
                aria-hidden="true"
                className="halo-cursor-dot"
                style={{ opacity: 0 }}
            />
            <div
                ref={ringRef}
                aria-hidden="true"
                data-state="idle"
                data-pressed="false"
                className="halo-cursor-ring"
                style={{ opacity: 0 }}
            >
                <span className="halo-cursor-label">View</span>
            </div>
        </>
    );
}
