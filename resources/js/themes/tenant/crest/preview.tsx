import { CheckCircle2, GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TenantThemePreviewProps } from '../types';

export default function CrestThemePreview({
    manifest,
    active,
    onSelect,
}: TenantThemePreviewProps) {
    const { palette } = manifest;

    return (
        <button
            type="button"
            onClick={onSelect}
            className={cn(
                'group flex w-full flex-col overflow-hidden rounded-2xl border bg-white text-left transition',
                active
                    ? 'border-red-700 ring-2 ring-red-700/20 shadow-lg'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-md',
            )}
        >
            <div
                className="relative h-32 w-full overflow-hidden p-4"
                style={{ backgroundColor: palette.surface }}
            >
                <div className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 shadow-xs">
                    <div className="flex items-center gap-1.5">
                        <span
                            className="inline-flex size-5 items-center justify-center rounded-md text-white"
                            style={{ backgroundColor: palette.primary }}
                        >
                            <GraduationCap className="size-3" />
                        </span>
                        <span className="text-[10px] font-bold text-slate-900">
                            {manifest.name}
                        </span>
                    </div>
                    <span
                        className="rounded-full px-2 py-0.5 text-[9px] font-bold text-white"
                        style={{ backgroundColor: palette.primary }}
                    >
                        Enrol
                    </span>
                </div>

                <div className="mt-3 grid grid-cols-[1.2fr_0.8fr] gap-2">
                    <div className="space-y-1.5">
                        <div
                            className="h-2.5 w-20 rounded-full"
                            style={{ backgroundColor: palette.ink }}
                        />
                        <div className="h-2 w-28 rounded-full bg-slate-300" />
                        <div
                            className="mt-2 h-4 w-14 rounded-full"
                            style={{ backgroundColor: palette.secondary }}
                        />
                    </div>
                    <div
                        className="h-14 rounded-xl border border-white/80 shadow-xs"
                        style={{
                            background: `linear-gradient(135deg, ${palette.primary}, ${palette.ink})`,
                        }}
                    />
                </div>
            </div>

            <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                    <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-slate-950">
                            {manifest.name}
                        </h3>
                        {active && (
                            <CheckCircle2
                                className="size-4 shrink-0"
                                style={{ color: palette.primary }}
                            />
                        )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                        {manifest.description}
                    </p>
                </div>

                <div className="mt-3 flex items-center gap-1.5">
                    {Object.values(palette).map((color) => (
                        <span
                            key={color}
                            className="size-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: color }}
                        />
                    ))}
                </div>
            </div>
        </button>
    );
}
