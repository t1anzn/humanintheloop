"use client";

import { useEffect, useState } from "react";

function label(now: number, kickoff: number, deadline: number): string {
  const fmt = (ms: number) => {
    const m = Math.max(0, Math.floor(ms / 60000));
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    return [d && `${d}d`, (d || h) && `${h}h`, `${m % 60}m`].filter(Boolean).join(" ");
  };
  if (now < kickoff) return `Kickoff in ${fmt(kickoff - now)}`;
  if (now < deadline) return `Live now · submissions close in ${fmt(deadline - now)}`;
  return "Submissions closed";
}

export function Countdown({ kickoff, deadline }: { kickoff: string; deadline: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // Client only, so server and client HTML never disagree about the time.
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const live = now !== null && now >= Date.parse(kickoff) && now < Date.parse(deadline);
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full bg-ink px-3.5 font-mono text-xs text-lilac">
      <span className={`size-1.5 rounded-full ${live ? "bg-ok" : "bg-lilac"}`} aria-hidden />
      <span className="min-w-32 text-left whitespace-nowrap">{now === null ? " " : label(now, Date.parse(kickoff), Date.parse(deadline))}</span>
    </span>
  );
}
