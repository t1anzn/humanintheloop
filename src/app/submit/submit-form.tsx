"use client";

import { useActionState, useEffect, useId, useRef, useState, startTransition } from "react";
import { MAX_MEMBERS } from "@/lib/submission";
import { submitProject, type SubmitState } from "./actions";

export function SubmitForm({ reviewers }: { reviewers: string[] }) {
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
      {state.status === "error" && (
        <div role="alert" className="rounded-xl border border-error/40 bg-error/10 px-4 py-3 text-sm font-medium text-error">
          {state.message}
        </div>
      )}

      <Fieldset legend="Your repository">
        <Field
          label="GitHub repo link"
          name="repo"
          type="url"
          inputMode="url"
          placeholder="https://github.com/your-team/your-repo"
          error={errors.repo}
          autoComplete="off"
          spellCheck={false}
        />
        <ReviewerAccess reviewers={reviewers} />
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
        <Field
          label="Demo video or presentation link"
          hint="Up to 4 minutes: the problem, your approach, your results and its limitations, with your project working if you can, so judges can see it without installing anything. Share a video on YouTube (unlisted is fine), Loom or Google Drive, or slides on Google Slides, Canva or Google Drive, and make sure anyone with the link can open it."
          name="demoUrl"
          type="url"
          inputMode="url"
          placeholder="https://"
          error={errors.demoUrl}
          autoComplete="off"
        />
        <Field label="Extra slides link" hint="Only if your slides aren't already in the link above." optional name="slidesUrl" type="url" inputMode="url" placeholder="https://" error={errors.slidesUrl} autoComplete="off" />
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
              <div className="grid gap-4 sm:grid-cols-2">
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
                  placeholder="username"
                  error={errors[`members.${i}.github`]}
                  autoComplete="off"
                  spellCheck={false}
                />
                <Field
                  label="LinkedIn"
                  optional
                  name={`members.${i}.linkedin`}
                  type="url"
                  inputMode="url"
                  placeholder="linkedin.com/in/your-name"
                  error={errors[`members.${i}.linkedin`]}
                  autoComplete="off"
                  spellCheck={false}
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

      {/* Honeypot for bots. Hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="space-y-6 border-t border-line pt-8">
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted">
          <input type="checkbox" name="consent" className="mt-0.5 size-4 shrink-0 accent-[var(--color-lilac)]" aria-invalid={!!errors.consent} />
          <span>
            I confirm this is my team&rsquo;s work, everyone listed agrees to submit it, and Arc&rsquo;s Principal
            Engineers can read the repository.
          </span>
        </label>
        <FieldError message={errors.consent} />
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary w-full px-6 py-2.5 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {pending ? "Submitting…" : "Submit project"}
        </button>
      </div>
      </form>
    </>
  );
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

function ReviewerAccess({ reviewers }: { reviewers: string[] }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <p className="text-sm font-medium">Private repo? Give Arc access</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        {reviewers.length ? (
          <>
            In your repo on GitHub, open <span className="text-fg">Settings → Collaborators</span> and add{" "}
            {reviewers.map((r, i) => (
              <span key={r}>
                <span className="font-mono whitespace-nowrap text-fg">@{r}</span>
                {i < reviewers.length - 2 ? ", " : i === reviewers.length - 2 ? " and " : ""}
              </span>
            ))}
            . Public repos need nothing extra.
          </>
        ) : (
          <>
            Add Arc&rsquo;s Principal Engineers as collaborators under <span className="text-fg">Settings → Collaborators</span>. An
            organiser will share their GitHub usernames at kickoff. Public repos need nothing extra.
          </>
        )}
      </p>
    </div>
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
  return (
    <section ref={ref} tabIndex={-1} role="status" className="card border-lilac/40 p-6 outline-none sm:p-8">
      <p className="eyebrow text-ok">{state.resubmission ? "Updated" : "Submitted"}</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
        {state.projectName} has been {state.resubmission ? "updated" : "submitted"}
      </h2>
      <p className="mt-3 leading-relaxed text-muted">
        We have your entry for{" "}
        {state.repoUrl ? (
          <a href={state.repoUrl} className="font-mono break-words text-fg underline underline-offset-4">
            {state.repoUrl.replace("https://", "")}
          </a>
        ) : (
          "your repo"
        )}
        . Keep pushing until the deadline; submit again with the same repo link to update your entry.
      </p>
      <button type="button" onClick={onAgain} className="btn btn-secondary mt-6">
        Edit and resubmit
      </button>
    </section>
  );
}
