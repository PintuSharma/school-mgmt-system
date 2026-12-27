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
                    ? 'border-[#ec6a21] ring-2 ring-[#ec6a21]/20 shadow-lg'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-md',
            )}
        >
            <div className="relative h-32 w-full overflow-hidden bg-white p-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-1.5">
                        <span
                            className="inline-flex size-5 items-center justify-center rounded-md text-white"
                            style={{ backgroundColor: palette.secondary }}
                        >
                            <GraduationCap className="size-3" />
                        </span>
                        <span className="text-[10px] font-bold text-[#263c6e]">
                            {manifest.name}
                        </span>
                    </div>
                    <span
                        className="rounded-md px-2 py-0.5 text-[9px] font-bold text-white"
                        style={{ backgroundColor: palette.secondary }}
                    >
                        Enrol Now
                    </span>
                </div>

                <div className="mt-3 grid grid-cols-[1.1fr_0.9fr] gap-2.5">
                    <div className="space-y-1.5">
                        <div className="flex gap-1">
                            <div
                                className="h-2.5 w-10 rounded-full"
                                style={{ backgroundColor: palette.secondary }}
                            />
                            <div
                                className="h-2.5 w-8 rounded-full"
                                style={{ backgroundColor: palette.primary }}
                            />
                        </div>
                        <div className="h-2 w-24 rounded-full bg-slate-200" />
                        <div
                            className="mt-2 h-4 w-14 rounded-full"
                            style={{ backgroundColor: palette.primary }}
                        />
                    </div>
                    <div
                        className="h-14 rounded-xl rounded-bl-[22px] shadow-xs"
                        style={{
                            background: `linear-gradient(135deg, ${palette.secondary}, ${palette.primary})`,
                        }}
                    />
                </div>
            </div>

            <div className="flex flex-1 flex-col justify-between border-t border-slate-100 p-4">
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
