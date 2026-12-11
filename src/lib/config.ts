import "server-only";
import { z } from "zod";

const list = z
  .string()
  .default("")
  .transform((s) =>
    s
      .split(",")
      .map((x) => x.trim().replace(/^@/, ""))
      .filter(Boolean),
  );

const schema = z.object({
  SUBMISSION_DEADLINE: z.string().datetime({ offset: true }).default("2026-12-11T17:00:00Z"),
  ARC_REVIEWERS: list.default(["smitharc", "lindima", "zccajgb"]),
  SUBMISSIONS_REPO: z
    .string()
    .regex(/^[\w.-]+\/[\w.-]+$/, "must be owner/name")
    .optional(),
  GITHUB_TOKEN: z.string().optional(),
  GITHUB_FAKE: z.string().optional(),
});

const env = schema.parse(process.env);

const fake = env.GITHUB_FAKE === "1" && process.env.NODE_ENV !== "production";

export const config = {
  deadline: new Date(env.SUBMISSION_DEADLINE),
  /** GitHub usernames teams are asked to add as collaborators on private repos. */
  reviewers: env.ARC_REVIEWERS,
  submissionsRepo: env.SUBMISSIONS_REPO ?? null,
  githubToken: env.GITHUB_TOKEN ?? null,
  fake,
};

/** Everything the submission flow needs, or the list of what is missing. */
export function submissionReadiness(): { ready: true } | { ready: false; missing: string[] } {
  if (config.fake) return { ready: true };
  const missing: string[] = [];
  if (!config.githubToken) missing.push("GITHUB_TOKEN");
  if (!config.submissionsRepo) missing.push("SUBMISSIONS_REPO");
  return missing.length ? { ready: false, missing } : { ready: true };
}
