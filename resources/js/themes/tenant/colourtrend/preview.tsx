import { CheckCircle2, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TenantThemePreviewProps } from '../types';

export default function ColourtrendThemePreview({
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
                    ? 'border-[#C5A46D] ring-2 ring-[#C5A46D]/25 shadow-lg'
                    : 'border-slate-200 hover:border-slate-300 hover:shadow-md',
            )}
        >
            <div className="relative h-32 w-full overflow-hidden bg-white">
                <div
                    className="flex items-center justify-between px-3 py-1.5"
                    style={{ backgroundColor: palette.primary }}
                >
                    <div className="flex items-center gap-1.5">
                        <span
                            className="inline-flex size-4 items-center justify-center rounded text-white"
                            style={{ backgroundColor: palette.accent }}
                        >
                            <Palette className="size-2.5" />
                        </span>
                        <span className="text-[9px] font-bold tracking-wider text-white uppercase">
                            {manifest.name}
                        </span>
                    </div>
                    <span
                        className="rounded-full border px-2 py-0.5 text-[8px] font-bold uppercase"
                        style={{
                            borderColor: palette.secondary,
                            color: palette.secondary,
                        }}
                    >
                        Admissions
                    </span>
                </div>
                <div
                    className="h-0.5 w-full"
                    style={{ backgroundColor: palette.secondary }}
                />

                <div className="grid grid-cols-[1.15fr_0.85fr] gap-2.5 p-3.5">
                    <div className="space-y-1.5">
                        <div className="flex items-center gap-1">
                            <span
                                className="h-0.5 w-4 rounded-full"
                                style={{ backgroundColor: palette.secondary }}
                            />
                            <div
                                className="h-2 w-12 rounded-full"
                                style={{ backgroundColor: palette.primary }}
                            />
                        </div>
                        <div className="h-2 w-24 rounded-full bg-slate-200" />
                        <div className="flex gap-1.5 pt-1">
                            <div
                                className="h-3.5 w-12 rounded-full"
                                style={{ backgroundColor: palette.secondary }}
                            />
                            <div
                                className="h-3.5 w-10 rounded-full"
                                style={{ backgroundColor: palette.accent }}
                            />
                        </div>
                    </div>
                    <div
                        className="h-14 rounded-xl"
                        style={{
                            background: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.accent} 65%, ${palette.secondary} 100%)`,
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
                                style={{ color: palette.secondary }}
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
