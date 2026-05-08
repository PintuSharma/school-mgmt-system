import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

export default function CentralCard({
    className,
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('flex flex-col', className)} {...props} />;
}
