import "server-only";
import { App, Octokit, RequestError } from "octokit";
import { config, type GitHubAppConfig } from "./config";
import type { Session } from "./session";
import {
  findMarkedRepo,
  issueTitle,
  renderIssueBody,
  type ReviewerResult,
  type Submission,
  type SubmissionRecord,
} from "./submission";

export type EligibleRepo = { fullName: string; isPrivate: boolean; installationId: number };

export type SubmitResult = {
  repoUrl: string;
  commitSha: string;
  branch: string;
  reviewers: ReviewerResult[];
  resubmission: boolean;
};

export class SubmissionError extends Error {}

interface Backend {
  installUrl(state: string): string;
  signInUrl(state: string): string;
  exchangeCode(code: string): Promise<Session>;
  listEligibleRepos(session: Session): Promise<EligibleRepo[]>;
  submit(session: Session, submission: Submission): Promise<SubmitResult>;
}

const SUBMISSION_LABEL = "submission";
const callbackUrl = () => `${config.siteUrl}/api/github/callback`;

class GitHubAppBackend implements Backend {
  private app: App;

  constructor(private cfg: GitHubAppConfig) {
    this.app = new App({
      appId: cfg.appId,
      privateKey: cfg.privateKey,
      oauth: { clientId: cfg.clientId, clientSecret: cfg.clientSecret },
    });
  }

  installUrl(state: string) {
    return `https://github.com/apps/${this.cfg.slug}/installations/new?state=${encodeURIComponent(state)}`;
  }

  signInUrl(state: string) {
    const q = new URLSearchParams({ client_id: this.cfg.clientId, state, redirect_uri: callbackUrl() });
    return `https://github.com/login/oauth/authorize?${q}`;
  }

  async exchangeCode(code: string): Promise<Session> {
    const { authentication } = await this.app.oauth.createToken({ code, redirectUrl: callbackUrl() });
    const user = await new Octokit({ auth: authentication.token }).rest.users.getAuthenticated();
    return { login: user.data.login, avatarUrl: user.data.avatar_url, token: authentication.token };
  }

  /** Repos the signed-in user can access AND has installed the app on. This is the authorisation check. */
  async listEligibleRepos(session: Session): Promise<EligibleRepo[]> {
    const user = new Octokit({ auth: session.token });
    const installations = await user.paginate(user.rest.apps.listInstallationsForAuthenticatedUser, { per_page: 100 });
    const repos: EligibleRepo[] = [];
    for (const inst of installations) {
      const list = await user.paginate(user.rest.apps.listInstallationReposForAuthenticatedUser, {
        installation_id: inst.id,
        per_page: 100,
      });
      for (const r of list) repos.push({ fullName: r.full_name, isPrivate: r.private, installationId: inst.id });
    }
    return repos.sort((a, b) => a.fullName.localeCompare(b.fullName));
  }

  async submit(session: Session, submission: Submission): Promise<SubmitResult> {
    const eligible = await this.listEligibleRepos(session);
    const match = eligible.find((r) => r.fullName.toLowerCase() === submission.repo.toLowerCase());
    if (!match) {
      throw new SubmissionError(
        `The app is not installed on ${submission.repo}, or your GitHub account cannot access it.`,
      );
    }
    const [owner, name] = match.fullName.split("/");
    const team = await this.app.getInstallationOctokit(match.installationId);
    const repo = (await team.rest.repos.get({ owner, repo: name })).data;
    const branch = (await team.rest.repos.getBranch({ owner, repo: name, branch: repo.default_branch })).data;

    const reviewers: ReviewerResult[] = [];
    for (const login of config.reviewers) {
      if (login.toLowerCase() === owner.toLowerCase()) {
        reviewers.push({ login, status: "has-access" });
        continue;
      }
      try {
        const res = await team.rest.repos.addCollaborator({ owner, repo: name, username: login, permission: "pull" });
        // 201: invitation sent. 204: already a collaborator or org member with access.
        reviewers.push({ login, status: res.status === 201 ? "invited" : "has-access" });
      } catch (e) {
        reviewers.push({ login, status: "failed", message: e instanceof RequestError ? e.message : String(e) });
      }
    }

    const record: SubmissionRecord = {
      submission: { ...submission, repo: match.fullName },
      submittedBy: session.login,
      repoUrl: repo.html_url,
      isPrivate: repo.private,
      branch: repo.default_branch,
      commitSha: branch.commit.sha,
      submittedAt: new Date(),
      reviewers,
    };
    const resubmission = await this.fileIssue(record);
    return { repoUrl: repo.html_url, commitSha: record.commitSha, branch: record.branch, reviewers, resubmission };
  }

  /** Creates or updates the organisers' issue for this repo. Returns true when it was an update. */
  private async fileIssue(record: SubmissionRecord): Promise<boolean> {
    const [owner, repo] = config.submissionsRepo!.split("/");
    const { data: installation } = await this.app.octokit.rest.apps.getRepoInstallation({ owner, repo });
    const org = await this.app.getInstallationOctokit(installation.id);

    try {
      await org.rest.issues.createLabel({ owner, repo, name: SUBMISSION_LABEL, color: "ac80ed" });
    } catch (e) {
      if (!(e instanceof RequestError && e.status === 422)) throw e;
    }

    const issues = await org.paginate(org.rest.issues.listForRepo, {
      owner,
      repo,
      labels: SUBMISSION_LABEL,
      state: "all",
      per_page: 100,
    });
    const key = record.submission.repo.toLowerCase();
    const existing = issues.find((i) => findMarkedRepo(i.body) === key);
    const title = issueTitle(record.submission);
    const body = renderIssueBody(record);

    if (existing) {
      await org.rest.issues.update({ owner, repo, issue_number: existing.number, title, body, state: "open" });
      await org.rest.issues.createComment({
        owner,
        repo,
        issue_number: existing.number,
        body: `Resubmitted by @${record.submittedBy} at commit \`${record.commitSha.slice(0, 7)}\`.`,
      });
      return true;
    }
    await org.rest.issues.create({ owner, repo, title, body, labels: [SUBMISSION_LABEL] });
    return false;
  }
}

/** Local development stand-in so the full flow can be clicked through without a real GitHub App. */
class FakeBackend implements Backend {
  private store = ((globalThis as { __hitlFake?: Map<string, SubmissionRecord> }).__hitlFake ??= new Map());

  installUrl(state: string) {
    return `/api/github/callback?code=fake&installation_id=1&setup_action=install&state=${encodeURIComponent(state)}`;
  }
  signInUrl(state: string) {
    return `/api/github/callback?code=fake&state=${encodeURIComponent(state)}`;
  }
  async exchangeCode(): Promise<Session> {
    return { login: "demo-student", avatarUrl: "", token: "fake" };
  }
  async listEligibleRepos(): Promise<EligibleRepo[]> {
    return [
      { fullName: "demo-student/hitl-decisive-moments", isPrivate: true, installationId: 1 },
      { fullName: "demo-student/ball-tracking-viz", isPrivate: false, installationId: 1 },
    ];
  }
  async submit(session: Session, submission: Submission): Promise<SubmitResult> {
    const repoUrl = `https://github.com/${submission.repo}`;
    const reviewers: ReviewerResult[] = (config.reviewers.length ? config.reviewers : ["arc-engineer"]).map((login) => ({
      login,
      status: "invited",
    }));
    const commitSha = crypto.randomUUID().replace(/-/g, "").padEnd(40, "0").slice(0, 40);
    const resubmission = this.store.has(submission.repo);
    this.store.set(submission.repo, {
      submission,
      submittedBy: session.login,
      repoUrl,
      isPrivate: true,
      branch: "main",
      commitSha,
      submittedAt: new Date(),
      reviewers,
    });
    return { repoUrl, commitSha, branch: "main", reviewers, resubmission };
  }
}

let backend: Backend | null = null;

export function github(): Backend {
  if (backend) return backend;
  if (config.fake) return (backend = new FakeBackend());
  if (!config.githubApp) throw new Error("GitHub App is not configured");
  return (backend = new GitHubAppBackend(config.githubApp));
}
