import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function InputError({
    message,
    as = 'p',
    className = '',
    ...props
}: HTMLAttributes<HTMLElement> & { message?: string; as?: 'p' | 'span' }) {
    if (!message) {
        return null;
    }

    const Component = as;

    return (
        <Component
            {...props}
            className={cn('text-sm text-red-600 dark:text-red-400', className)}
        >
            {message}
        </Component>
    );
}
