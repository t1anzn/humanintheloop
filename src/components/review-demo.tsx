"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";

// Made-up deliveries that show the idea of the challenge. Not Arc data.
type Delivery = { over: string; question: string; call: string; opposite: string; confidence: number };

const deliveries: Delivery[] = [
  { over: "14.2", question: "Caught behind?", call: "Edge", opposite: "No edge", confidence: 0.58 },
  { over: "14.4", question: "LBW?", call: "Not out", opposite: "Out", confidence: 0.94 },
  { over: "15.1", question: "Caught at slip?", call: "Edge", opposite: "No edge", confidence: 0.97 },
  { over: "15.5", question: "Bat-pad catch?", call: "No edge", opposite: "Edge", confidence: 0.76 },
];

type HumanCall = Record<string, string>;

export function ReviewDemo() {
  const [selected, setSelected] = useState(0);
  const [threshold, setThreshold] = useState(90);
  const [human, setHuman] = useState<HumanCall>({});
  const sliderId = useId();

  const statusOf = (d: Delivery) =>
    human[d.over] ? "human" : d.confidence * 100 >= threshold ? "auto" : "review";
  const d = deliveries[selected];
  const status = statusOf(d);
  const auto = deliveries.filter((x) => statusOf(x) === "auto").length;
  const waiting = deliveries.filter((x) => statusOf(x) === "review").length;

  return (
    <div className="overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]">
      {/* Window chrome */}
      <div className="flex h-10 items-center justify-between border-b border-line px-4">
        <div className="flex items-center gap-1.5" aria-hidden>
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <p className="font-mono text-xs text-muted">decision-review</p>
        <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[0.65rem] text-faint">
          Illustrative data
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Delivery list */}
        <div className="min-w-0 border-b border-line md:border-r md:border-b-0">
          <p className="hidden px-4 pt-4 pb-2 font-mono text-[0.68rem] tracking-wider text-faint uppercase md:block">
            Queue
          </p>
          <ul className="flex gap-1 overflow-x-auto p-2 md:flex-col md:overflow-visible" role="listbox" aria-label="Deliveries">
            {deliveries.map((x, i) => {
              const s = statusOf(x);
              return (
                <li key={x.over} className="shrink-0">
                  <button
                    type="button"
                    role="option"
                    aria-selected={i === selected}
                    onClick={() => setSelected(i)}
                    className="relative flex w-full min-w-44 items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-2/50 md:min-w-0"
                  >
                    {i === selected && (
                      <motion.span
                        layoutId="queue-highlight"
                        className="absolute inset-0 -z-0 rounded-lg bg-surface-2"
                        transition={{ type: "spring", stiffness: 500, damping: 38 }}
                      />
                    )}
                    <span className="relative font-mono text-xs text-faint">{x.over}</span>
                    <span className="relative min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{x.question}</span>
                      <span className="block truncate text-xs text-muted">
                        {s === "human" ? `You: ${human[x.over]}` : `${x.call} · ${Math.round(x.confidence * 100)}%`}
                      </span>
                    </span>
                    <StatusDot status={s} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Detail */}
        <div className="flex min-w-0 flex-col p-4 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold">
              <span className="font-mono text-sm text-faint">Over {d.over}</span> · {d.question}
            </h3>
            <StatusLabel status={status} />
          </div>

          <div className="mt-5 mb-6 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted">Model call</p>
              <p className="mt-1 text-lg font-semibold">
                {d.call} <span className="font-mono text-sm font-normal text-muted">{Math.round(d.confidence * 100)}%</span>
              </p>
              <div className="relative mt-2 h-1.5 rounded-full bg-surface-2">
                <motion.div
                  className="h-full rounded-full bg-lilac"
                  initial={false}
                  animate={{ width: `${d.confidence * 100}%` }}
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                />
                <motion.div
                  className="absolute -top-1 h-3.5 w-0.5 rounded bg-fg"
                  initial={false}
                  animate={{ left: `${threshold}%` }}
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  title={`Threshold ${threshold}%`}
                />
              </div>
            </div>
            <div>
              <p className="text-xs text-muted">Your call</p>
              <div className="mt-1.5 flex gap-2">
                {[d.call, d.opposite].map((c) => (
                  <motion.button
                    key={c}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setHuman((h) => ({ ...h, [d.over]: c }))}
                    aria-pressed={human[d.over] === c}
                    className={`btn flex-1 px-3 py-1.5 text-sm ${
                      human[d.over] === c ? "bg-lilac text-bg" : "btn-secondary"
                    }`}
                  >
                    {c}
                  </motion.button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
            <label htmlFor={sliderId} className="flex items-center gap-3 text-sm text-muted">
              Auto-decide above
              <input
                id={sliderId}
                type="range"
                min={50}
                max={99}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                className="w-28 accent-[var(--color-lilac)]"
              />
              <span className="w-9 font-mono text-fg">{threshold}%</span>
            </label>
            <p className="font-mono text-xs text-faint">
              {auto} auto · {waiting} waiting for a human
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

type Status = "auto" | "review" | "human";

function StatusDot({ status }: { status: Status }) {
  const color = { auto: "bg-faint", review: "bg-warn", human: "bg-ok" }[status];
  return <span className={`relative size-2 shrink-0 rounded-full ${color}`} aria-hidden />;
}

function StatusLabel({ status }: { status: Status }) {
  const text = { auto: "Decided by model", review: "Needs a human", human: "Decided by you" }[status];
  const color = { auto: "text-muted", review: "text-warn", human: "text-ok" }[status];
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.span
        key={status}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.15 }}
        className={`font-mono text-xs ${color}`}
      >
        {text}
      </motion.span>
    </AnimatePresence>
  );
}
