# CCI Human in the Loop 2026

Event site and project submission portal for the CCI Human in the Loop hackathon with Arc, 10-11 December 2026 at the UAL Creative Computing Institute.

- `/` has everything participants need: the challenge, prizes, schedule, eligibility, how to submit, venue and FAQ.
- `/submit` is the submission form.

All event copy lives in [`src/content/event.ts`](src/content/event.ts).
Edit that file to change what the site says.

## How submissions work

Most teams will keep their code in a private repo, and Arc's Principal Engineers need to read it.
The site uses a GitHub App so this happens automatically and safely:

1. A team member installs the app on only their hackathon repo, and signs in with GitHub.
2. The site lists the repos that person can access **and** has installed the app on. That list is the authorisation check, so nobody can submit someone else's repo.
3. On submit, the app invites every username in `ARC_REVIEWERS` as a collaborator on that repo.
4. It records the head commit of the default branch at submission time.
5. It files the submission as an issue in the private `SUBMISSIONS_REPO`, labelled `submission`. Resubmitting updates the same issue and adds a comment with the new commit.

Submissions are rejected server-side after `SUBMISSION_DEADLINE`.

On personal (non-organisation) repos GitHub only supports one collaborator role, so reviewers get write access there.
Teams can uninstall the app after judging; that does not remove the reviewers.

## Setup

```bash
pnpm install
cp .env.example .env.local
```

### 1. Create the GitHub App

```bash
pnpm github-app:create --site https://your-deployed-site.example
```

Add `--org <github-org>` to create it under an organisation instead of your personal account.
The script opens a local page, sends you to GitHub to confirm, and writes the app credentials into `.env.local`.

### 2. Create the submissions repo

Create a **private** repo (for example `t1anzn/humanintheloop-submissions`), install the app on it, and set `SUBMISSIONS_REPO`.

### 3. Fill in the rest of `.env.local`

- `ARC_REVIEWERS`: comma-separated GitHub usernames of the Arc engineers.
- `SUBMISSION_DEADLINE`: ISO 8601 time, for example `2026-12-11T14:00:00Z`.
- `SESSION_SECRET`: output of `openssl rand -base64 32`.
- `SITE_URL`: the public URL, used for the OAuth redirect.

### 4. Deploy

Any Node host that runs Next.js works.
On Vercel, import the repo and copy every variable from `.env.local` into the project settings.
The private key can be pasted as-is or with `\n` escapes.

## Local development

```bash
pnpm dev
```

Without app credentials, set `GITHUB_FAKE=1` in `.env.local` to click through the whole submission flow against an in-memory fake.
The fake is ignored in production builds.

```bash
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```
