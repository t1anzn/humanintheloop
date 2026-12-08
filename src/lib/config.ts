import "server-only";
import { z } from "zod";

const list = z
  .string()
  .default("")
  .transform((s) =>
    s
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
  );

const schema = z.object({
  SITE_URL: z.string().url().default("http://localhost:3000"),
  SUBMISSION_DEADLINE: z.string().datetime({ offset: true }).default("2026-12-11T14:00:00Z"),
  ARC_REVIEWERS: list,
  SUBMISSIONS_REPO: z
    .string()
    .regex(/^[\w.-]+\/[\w.-]+$/, "must be owner/name")
    .optional(),
  GITHUB_APP_ID: z.string().optional(),
  GITHUB_APP_SLUG: z.string().optional(),
  GITHUB_APP_CLIENT_ID: z.string().optional(),
  GITHUB_APP_CLIENT_SECRET: z.string().optional(),
  GITHUB_APP_PRIVATE_KEY: z.string().optional(),
  SESSION_SECRET: z.string().min(32).optional(),
  GITHUB_FAKE: z.string().optional(),
});

const env = schema.parse(process.env);

export type GitHubAppConfig = {
  appId: string;
  slug: string;
  clientId: string;
  clientSecret: string;
  privateKey: string;
};

function githubApp(): GitHubAppConfig | null {
  const { GITHUB_APP_ID, GITHUB_APP_SLUG, GITHUB_APP_CLIENT_ID, GITHUB_APP_CLIENT_SECRET, GITHUB_APP_PRIVATE_KEY } = env;
  if (!GITHUB_APP_ID || !GITHUB_APP_SLUG || !GITHUB_APP_CLIENT_ID || !GITHUB_APP_CLIENT_SECRET || !GITHUB_APP_PRIVATE_KEY) {
    return null;
  }
  return {
    appId: GITHUB_APP_ID,
    slug: GITHUB_APP_SLUG,
    clientId: GITHUB_APP_CLIENT_ID,
    clientSecret: GITHUB_APP_CLIENT_SECRET,
    // Hosting dashboards often store multi-line keys with literal \n.
    privateKey: GITHUB_APP_PRIVATE_KEY.replace(/\\n/g, "\n"),
  };
}

const fake = env.GITHUB_FAKE === "1" && process.env.NODE_ENV !== "production";

export const config = {
  siteUrl: env.SITE_URL.replace(/\/$/, ""),
  deadline: new Date(env.SUBMISSION_DEADLINE),
  reviewers: env.ARC_REVIEWERS,
  submissionsRepo: env.SUBMISSIONS_REPO ?? null,
  githubApp: githubApp(),
  sessionSecret: env.SESSION_SECRET ?? (fake ? "local-fake-session-secret-not-for-production" : null),
  fake,
};

/** Everything the submission flow needs, or the list of what is missing. */
export function submissionReadiness(): { ready: true } | { ready: false; missing: string[] } {
  if (config.fake) return { ready: true };
  const missing: string[] = [];
  if (!config.githubApp) missing.push("GitHub App credentials");
  if (!config.sessionSecret) missing.push("SESSION_SECRET");
  if (!config.submissionsRepo) missing.push("SUBMISSIONS_REPO");
  if (config.reviewers.length === 0) missing.push("ARC_REVIEWERS");
  return missing.length ? { ready: false, missing } : { ready: true };
}
