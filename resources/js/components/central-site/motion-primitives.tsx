import * as React from 'react';
import { cn } from '@/lib/utils';

type TiltCardProps = React.HTMLAttributes<HTMLDivElement> & {
    maxTilt?: number;
    glareOpacity?: number;
    liftPx?: number;
};

export function TiltCard({
    children,
    className,
    maxTilt = 5,
    glareOpacity = 0.22,
    liftPx = -4,
    onMouseMove,
    onMouseLeave,
    ...rest
}: TiltCardProps) {
    const ref = React.useRef<HTMLDivElement | null>(null);
    const frameRef = React.useRef<number | null>(null);

    React.useEffect(() => {
        return () => {
            if (frameRef.current !== null) {
                window.cancelAnimationFrame(frameRef.current);
            }
        };
    }, []);

    const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
        onMouseMove?.(event);

        const node = ref.current;

        if (!node) {
            return;
        }

        if (
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            window.matchMedia('(pointer: coarse)').matches
        ) {
            return;
        }

        const rect = node.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * maxTilt * 2;
        const ry = (px - 0.5) * maxTilt * 2;

        if (frameRef.current !== null) {
            window.cancelAnimationFrame(frameRef.current);
        }

        frameRef.current = window.requestAnimationFrame(() => {
            node.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
            node.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
            node.style.setProperty('--ty', `${liftPx}px`);
            node.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
            node.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
            node.style.setProperty('--glare', String(glareOpacity));
        });
    };

    const handleLeave = (event: React.MouseEvent<HTMLDivElement>) => {
        onMouseLeave?.(event);

        const node = ref.current;

        if (!node) {
            return;
        }

        if (frameRef.current !== null) {
            window.cancelAnimationFrame(frameRef.current);
        }

        node.style.setProperty('--rx', '0deg');
        node.style.setProperty('--ry', '0deg');
        node.style.setProperty('--ty', '0px');
        node.style.setProperty('--glare', '0');
    };

    return (
        <div
            ref={ref}
            className={cn('pm-tilt-surface w-full min-w-0', className)}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
            {...rest}
        >
            {children}
        </div>
    );
}

type RevealProps = React.HTMLAttributes<HTMLDivElement> & {
    delayMs?: number;
};

export function Reveal({
    children,
    className,
    delayMs = 0,
    style,
    ...rest
}: RevealProps) {
    const ref = React.useRef<HTMLDivElement | null>(null);
    const [visible, setVisible] = React.useState(false);

    React.useEffect(() => {
        const node = ref.current;

        if (!node) {
            return;
        }

        if (
            typeof IntersectionObserver === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            setVisible(true);

            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setVisible(true);
                        observer.unobserve(entry.target);
                    }
                }
            },
            { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            className={cn(
                'pm-reveal w-full min-w-0',
                visible && 'is-visible',
                className,
            )}
            style={{
                transitionDelay: `${delayMs}ms`,
                ...style,
            }}
            {...rest}
        >
            {children}
        </div>
    );
}

type OptimizedPictureProps = {
    baseName: string;
    alt: string;
    width: number;
    height: number;
    className?: string;
    sizes?: string;
    priority?: boolean;
};

export function OptimizedPicture({
    baseName,
    alt,
    width,
    height,
    className,
    sizes = '(max-width: 768px) 100vw, 33vw',
    priority = false,
}: OptimizedPictureProps) {
    const folder = '/images/central-home';

    return (
        <picture className="block size-full">
            <source
                type="image/webp"
                srcSet={`${folder}/${baseName}-sm.webp 640w, ${folder}/${baseName}.webp ${width}w`}
                sizes={sizes}
            />
            <img
                src={`${folder}/${baseName}.jpg`}
                alt={alt}
                width={width}
                height={height}
                className={className}
                loading={priority ? 'eager' : 'lazy'}
                decoding={priority ? 'sync' : 'async'}
                fetchPriority={priority ? 'high' : 'auto'}
            />
        </picture>
    );
}
