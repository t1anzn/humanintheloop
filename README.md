# CCI Human in the Loop 2026

Event site and project submission portal for the CCI Human in the Loop hackathon with Arc, 10-11 December 2026 at the UAL Creative Computing Institute.

- `/` has everything participants need: the challenge, prizes, schedule, eligibility, how to submit, venue and FAQ.
- `/submit` is the submission form.

All event copy lives in [`src/content/event.ts`](src/content/event.ts).
Edit that file to change what the site says.

## How submissions work

1. A team pastes the link to their GitHub repo into the form at `/submit`, along with their project details.
2. If the repo is private, the form asks them to add the GitHub usernames in `ARC_REVIEWERS` as collaborators themselves.
3. The site files the submission as an issue in the private `SUBMISSIONS_REPO`, labelled `submission`.
4. Resubmitting with the same repo link updates that issue and adds a comment. GitHub keeps the edit history of the earlier version.

Submissions are rejected server-side after `SUBMISSION_DEADLINE`.
The form has no sign-in, so a hidden honeypot field filters out simple bots.

## Setup

```bash
pnpm install
cp .env.example .env.local
```

### 1. Create the submissions repo

Create a **private** repo, for example `t1anzn/humanintheloop-submissions`, and set `SUBMISSIONS_REPO` to it.

### 2. Create a token

Create a [fine-grained personal access token](https://github.com/settings/personal-access-tokens/new) with:

- **Repository access:** only the submissions repo.
- **Permissions:** Issues, read and write.

Set it as `GITHUB_TOKEN`.

### 3. Fill in the rest of `.env.local`

- `ARC_REVIEWERS`: comma-separated GitHub usernames of the Arc engineers, shown to teams on the form. Defaults to Arc's judges: `smitharc,lindima,zccajgb`.
- `SUBMISSION_DEADLINE`: ISO 8601 time, for example `2026-12-11T16:00:00Z`.

### 4. Deploy

Any Node host that runs Next.js works.
On Vercel, import the repo and copy every variable from `.env.local` into the project settings.

## Local development

```bash
pnpm dev
```

Without a token, set `GITHUB_FAKE=1` in `.env.local` to try the submission form against an in-memory store.
The fake is ignored in production builds.

```bash
pnpm test
pnpm lint
pnpm typecheck
pnpm build
```
