import { z } from "zod";

export const MAX_MEMBERS = 5;

const optionalUrl = z
  .string()
  .trim()
  .transform((s) => s || undefined)
  .pipe(z.string().url("Must be a full URL starting with https://").optional());

/**
 * Accepts the ways people paste a GitHub repo link and reduces it to "owner/name":
 * with or without https:// and www, a trailing slash or .git, or a deeper path like /tree/main.
 */
export function parseRepoUrl(input: string): string | null {
  const m = /^(?:https?:\/\/)?(?:www\.)?github\.com\/([a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38})\/([\w.-]+?)(?:\.git)?(?:[/?#].*)?$/i.exec(
    input.trim(),
  );
  if (!m || m[2] === "." || m[2] === "..") return null;
  return `${m[1]}/${m[2]}`;
}

/** Accepts a LinkedIn profile link with or without https:// and www, and returns it as a full https URL. */
export function parseLinkedInUrl(input: string): string | null {
  const m = /^(?:https?:\/\/)?(?:[a-z]{2,3}\.)?(?:www\.)?linkedin\.com\/(in|pub)\/([^/?#\s]+)\/?(?:[?#].*)?$/i.exec(input.trim());
  return m ? `https://www.linkedin.com/${m[1].toLowerCase()}/${m[2]}` : null;
}

const member = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email"),
  github: z
    .string()
    .trim()
    .transform((s) => s.replace(/^@/, ""))
    .pipe(z.string().regex(/^$|^[a-zA-Z\d](?:[a-zA-Z\d]|-(?=[a-zA-Z\d])){0,38}$/, "Not a valid GitHub username"))
    .transform((s) => s || undefined),
  linkedin: z
    .string()
    .trim()
    .transform((s, ctx) => {
      if (!s) return undefined;
      const url = parseLinkedInUrl(s);
      if (!url) {
        ctx.addIssue({ code: "custom", message: "Use a profile link like linkedin.com/in/your-name" });
        return z.NEVER;
      }
      return url;
    }),
});

export const submissionSchema = z.object({
  repo: z
    .string()
    .trim()
    .min(1, "Paste your GitHub repo link")
    .transform((s, ctx) => {
      const repo = parseRepoUrl(s);
      if (!repo) {
        ctx.addIssue({ code: "custom", message: "Use a GitHub repo link like https://github.com/your-team/your-repo" });
        return z.NEVER;
      }
      return repo;
    }),
  teamName: z.string().trim().min(1, "Team name is required").max(80),
  projectName: z.string().trim().min(1, "Project name is required").max(100),
  summary: z.string().trim().min(1, "Add a one line summary").max(200),
  description: z.string().trim().min(20, "Tell us a bit more (at least 20 characters)").max(5000),
  responsibleAi: z.string().trim().min(20, "Tell us a bit more (at least 20 characters)").max(3000),
  slidesUrl: optionalUrl,
  demoUrl: z
    .string()
    .trim()
    .min(1, "Add a link to your demo video or presentation")
    .pipe(z.string().url("Must be a full URL starting with https://")),
  members: z.array(member).min(1, "Add at least one team member").max(MAX_MEMBERS),
  consent: z.literal(true, { error: "Please confirm before submitting" }),
});

export type Submission = z.infer<typeof submissionSchema>;

export type FieldErrors = Record<string, string>;

/** Parses the flat FormData the form posts (members.0.name, ...) into a Submission. */
export function parseSubmission(form: FormData): { ok: true; data: Submission } | { ok: false; errors: FieldErrors } {
  const members: Record<string, string>[] = [];
  for (const [k, v] of form.entries()) {
    const m = /^members\.(\d+)\.(name|email|github|linkedin)$/.exec(k);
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
    members: Array.from(members, (m) => ({
      name: m?.name ?? "",
      email: m?.email ?? "",
      github: m?.github ?? "",
      linkedin: m?.linkedin ?? "",
    })),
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

export const repoUrl = (repo: string) => `https://github.com/${repo}`;

export const repoMarker = (repo: string) => `<!-- hitl-repo: ${repo.toLowerCase()} -->`;

export function findMarkedRepo(body: string | null | undefined): string | null {
  return /<!-- hitl-repo: ([\w.-]+\/[\w.-]+) -->/.exec(body ?? "")?.[1] ?? null;
}

export type SubmissionRecord = {
  submission: Submission;
  submittedAt: Date;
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
export function renderIssueBody(r: SubmissionRecord, reviewers: string[]): string {
  const s = r.submission;
  const members = s.members
    .map((m) => `| ${esc(m.name)} | ${esc(m.email)} | ${m.github ? `@${m.github}` : ""} | ${m.linkedin ?? ""} |`)
    .join("\n");
  return [
    repoMarker(s.repo),
    `## ${esc(s.projectName)}`,
    `**Team:** ${esc(s.teamName)}  `,
    `**Summary:** ${esc(s.summary)}`,
    "",
    `**Demo video or presentation:** ${s.demoUrl}  `,
    `**Repository:** ${repoUrl(s.repo)}  `,
    s.slidesUrl ? `**Slides:** ${s.slidesUrl}  ` : null,
    `**Submitted at:** ${r.submittedAt.toISOString()}`,
    "",
    "### Team",
    "| Name | Email | GitHub | LinkedIn |",
    "| --- | --- | --- | --- |",
    members,
    "",
    "### What we built",
    quote(s.description),
    "",
    "### Responsible AI",
    quote(s.responsibleAi),
    reviewers.length ? "" : null,
    reviewers.length
      ? `_The team confirmed that, if the repo is private, they added ${reviewers.map((r) => `\`${r}\``).join(", ")} as collaborators._`
      : null,
  ]
    .filter((l) => l !== null)
    .join("\n");
}
