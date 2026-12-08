import type { Metadata } from "next";
import { Footer, Header } from "@/components/chrome";
import { event } from "@/content/event";
import { config, submissionReadiness } from "@/lib/config";
import { formatDeadline } from "@/lib/format";
import { github, type EligibleRepo } from "@/lib/github";
import { getSession, type Session } from "@/lib/session";
import { isOpen } from "@/lib/submission";
import { SubmitForm } from "./submit-form";

export const metadata: Metadata = { title: "Submit your project" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ error?: string; notice?: string }> };

export default async function SubmitPage({ searchParams }: Props) {
  const { error, notice } = await searchParams;
  const readiness = submissionReadiness();
  const open = isOpen(config.deadline);
  const session = readiness.ready ? await getSession() : null;

  let repos: EligibleRepo[] = [];
  let reposFailed = false;
  if (session && open) {
    try {
      repos = await github().listEligibleRepos(session);
    } catch (e) {
      console.error("Listing repos failed", e);
      reposFailed = true;
    }
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
        <p className="eyebrow">Submissions · {event.name}</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">Submit your project</h1>
        <p className="mt-5 leading-relaxed text-muted">
          Connect your team&rsquo;s GitHub repo and tell us what you built. When you submit, Arc&rsquo;s Principal
          Engineers are invited to the repo so they can review your code, and we record the exact commit you submitted.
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
          ) : !session ? (
            <Connect error={error} notice={notice} />
          ) : reposFailed ? (
            <Notice title="Couldn't reach GitHub">
              We couldn&rsquo;t load your repositories. Refresh the page to try again.
            </Notice>
          ) : (
            <SubmitForm session={publicSession(session)} repos={repos} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function publicSession(s: Session) {
  return { login: s.login, avatarUrl: s.avatarUrl };
}

function Notice({ title, children, tone = "info" }: { title: string; children: React.ReactNode; tone?: "info" | "error" }) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`card p-5 sm:p-6 ${tone === "error" ? "border-error/40 bg-error/10" : ""}`}
    >
      <h2 className={`font-semibold ${tone === "error" ? "text-error" : ""}`}>{title}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}

function Connect({ error, notice }: { error?: string; notice?: string }) {
  return (
    <section aria-labelledby="connect-title" className="space-y-5">
      {error === "signin" && (
        <Notice tone="error" title="GitHub sign-in failed">
          Please try again. If it keeps failing, ask an organiser.
        </Notice>
      )}
      {notice === "signin" && (
        <Notice title="Almost there">Sign in with GitHub to continue with your submission.</Notice>
      )}
      <div className="card p-6 sm:p-8">
        <p className="eyebrow text-[0.68rem]">Step 1 of 2</p>
        <h2 id="connect-title" className="mt-2 text-xl font-semibold tracking-tight">
          Connect your repo
        </h2>
        <ol className="mt-5 space-y-3 text-[0.95rem] leading-relaxed text-muted">
          <li className="flex gap-3">
            <span className="font-mono text-lilac">1</span>
            <span>
              Install the Human in the Loop GitHub App and choose <strong className="font-medium text-fg">Only select repositories</strong>, then pick
              your hackathon repo.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-lilac">2</span>
            <span>Approve the sign-in so we know which repos you can submit.</span>
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-lilac">3</span>
            <span>You&rsquo;ll land back here with the form ready to fill in.</span>
          </li>
        </ol>
        <div className="mt-7 flex flex-col gap-2.5 xs:flex-row">
          <a
            href="/api/github/start?mode=install"
            className="btn btn-primary"
          >
            <GitHubIcon />
            Install app on my repo
          </a>
          <a
            href="/api/github/start?mode=signin"
            className="btn btn-secondary"
          >
            Already installed? Sign in
          </a>
        </div>
      </div>
      <details className="group card px-5 py-4 sm:px-6">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium [&::-webkit-details-marker]:hidden">
          What can the app do with my repo?
          <span aria-hidden className="text-faint transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
          <li>It only sees the repositories you select during install.</li>
          <li>
            <strong className="font-medium text-fg">Administration</strong> is used for one thing: inviting Arc&rsquo;s Principal Engineers as
            collaborators when you submit.
          </li>
          <li>
            <strong className="font-medium text-fg">Contents (read)</strong> lets us record the commit you submitted. We never change your code.
          </li>
          <li>You can uninstall it from GitHub settings once judging is over. Arc keeps access until you remove them.</li>
        </ul>
      </details>
    </section>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
