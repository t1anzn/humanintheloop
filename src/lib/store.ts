import "server-only";
import { Octokit, RequestError } from "octokit";
import { config } from "./config";
import { findMarkedRepo, issueTitle, renderIssueBody, type SubmissionRecord } from "./submission";

/** Where submissions are kept. Returns true when the record replaced an earlier one for the same repo. */
interface SubmissionStore {
  save(record: SubmissionRecord): Promise<{ resubmission: boolean }>;
}

const SUBMISSION_LABEL = "submission";

/**
 * Files each submission as an issue in the private SUBMISSIONS_REPO, keyed by the team's repo.
 * Needs only a token that can read and write issues on that one repo.
 */
class GitHubIssueStore implements SubmissionStore {
  private octokit: Octokit;
  private owner: string;
  private repo: string;

  constructor(token: string, submissionsRepo: string) {
    this.octokit = new Octokit({ auth: token });
    [this.owner, this.repo] = submissionsRepo.split("/");
  }

  async save(record: SubmissionRecord) {
    const { octokit, owner, repo } = this;
    try {
      await octokit.rest.issues.createLabel({ owner, repo, name: SUBMISSION_LABEL, color: "ac80ed" });
    } catch (e) {
      // 422: the label already exists.
      if (!(e instanceof RequestError && e.status === 422)) throw e;
    }

    const issues = await octokit.paginate(octokit.rest.issues.listForRepo, {
      owner,
      repo,
      labels: SUBMISSION_LABEL,
      state: "all",
      per_page: 100,
    });
    const key = record.submission.repo.toLowerCase();
    const existing = issues.find((i) => findMarkedRepo(i.body) === key);
    const title = issueTitle(record.submission);
    const body = renderIssueBody(record, config.reviewers);

    if (existing) {
      // GitHub keeps the edit history, so the earlier version is still there if an organiser needs it.
      await octokit.rest.issues.update({ owner, repo, issue_number: existing.number, title, body, state: "open" });
      await octokit.rest.issues.createComment({
        owner,
        repo,
        issue_number: existing.number,
        body: `Resubmitted at ${record.submittedAt.toISOString()}.`,
      });
      return { resubmission: true };
    }
    await octokit.rest.issues.create({ owner, repo, title, body, labels: [SUBMISSION_LABEL] });
    return { resubmission: false };
  }
}

/** Local development stand-in so the form can be tried without a token. */
class FakeStore implements SubmissionStore {
  private records = ((globalThis as { __hitlFake?: Map<string, SubmissionRecord> }).__hitlFake ??= new Map());

  async save(record: SubmissionRecord) {
    const key = record.submission.repo.toLowerCase();
    const resubmission = this.records.has(key);
    this.records.set(key, record);
    return { resubmission };
  }
}

let store: SubmissionStore | null = null;

export function submissions(): SubmissionStore {
  if (store) return store;
  if (config.fake) return (store = new FakeStore());
  if (!config.githubToken || !config.submissionsRepo) throw new Error("Submission store is not configured");
  return (store = new GitHubIssueStore(config.githubToken, config.submissionsRepo));
}
