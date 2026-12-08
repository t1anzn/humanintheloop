import { z } from "zod";

export const MAX_MEMBERS = 5;

const optionalUrl = z
  .string()
  .trim()
  .transform((s) => s || undefined)
  .pipe(z.string().url("Must be a full URL starting with https://").optional());

const member = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email"),
  github: z
    .string()
    .trim()
    .transform((s) => s.replace(/^@/, ""))
    .pipe(z.string().regex(/^$|^[a-zA-Z\d](?:[a-zA-Z\d]|-(?=[a-zA-Z\d])){0,38}$/, "Not a valid GitHub username"))
    .transform((s) => s || undefined),
});

export const submissionSchema = z.object({
  repo: z.string().regex(/^[\w.-]+\/[\w.-]+$/, "Choose a repository"),
  teamName: z.string().trim().min(1, "Team name is required").max(80),
  projectName: z.string().trim().min(1, "Project name is required").max(100),
  summary: z.string().trim().min(1, "Add a one line summary").max(200),
  description: z.string().trim().min(20, "Tell us a bit more (at least 20 characters)").max(5000),
  responsibleAi: z.string().trim().min(20, "Tell us a bit more (at least 20 characters)").max(3000),
  slidesUrl: optionalUrl,
  demoUrl: optionalUrl,
  members: z.array(member).min(1, "Add at least one team member").max(MAX_MEMBERS),
  consent: z.literal(true, { error: "Please confirm before submitting" }),
});

export type Submission = z.infer<typeof submissionSchema>;

export type FieldErrors = Record<string, string>;

/** Parses the flat FormData the form posts (members.0.name, ...) into a Submission. */
export function parseSubmission(form: FormData): { ok: true; data: Submission } | { ok: false; errors: FieldErrors } {
  const members: Record<string, string>[] = [];
  for (const [k, v] of form.entries()) {
    const m = /^members\.(\d+)\.(name|email|github)$/.exec(k);
    if (!m || typeof v !== "string") continue;
    const i = Number(m[1]);
    if (i >= MAX_MEMBERS) continue;
    (members[i] ??= {})[m[2]] = v;
  }
  const str = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : "";
  };
  const result = submissionSchema.safeParse({
    repo: str("repo"),
    teamName: str("teamName"),
    projectName: str("projectName"),
    summary: str("summary"),
    description: str("description"),
    responsibleAi: str("responsibleAi"),
    slidesUrl: str("slidesUrl"),
    demoUrl: str("demoUrl"),
    // Rows are posted with contiguous indices, so error paths line up with what the user sees.
    members: Array.from(members, (m) => ({ name: m?.name ?? "", email: m?.email ?? "", github: m?.github ?? "" })),
    consent: form.get("consent") === "on",
  });
  if (result.success) return { ok: true, data: result.data };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const path = issue.path.join(".");
    errors[path] ??= issue.message;
  }
  return { ok: false, errors };
}

export function isOpen(deadline: Date, now = new Date()): boolean {
  return now.getTime() < deadline.getTime();
}

export const repoMarker = (repo: string) => `<!-- hitl-repo: ${repo.toLowerCase()} -->`;

export function findMarkedRepo(body: string | null | undefined): string | null {
  return /<!-- hitl-repo: ([\w.-]+\/[\w.-]+) -->/.exec(body ?? "")?.[1] ?? null;
}

export type ReviewerResult = { login: string; status: "invited" | "has-access" | "failed"; message?: string };

export type SubmissionRecord = {
  submission: Submission;
  submittedBy: string;
  repoUrl: string;
  isPrivate: boolean;
  branch: string;
  commitSha: string;
  submittedAt: Date;
  reviewers: ReviewerResult[];
};

const esc = (s: string) => s.replace(/[<>]/g, (c) => (c === "<" ? "&lt;" : "&gt;"));
const quote = (s: string) =>
  esc(s)
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n");

export function issueTitle(s: Submission): string {
  return `${s.teamName}: ${s.projectName} (${s.repo})`;
}

/** Renders the GitHub issue body organisers read. Kept stable so resubmissions overwrite cleanly. */
export function renderIssueBody(r: SubmissionRecord): string {
  const s = r.submission;
  const shortSha = r.commitSha.slice(0, 7);
  const members = s.members
    .map((m) => `| ${esc(m.name)} | ${esc(m.email)} | ${m.github ? `@${m.github}` : ""} |`)
    .join("\n");
  const reviewers = r.reviewers
    .map((x) => `- \`${x.login}\`: ${x.status}${x.message ? ` (${esc(x.message)})` : ""}`)
    .join("\n");
  return [
    repoMarker(s.repo),
    `## ${esc(s.projectName)}`,
    `**Team:** ${esc(s.teamName)}  `,
    `**Summary:** ${esc(s.summary)}`,
    "",
    `**Repository:** ${r.repoUrl} (${r.isPrivate ? "private" : "public"})  `,
    `**Submitted commit:** [\`${shortSha}\`](${r.repoUrl}/tree/${r.commitSha}) on \`${esc(r.branch)}\`  `,
    `**Submitted by:** @${r.submittedBy} at ${r.submittedAt.toISOString()}`,
    s.slidesUrl ? `**Slides:** ${s.slidesUrl}  ` : null,
    s.demoUrl ? `**Demo:** ${s.demoUrl}` : null,
    "",
    "### Team",
    "| Name | Email | GitHub |",
    "| --- | --- | --- |",
    members,
    "",
    "### What we built",
    quote(s.description),
    "",
    "### Responsible AI",
    quote(s.responsibleAi),
    "",
    "### Arc reviewer access",
    reviewers || "_No reviewers configured._",
  ]
    .filter((l) => l !== null)
    .join("\n");
}
