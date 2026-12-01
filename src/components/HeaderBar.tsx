import { Briefcase, Building, Download, RotateCcw, Sparkles, Swords, Zap } from "lucide-react";
import type { ReactNode } from "react";
import type { ExecutionMode, PerspectiveMode } from "@/types/deal";

interface HeaderBarProps {
  /** The perspective switch is shown only when both perspective props are passed. */
  perspective?: PerspectiveMode;
  onPerspectiveChange?: (perspective: PerspectiveMode) => void;
  mode: ExecutionMode;
  onModeChange: (mode: ExecutionMode) => void;
  onReset: () => void;
  onExport: () => void;
  exportDisabled?: boolean;
}

interface SegmentOption<T extends string> {
  value: T;
  label: string;
  icon: ReactNode;
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-white/10 bg-white/[0.03] p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              active
                ? "bg-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] ring-1 ring-white/15"
                : "text-zinc-400 hover:text-zinc-100"
            }`}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export default function HeaderBar({
  perspective,
  onPerspectiveChange,
  mode,
  onModeChange,
  onReset,
  onExport,
  exportDisabled = false,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06] bg-[#05070d]/70 px-6 py-3 text-zinc-100 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-500 to-rose-700 shadow-lg shadow-red-600/30 ring-1 ring-red-300/30">
          <Swords className="h-5 w-5 text-white" aria-hidden />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-base font-semibold tracking-tight text-transparent">
            Earnout Red Team
          </h1>
          <span className="w-fit rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-red-300">
            Sell-Side Earnout Stress Test
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {perspective && onPerspectiveChange && (
          <Segmented<PerspectiveMode>
            label="Perspective"
            value={perspective}
            onChange={onPerspectiveChange}
            options={[
              { value: "sell-side", label: "Sell-Side Advisor", icon: <Briefcase className="h-3.5 w-3.5" aria-hidden /> },
              { value: "buy-side", label: "Buy-Side Acquirer", icon: <Building className="h-3.5 w-3.5" aria-hidden /> },
            ]}
          />
        )}
        <Segmented<ExecutionMode>
          label="Execution mode"
          value={mode}
          onChange={onModeChange}
          options={[
            { value: "demo", label: "Instant Demo", icon: <Zap className="h-3.5 w-3.5" aria-hidden /> },
            { value: "live", label: "Live AI", icon: <Sparkles className="h-3.5 w-3.5" aria-hidden /> },
          ]}
        />
        <div className="mx-1 h-6 w-px bg-white/10" aria-hidden />
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/5 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden />
          Reset Deal
        </button>
        <button
          type="button"
          onClick={onExport}
          disabled={exportDisabled}
          className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-zinc-900 shadow-[0_0_20px_-4px_rgba(255,255,255,0.35)] transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-30 disabled:shadow-none"
        >
          <Download className="h-3.5 w-3.5" aria-hidden />
          Export Exhibit
        </button>
      </div>
    </header>
  );
}
