import { CheckCircle2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TenantThemePreviewProps } from '../types';

export default function AuraThemePreview({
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
                    ? 'border-[#6e00b3] bg-white shadow-[0_20px_48px_-22px_rgba(110,0,179,0.45)] ring-2 ring-[#6e00b3]'
                    : 'border-[#e4e1ee] bg-[#faf9fc] hover:border-[#6e00b3]/45 hover:bg-white',
            )}
        >
            {/* Mini Central-Style Black Header + Light Hero Preview */}
            <div className="overflow-hidden rounded-2xl border border-[#e4e1ee] bg-white shadow-sm">
                <div className="flex items-center justify-between bg-black px-3 py-2 text-white">
                    <div className="flex items-center gap-1.5">
                        <span className="size-2.5 rounded-full bg-white" />
                        <span className="text-[10px] font-bold tracking-tight">
                            School Platform
                        </span>
                    </div>
                    <div className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[8px] text-white/90">
                        <span>Home</span>
                        <span>·</span>
                        <span>About</span>
                    </div>
                </div>
                <div className="grid grid-cols-[1.15fr_0.85fr] items-center gap-2 bg-[radial-gradient(ellipse_at_top_right,rgba(110,0,179,0.12),transparent_60%)] p-3">
                    <div>
                        <div className="h-1.5 w-10 rounded-full bg-[#6e00b3]" />
                        <div className="mt-2 h-2.5 w-24 rounded bg-[#0a0a0d]" />
                        <div className="mt-1 h-2 w-16 rounded bg-[#6e00b3]" />
                        <div className="mt-2.5 inline-flex rounded-full bg-[#6e00b3] px-2.5 py-0.5 text-[8px] font-bold text-white">
                            Portal →
                        </div>
                    </div>
                    <div className="h-14 rounded-xl border border-[#e4e1ee] bg-gradient-to-br from-[#f5ebfc] to-[#e4e1ee]" />
                </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#0a0a0d]">
                            {manifest.name}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f5ebfc] px-2 py-0.5 text-[10px] font-bold text-[#6e00b3] uppercase">
                            <Sparkles className="size-2.5" />
                            Central Style
                        </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#52525b]">
                        {manifest.description}
                    </p>
                </div>
                {active ? (
                    <CheckCircle2 className="size-5 shrink-0 text-[#6e00b3]" />
                ) : null}
            </div>

            <div className="mt-3 flex items-center gap-1.5">
                {[
                    manifest.palette.ink,
                    manifest.palette.primary,
                    manifest.palette.secondary,
                    manifest.palette.accent,
                ].map((color) => (
                    <span
                        key={color}
                        className="size-5 rounded-full border border-black/10 shadow-xs"
                        style={{ backgroundColor: color }}
                    />
                ))}
            </div>
        </button>
    );
}
