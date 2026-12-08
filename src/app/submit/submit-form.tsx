"use client";

import { useActionState, useEffect, useId, useRef, useState, startTransition } from "react";
import type { EligibleRepo } from "@/lib/github";
import { MAX_MEMBERS } from "@/lib/submission";
import { submitProject, type SubmitState } from "./actions";

type Props = {
  session: { login: string; avatarUrl: string };
  repos: EligibleRepo[];
};

export function SubmitForm({ session, repos }: Props) {
  const [state, action, pending] = useActionState<SubmitState, FormData>(submitProject, { status: "idle" });
  const [memberIds, setMemberIds] = useState(() => [0]);
  const nextId = useRef(1);
  const errors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  // The form stays mounted under the success panel so "Edit and resubmit" keeps every typed value.
  const [dismissed, setDismissed] = useState<SubmitState | null>(null);
  const success = state.status === "success" && state !== dismissed ? state : null;
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLElement>(null);

  // After each server response, take the user to what changed: the result, or the first problem.
  useEffect(() => {
    if (state.status === "success") {
      successRef.current?.scrollIntoView({ block: "center" });
      successRef.current?.focus({ preventScroll: true });
    } else if (state.status === "error") {
      const target = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]');
      target?.scrollIntoView({ block: "center" });
      if (target?.matches("input, textarea")) target.focus({ preventScroll: true });
    }
  }, [state]);

  return (
    <>
      {success && <Success ref={successRef} state={success} onAgain={() => setDismissed(success)} />}
      <LogoutForm />
      <form
        ref={formRef}
        hidden={!!success}
        noValidate
        onSubmit={(e) => {
          // Submitting manually keeps typed values in place when the server returns errors.
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
        className="space-y-12"
      >
      <Account session={session} />

      {state.status === "error" && (
        <div role="alert" className="rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm font-medium text-error">
          {state.message}
        </div>
      )}

      <Fieldset step="Step 2 of 2" legend="Choose your repository">
        {repos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong p-6">
            <p className="font-medium">No repositories connected yet.</p>
            <p className="mt-1 text-sm text-muted">
              Install the app on your hackathon repo. If a teammate already did, ask them to add you as a collaborator on
              the repo, then refresh.
            </p>
            <a
              href="/api/github/start?mode=install"
              className="btn btn-primary mt-4"
            >
              Install app on a repo
            </a>
          </div>
        ) : (
          <div className="space-y-3">
            <div role="radiogroup" aria-label="Repository" className="grid grid-cols-1 gap-2">
              {repos.map((r, i) => (
                <label
                  key={r.fullName}
                  className="flex min-w-0 cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3.5 transition-colors hover:border-line-strong has-checked:border-lilac/60 has-checked:bg-lilac/[0.08] has-focus-visible:ring-2 has-focus-visible:ring-lilac"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <input
                      type="radio"
                      name="repo"
                      value={r.fullName}
                      defaultChecked={repos.length === 1 && i === 0}
                      className="size-4 shrink-0 accent-lilac"
                    />
                    <span className="truncate font-mono text-sm">{r.fullName}</span>
                  </span>
                  <span className="shrink-0 rounded-full border border-line px-2 py-0.5 font-mono text-[0.68rem] text-muted">
                    {r.isPrivate ? "Private" : "Public"}
                  </span>
                </label>
              ))}
            </div>
            <FieldError message={errors.repo} />
            <p className="text-sm text-muted">
              Missing a repo?{" "}
              <a href="/api/github/start?mode=install" className="text-fg underline underline-offset-4">
                Add it to the app
              </a>
              .
            </p>
          </div>
        )}
      </Fieldset>

      <Fieldset legend="Your project">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Team name" name="teamName" error={errors.teamName} autoComplete="off" />
          <Field label="Project name" name="projectName" error={errors.projectName} autoComplete="off" />
        </div>
        <Field label="One line summary" name="summary" error={errors.summary} maxLength={200} />
        <Field
          label="What did you build?"
          hint="The problem you tackled, your approach, what works and what you'd do next."
          name="description"
          error={errors.description}
          multiline
          rows={7}
        />
        <Field
          label="How did you approach AI responsibly?"
          hint="Where a human stays in the loop, how you handled uncertainty or bias, and how you used AI tools while building."
          name="responsibleAi"
          error={errors.responsibleAi}
          multiline
          rows={5}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Slides link" optional name="slidesUrl" type="url" placeholder="https://" error={errors.slidesUrl} />
          <Field label="Demo video link" optional name="demoUrl" type="url" placeholder="https://" error={errors.demoUrl} />
        </div>
      </Fieldset>

      <Fieldset legend="Team members">
        <div className="space-y-4">
          {memberIds.map((id, i) => (
            <div key={id} className="card p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-mono text-xs text-muted">Member {i + 1}</p>
                {memberIds.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setMemberIds((ids) => ids.filter((x) => x !== id))}
                    className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Name" name={`members.${i}.name`} error={errors[`members.${i}.name`]} autoComplete="off" />
                <Field
                  label="Email"
                  name={`members.${i}.email`}
                  type="email"
                  error={errors[`members.${i}.email`]}
                  autoComplete="off"
                />
                <Field
                  label="GitHub"
                  optional
                  name={`members.${i}.github`}
                  error={errors[`members.${i}.github`]}
                  defaultValue={i === 0 ? session.login : undefined}
                  autoComplete="off"
                />
              </div>
            </div>
          ))}
          <FieldError message={errors.members} />
          {memberIds.length < MAX_MEMBERS && (
            <button
              type="button"
              onClick={() => setMemberIds((ids) => [...ids, nextId.current++])}
              className="w-full rounded-xl border border-dashed border-line-strong py-3 text-sm text-muted transition-colors hover:border-lilac/60 hover:text-fg"
            >
              + Add member ({memberIds.length}/{MAX_MEMBERS})
            </button>
          )}
        </div>
      </Fieldset>

      <div className="space-y-6 border-t border-line pt-8">
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted">
          <input type="checkbox" name="consent" className="mt-0.5 size-4 shrink-0 accent-[var(--color-lilac)]" aria-invalid={!!errors.consent} />
          <span>
            I confirm this is my team&rsquo;s work, everyone listed agrees to submit it, and Arc&rsquo;s Principal
            Engineers may be invited to the repository to review it.
          </span>
        </label>
        <FieldError message={errors.consent} />
        <button
          type="submit"
          disabled={pending || repos.length === 0}
          className="btn btn-primary w-full px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Submitting…" : "Submit project"}
        </button>
      </div>
      </form>
    </>
  );
}

function Account({ session }: { session: Props["session"] }) {
  return (
    <div className="card flex flex-wrap items-center justify-between gap-4 px-4 py-3">
      <div className="flex items-center gap-3">
        {session.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={session.avatarUrl} alt="" className="size-8 rounded-full" />
        ) : (
          <span className="size-8 rounded-full bg-lilac" />
        )}
        <p className="text-sm text-muted">
          Signed in as <span className="font-mono text-fg">@{session.login}</span>
        </p>
      </div>
      <button
        type="submit"
        form="logout"
        className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline"
      >
        Switch account
      </button>
    </div>
  );
}

function LogoutForm() {
  return <form id="logout" action="/api/github/logout" method="post" className="hidden" />;
}

function Fieldset({ legend, step, children }: { legend: string; step?: string; children: React.ReactNode }) {
  return (
    <fieldset className="min-w-0 space-y-5">
      <legend className="mb-4">
        {step && <span className="eyebrow mb-2 block text-[0.68rem]">{step}</span>}
        <span className="text-xl font-semibold tracking-tight">{legend}</span>
      </legend>
      {children}
    </fieldset>
  );
}

type FieldProps = {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  multiline?: boolean;
  rows?: number;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name">;

function Field({ label, name, error, hint, optional, multiline, rows, ...rest }: FieldProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const common = { id, name, "aria-invalid": !!error, "aria-describedby": describedBy, className: "field" };
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm font-medium">
        {label}
        {optional && <span className="font-mono text-xs font-normal text-faint">Optional</span>}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="-mt-0.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {multiline ? (
        <textarea {...common} rows={rows} defaultValue={rest.defaultValue as string | undefined} className="field resize-y" />
      ) : (
        <input {...rest} {...common} />
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

function FieldError({ message, id }: { message?: string; id?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-error">
      {message}
    </p>
  );
}

function Success({
  state,
  onAgain,
  ref,
}: {
  state: Extract<SubmitState, { status: "success" }>;
  onAgain: () => void;
  ref: React.Ref<HTMLElement>;
}) {
  const { result, projectName } = state;
  const label = { invited: "Invited", "has-access": "Has access", failed: "Failed" } as const;
  return (
    <section ref={ref} tabIndex={-1} role="status" className="card border-lilac/40 p-6 outline-none sm:p-8">
      <p className="eyebrow text-ok">{result.resubmission ? "Updated" : "Submitted"}</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        {projectName} has been submitted
      </h2>
      <p className="mt-3 leading-relaxed text-muted">
        We recorded commit{" "}
        <a href={`${result.repoUrl}/tree/${result.commitSha}`} className="font-mono text-fg underline underline-offset-4">
          {result.commitSha.slice(0, 7)}
        </a>{" "}
        on <span className="font-mono text-fg">{result.branch}</span>. Keep pushing until the deadline and submit again to update
        it.
      </p>
      <div className="mt-6 rounded-xl border border-line bg-bg p-4">
        <p className="eyebrow text-[0.68rem]">Arc reviewer access</p>
        <ul className="mt-3 space-y-2">
          {result.reviewers.map((r) => (
            <li key={r.login} className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-sm">@{r.login}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-xs ${
                  r.status === "failed" ? "bg-error/15 text-error" : "bg-ok/15 text-ok"
                }`}
              >
                {label[r.status]}
              </span>
            </li>
          ))}
        </ul>
        {result.reviewers.some((r) => r.status === "failed") && (
          <p className="mt-4 text-sm text-muted">
            Some invites failed. Your submission is saved, but please add them as collaborators on GitHub manually or tell
            an organiser.
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={onAgain}
        className="btn btn-secondary mt-6"
      >
        Edit and resubmit
      </button>
    </section>
  );
}
