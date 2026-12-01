import { ShieldCheck, ShieldExclamationPoint, Target, TriangleExclamationPoint } from "lucide-react";
import type { ReactNode } from "react";
import type { SimulationSummary } from "@/types/deal";

interface KpiStripProps {
  round: 0 | 1 | 2;
  v1Summary: SimulationSummary | null;
  currentSummary: SimulationSummary | null;
  hardenedCount: number;
  /** Version of the current draft, e.g. "V3". */
  draftLabel?: string;
}

type Tone = "neutral" | "danger" | "warning" | "success";

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

const toneStyles: Record<Tone, { value: string; accent: string; icon: string; glow: string }> = {
  neutral: { value: "text-white", accent: "from-zinc-400/60", icon: "text-zinc-500 bg-white/5", glow: "bg-white/5" },
  danger: { value: "text-red-400", accent: "from-red-500", icon: "text-red-400 bg-red-500/10", glow: "bg-red-500/20" },
  warning: { value: "text-amber-300", accent: "from-amber-400", icon: "text-amber-300 bg-amber-500/10", glow: "bg-amber-500/20" },
  success: { value: "text-emerald-400", accent: "from-emerald-400", icon: "text-emerald-400 bg-emerald-500/10", glow: "bg-emerald-500/20" },
};

const TOTAL_CLAUSES = 4;

function KpiCard({
  label,
  value,
  caption,
  tone,
  icon,
}: {
  label: string;
  value: string;
  caption: string;
  tone: Tone;
  icon: ReactNode;
}) {
  const s = toneStyles[tone];
  return (
    <div className="glass relative overflow-hidden rounded-2xl px-5 py-4 transition-transform duration-300 hover:-translate-y-0.5">
      <span className={`absolute inset-x-0 top-0 h-px bg-gradient-to-r ${s.accent} to-transparent`} aria-hidden />
      <span className={`pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full blur-3xl ${s.glow}`} aria-hidden />
      <div className="relative flex items-start justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{label}</p>
        <span className={`rounded-lg p-1.5 ${s.icon}`}>{icon}</span>
      </div>
      <p className={`relative mt-2 font-mono text-[26px] font-semibold tabular-nums tracking-tight ${s.value}`}>{value}</p>
      <p className="relative mt-1 text-xs text-zinc-500">{caption}</p>
    </div>
  );
}

export default function KpiStrip({ round, v1Summary, currentSummary, hardenedCount, draftLabel = "V2" }: KpiStripProps) {
  const summary = currentSummary ?? v1Summary;
  const baseline = summary?.baselinePayout ?? 500_000;
  const tested = round > 0 && summary !== null;
  const hardenedRound = round === 2;

  const worstCase = tested ? summary.worstCasePayout : null;
  const worstTone: Tone =
    worstCase === null ? "neutral" : worstCase <= 0 ? "danger" : hardenedRound ? "success" : "warning";

  const protectedValue = hardenedRound && currentSummary ? currentSummary.valueProtectedVsV1 : 0;

  const hardened = Math.min(TOTAL_CLAUSES, Math.max(0, hardenedCount));
  const critical = TOTAL_CLAUSES - hardened;
  const flagged =
    round === 0 ? "—" : hardened === 0 ? `${critical} Critical` : `${critical} Critical / ${hardened} Hardened`;
  const flaggedTone: Tone = round === 0 ? "neutral" : critical === 0 ? "success" : hardened > 0 ? "warning" : "danger";

  return (
    <section aria-label="Deal KPIs" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Baseline Forecast Payout"
        value={gbp.format(baseline)}
        caption="Earnout at forecast EBITDA, no buyer interference"
        tone="neutral"
        icon={<Target className="h-4 w-4" aria-hidden />}
      />
      <KpiCard
        label="Worst-Case Payout Exposure"
        value={worstCase === null ? "—" : gbp.format(worstCase)}
        caption={!tested ? "Run the red team to stress-test" : hardenedRound ? `Under redlined contract (${draftLabel})` : "Under original contract (V1)"}
        tone={worstTone}
        icon={
          worstTone === "success" ? (
            <ShieldCheck className="h-4 w-4" aria-hidden />
          ) : (
            <ShieldExclamationPoint className="h-4 w-4" aria-hidden />
          )
        }
      />
      <KpiCard
        label="Value Protected by Redlines"
        value={protectedValue > 0 ? `+${gbp.format(protectedValue)}` : gbp.format(0)}
        caption={hardenedRound ? "Worst-case uplift vs V1" : "Run the Blue Team redline to protect value"}
        tone={protectedValue > 0 ? "success" : "neutral"}
        icon={<ShieldCheck className="h-4 w-4" aria-hidden />}
      />
      <KpiCard
        label="Vulnerable Clauses Flagged"
        value={flagged}
        caption={round === 0 ? "Awaiting analysis" : critical === 0 ? "All exploits closed" : "Exploitable by counterparty"}
        tone={flaggedTone}
        icon={<TriangleExclamationPoint className="h-4 w-4" aria-hidden />}
      />
    </section>
  );
}
