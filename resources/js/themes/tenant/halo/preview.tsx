import { CheckCircle2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TenantThemePreviewProps } from '../types';

export default function HaloThemePreview({
    manifest,
    active,
    onSelect,
}: TenantThemePreviewProps) {
    return (
        <button
            type="button"
            onClick={onSelect}
            className={cn(
                'group w-full overflow-hidden rounded-[22px] border p-4 text-left transition-all',
                active
                    ? 'border-[#c8ff29] bg-[#101114] text-white shadow-[0_20px_48px_-22px_rgba(200,255,41,0.4)] ring-2 ring-[#c8ff29]'
                    : 'border-slate-800 bg-[#16181d] text-slate-200 hover:border-[#c8ff29]/55 hover:bg-[#101114]',
            )}
        >
            {/* Mini Halo 3D Preview */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101114] shadow-sm">
                <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
                    <span className="text-[9px] font-bold tracking-[0.14em] text-white uppercase">
                        HALO 3D
                    </span>
                    <span className="rounded-full bg-[#c8ff29] px-2 py-0.5 text-[8px] font-bold text-[#101114]">
                        Portal →
                    </span>
                </div>
                <div className="grid grid-cols-[1.15fr_0.85fr] items-center gap-2 p-3">
                    <div>
                        <div className="h-1.5 w-10 rounded-full bg-[#c8ff29]" />
                        <div className="mt-2 h-2.5 w-24 rounded bg-white" />
                        <div className="mt-1 h-2 w-16 rounded bg-[#c8ff29]" />
                    </div>
                    <div className="flex h-14 items-center justify-center rounded-xl">
                        <span className="size-9 rounded-full border border-dashed border-[#c8ff29]/75 bg-[radial-gradient(circle,rgba(200,255,41,0.35),transparent)]" />
                    </div>
                </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-white">
                            {manifest.name}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#c8ff29]/15 px-2 py-0.5 text-[10px] font-bold text-[#c8ff29] uppercase">
                            <Sparkles className="size-2.5" />
                            3D Sphere
                        </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9ca3af]">
                        {manifest.description}
                    </p>
                </div>
                {active ? (
                    <CheckCircle2 className="size-5 shrink-0 text-[#c8ff29]" />
                ) : null}
            </div>

            <div className="mt-3 flex items-center gap-1.5">
                {[
                    manifest.palette.surface,
                    manifest.palette.primary,
                    manifest.palette.secondary,
                    manifest.palette.ink,
                ].map((color) => (
                    <span
                        key={color}
                        className="size-5 rounded-full border border-white/20 shadow-xs"
                        style={{ backgroundColor: color }}
                    />
                ))}
            </div>
        </button>
    );
}
