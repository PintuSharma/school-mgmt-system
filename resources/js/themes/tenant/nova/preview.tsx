import { CheckCircle2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TenantThemePreviewProps } from '../types';

export default function NovaThemePreview({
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
                    ? 'border-[#161616] bg-[#fffdf9] shadow-[0_20px_48px_-22px_rgba(22,22,22,0.4)] ring-2 ring-[#b98b6e]'
                    : 'border-[#ddd4c9] bg-[#f7f3ed] hover:border-[#b98b6e] hover:bg-[#fffdf9]',
            )}
        >
            {/* Mini Nova Editorial Preview */}
            <div className="overflow-hidden rounded-2xl border border-[#ddd4c9] bg-[#fffdf9] shadow-sm">
                <div className="flex items-center justify-between bg-[#161616] px-3 py-1.5 text-[#fffdf9]">
                    <span className="text-[9px] font-bold tracking-[0.16em] uppercase">
                        NOVA
                    </span>
                    <span className="rounded-full bg-[#b98b6e] px-2 py-0.5 text-[8px] font-semibold text-[#fffdf9]">
                        Admissions
                    </span>
                </div>
                <div className="grid grid-cols-[1.15fr_0.85fr] items-center gap-2 p-3">
                    <div>
                        <div className="h-1.5 w-10 rounded-full bg-[#b98b6e]" />
                        <div className="mt-2 h-2.5 w-24 rounded bg-[#161616]" />
                        <div className="mt-1 h-2 w-16 rounded bg-[#b98b6e]" />
                        <div className="mt-2.5 inline-flex rounded-full bg-[#161616] px-2.5 py-0.5 text-[8px] font-semibold text-[#fffdf9]">
                            Portal →
                        </div>
                    </div>
                    <div
                        className="h-14 border border-[#ddd4c9] bg-gradient-to-br from-[#f4f0e9] to-[#ead9cc]"
                        style={{
                            borderRadius: '44% 56% 62% 38% / 42% 38% 62% 58%',
                        }}
                    />
                </div>
                <div className="grid grid-cols-3 gap-1 bg-[#161616] px-3 py-1.5 text-center">
                    <span className="text-[8px] font-bold text-[#b98b6e]">
                        2K+
                    </span>
                    <span className="text-[8px] font-bold text-[#b98b6e]">
                        100%
                    </span>
                    <span className="text-[8px] font-bold text-[#b98b6e]">
                        45+
                    </span>
                </div>
            </div>

            <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#161616]">
                            {manifest.name}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f0e9] px-2 py-0.5 text-[10px] font-bold text-[#4f3223] uppercase">
                            <Sparkles className="size-2.5 text-[#b98b6e]" />
                            Editorial
                        </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#68635d]">
                        {manifest.description}
                    </p>
                </div>
                {active ? (
                    <CheckCircle2 className="size-5 shrink-0 text-[#b98b6e]" />
                ) : null}
            </div>

            <div className="mt-3 flex items-center gap-1.5">
                {[
                    manifest.palette.ink,
                    manifest.palette.secondary,
                    manifest.palette.accent,
                    manifest.palette.surface,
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
