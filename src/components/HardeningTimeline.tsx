"use client";

import { useState } from "react";
import { Check, Copy, FastForward, LoaderCircle, Repeat, ShieldAlert, ShieldCheck } from "lucide-react";
import type { ClauseChange, DraftClause } from "@/lib/hardeningLoop";

export interface TimelineRound {
  round: number;
  version: number;
  attackCount: number;
  worstCasePayout: number;
  baselinePayout: number;
  hardened: boolean;
  /** Blue Team changes that produced this round's draft; empty for the original draft. */
  changes: ClauseChange[];
}

interface HardeningTimelineProps {
  rounds: TimelineRound[];
  /** Largest worst-case loss still treated as immaterial. */
  threshold: number;
  maxRounds: number;
  isLoading: boolean;
  onNextRound: () => void;
  onAutoRun: () => void;
}

const gbp = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

export function HardeningTimeline({ rounds, threshold, maxRounds, isLoading, onNextRound, onAutoRun }: HardeningTimelineProps) {
  const last = rounds.at(-1);
  const hardened = last?.hardened ?? false;
  const exhausted = !hardened && rounds.length >= maxRounds;
  const canContinue = last !== undefined && !hardened && !exhausted;

  return (
    <section className="glass rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Repeat className="h-4 w-4 text-zinc-500" aria-hidden />
          <h3 className="text-sm font-semibold text-zinc-100">Hardening Loop</h3>
        </div>
        <span className="text-[11px] text-zinc-500">
          Stops when the worst case loses no more than {gbp.format(threshold)}
        </span>
      </div>

      {rounds.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm leading-relaxed text-zinc-500">
          Each round the Red Team attacks the current draft, the engine prices the attacks, and the Blue Team rewrites
          the clauses. The loop repeats until no material attack is left.
        </p>
      ) : (
        <ol className="space-y-3">
          {rounds.map((r) => (
            <li key={r.round} className="space-y-2">
              {r.changes.length > 0 && (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3">
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-300">
                    Blue Team redline · Draft V{r.version - 1} → V{r.version}
                  </p>
                  <ul className="space-y-1.5">
                    {r.changes.map((c, i) => (
                      <li key={i} className="text-xs text-zinc-200">
                        {c.clauseId && <span className="mr-1.5 font-mono font-semibold text-zinc-500">§{c.clauseId}</span>}
                        {c.summary}
                        {c.rationale && <span className="block text-zinc-500">Why: {c.rationale}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div
                className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border px-3 py-2 ${
                  r.hardened ? "border-emerald-500/30 bg-emerald-500/[0.05]" : "border-red-500/30 bg-red-500/[0.06]"
                }`}
              >
                {r.hardened ? (
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0 text-red-400" aria-hidden />
                )}
                <span className="text-xs font-semibold text-zinc-100">
                  Round {r.round} · Red Team vs Draft V{r.version}
                </span>
                <span className="text-xs text-zinc-400">
                  {r.attackCount} {r.attackCount === 1 ? "attack" : "attacks"}
                </span>
                <span className="ml-auto text-xs text-zinc-400">
                  Worst case{" "}
                  <span className={`font-mono font-semibold tabular-nums ${r.hardened ? "text-emerald-400" : "text-red-400"}`}>
                    {gbp.format(r.worstCasePayout)}
                  </span>{" "}
                  of {gbp.format(r.baselinePayout)}
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}

      {hardened && last && (
        <p className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-sm font-medium text-emerald-200 shadow-[0_0_30px_-10px_rgba(16,185,129,0.6)]">
          Hardened after {rounds.length} {rounds.length === 1 ? "round" : "rounds"}: the Red Team found no remaining
          attack that costs more than {gbp.format(threshold)}. Draft V{last.version} is the final text.
        </p>
      )}
      {exhausted && last && (
        <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-200">
          Stopped after {maxRounds} rounds with {gbp.format(last.baselinePayout - last.worstCasePayout)} still exposed.
          Draft V{last.version} needs counsel review.
        </p>
      )}

      {(rounds.length === 0 || canContinue) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {canContinue && last && (
            <button
              type="button"
              onClick={onNextRound}
              disabled={isLoading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_30px_-8px_rgba(16,185,129,0.6)] ring-1 ring-emerald-300/20 transition-all hover:from-emerald-500 hover:to-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> : <ShieldCheck className="h-4 w-4" aria-hidden />}
              Blue Team Redline &amp; Re-Attack (Round {last.round + 1})
            </button>
          )}
          <button
            type="button"
            onClick={onAutoRun}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/20 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FastForward className="h-4 w-4" aria-hidden />
            Auto-Run Until Hardened
          </button>
        </div>
      )}
    </section>
  );
}

interface FinalClausesProps {
  version: number;
  clauses: DraftClause[];
  hardened: boolean;
}

export function FinalClauses({ version, clauses, hardened }: FinalClausesProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = clauses.map((c) => `${c.id} ${c.title}\n${c.text}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="glass rounded-2xl p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-zinc-100">
            {hardened ? "Final Clauses" : "Current Draft"} · V{version}
          </h3>
          <span
            className={`rounded-sm border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
              hardened ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-amber-500/40 bg-amber-500/10 text-amber-300"
            }`}
          >
            {hardened ? "Hardened" : "Still exposed"}
          </span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-white/5"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
          {copied ? "Copied" : "Copy text"}
        </button>
      </div>
      <div className="space-y-3">
        {clauses.map((c) => (
          <div key={c.id}>
            <h4 className="text-xs font-semibold text-zinc-100">
              <span className="mr-1.5 font-mono text-zinc-500">§{c.id}</span>
              {c.title}
            </h4>
            <p className="mt-1 font-serif text-[13px] leading-relaxed text-zinc-400">{c.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
