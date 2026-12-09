import Link from "next/link";
import { arc, event } from "@/content/event";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="font-mono text-xs font-medium tracking-[0.2em] whitespace-nowrap uppercase" aria-label={`${event.name} home`}>
          CCI <span className="text-lilac sm:hidden">HITL</span>
          <span className="hidden text-lilac sm:inline">Human in the Loop</span>
        </Link>
        <nav aria-label="Site actions" className="flex items-center gap-2">
          <Link href="/submit" className="btn btn-secondary px-3.5 py-1.5 text-[0.8rem]">
            Submit
          </Link>
          <a href={event.registerUrl} className="btn btn-primary px-3.5 py-1.5 text-[0.8rem]">
            Register
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          Organised by the {event.organiser} with{" "}
          <a className="text-fg underline-offset-4 hover:underline" href={arc.url}>
            {event.partner}
          </a>
          .
        </p>
        <p>
          <a className="text-fg underline-offset-4 hover:underline" href={event.dayPlanUrl} target="_blank" rel="noopener">
            Day plan (PDF)
          </a>{" "}
          · Registration is subject to host approval ·{" "}
          <a className="text-fg underline-offset-4 hover:underline" href={event.registerUrl}>
            Register on Luma →
          </a>
        </p>
      </div>
    </footer>
  );
}
