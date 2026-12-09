import type { Metadata } from "next";
import { Footer, Header } from "@/components/chrome";
import { event } from "@/content/event";
import { config, submissionReadiness } from "@/lib/config";
import { formatDeadline } from "@/lib/format";
import { isOpen } from "@/lib/submission";
import { SubmitForm } from "./submit-form";

export const metadata: Metadata = { title: "Submit your project" };
export const dynamic = "force-dynamic";

export default function SubmitPage() {
  const readiness = submissionReadiness();
  const open = isOpen(config.deadline);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
        <p className="eyebrow">Submissions · {event.name}</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">Submit your project</h1>
        <p className="mt-5 leading-relaxed text-muted">
          Share your team&rsquo;s GitHub repo and a short demo video or presentation, and tell us what you built. You can submit again as often as you
          like before the deadline; the latest version is the one that gets judged.
        </p>
        <p className="mt-6 inline-flex flex-wrap items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 font-mono text-xs text-muted">
          <span className={`size-1.5 rounded-full ${open ? "bg-lilac" : "bg-error"}`} aria-hidden />
          {open ? "Closes" : "Closed"} {formatDeadline(config.deadline)}
        </p>

        <div id="form" className="mt-12">
          {!readiness.ready ? (
            <Notice title="Submissions open soon">
              The submission form is being set up. Check back closer to the deadline.
              {process.env.NODE_ENV !== "production" && (
                <span className="mt-2 block font-mono text-sm">Missing config: {readiness.missing.join(", ")}</span>
              )}
            </Notice>
          ) : !open ? (
            <Notice title="Submissions are closed">
              The deadline has passed. If something went wrong with your submission, speak to an organiser now.
            </Notice>
          ) : (
            <SubmitForm reviewers={config.reviewers} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-5 sm:p-6">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}
