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
                    ? 'border-cyan-400 bg-[#0b0d14] text-white shadow-[0_20px_48px_-22px_rgba(34,211,238,0.45)] ring-2 ring-indigo-500'
                    : 'border-slate-800 bg-[#121624] text-slate-200 hover:border-cyan-400/50 hover:bg-[#0b0d14]',
            )}
        >
            {/* Mini Halo 3D Preview */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d14] shadow-sm">
                <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
                    <span className="text-[9px] font-bold tracking-[0.14em] text-white uppercase">
                        HALO 3D
                    </span>
                    <span className="rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 px-2 py-0.5 text-[8px] font-bold text-slate-950">
                        Portal →
                    </span>
                </div>
                <div className="grid grid-cols-[1.15fr_0.85fr] items-center gap-2 p-3">
                    <div>
                        <div className="h-1.5 w-10 rounded-full bg-cyan-400" />
                        <div className="mt-2 h-2.5 w-24 rounded bg-white" />
                        <div className="mt-1 h-2 w-16 rounded bg-indigo-400" />
                    </div>
                    <div className="flex h-14 items-center justify-center rounded-xl border border-white/10 bg-[radial-gradient(circle,rgba(99,102,241,0.45),rgba(34,211,238,0.15),transparent)]">
                        <span className="size-7 rounded-full border border-cyan-300/60 bg-indigo-500/30 shadow-[0_0_16px_rgba(34,211,238,0.6)]" />
                    </div>
                </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-white">
                            {manifest.name}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-300 uppercase">
                            <Sparkles className="size-2.5" />
                            3D Cursor
                        </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {manifest.description}
                    </p>
                </div>
                {active ? (
                    <CheckCircle2 className="size-5 shrink-0 text-cyan-400" />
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
