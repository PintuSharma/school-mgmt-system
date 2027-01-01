import { cn } from '@/lib/utils';

type VidhyaleLogoMarkProps = {
    className?: string;
};

export default function VidhyaleLogoMark({
    className,
}: VidhyaleLogoMarkProps) {
    return (
        <svg
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className={cn('size-5', className)}
        >
            <path
                d="M14 16L27.5 48H36.5L50 16H41.2L32 38.6L22.8 16H14Z"
                fill="currentColor"
            />
            <circle cx="32" cy="12" r="3.5" fill="#A855F7" />
        </svg>
    );
}
