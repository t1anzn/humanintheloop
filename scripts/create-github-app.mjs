#!/usr/bin/env node
// Creates the submissions GitHub App from a manifest and writes its credentials to .env.local.
//
//   pnpm github-app:create --site https://hitl.example.com [--org my-org]
//
// Opens a local page that hands the manifest to GitHub. You review and click "Create GitHub App",
// GitHub redirects back here, and the script exchanges the one-time code for the app's credentials.

import { createServer } from "node:http";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: {
    site: { type: "string" },
    org: { type: "string" },
    name: { type: "string", default: "CCI HITL 2026 Submissions" },
    port: { type: "string", default: "3999" },
  },
});

if (!values.site) {
  console.error("Usage: pnpm github-app:create --site https://your-site.example [--org github-org]");
  process.exit(1);
}

const site = values.site.replace(/\/$/, "");
const port = Number(values.port);
const local = `http://localhost:${port}`;
const state = randomBytes(16).toString("hex");

const manifest = {
  name: values.name,
  url: site,
  description: "Shares CCI Human in the Loop hackathon submissions with Arc's engineers.",
  public: true, // Students install it on their own accounts.
  redirect_url: `${local}/done`,
  callback_urls: [`${site}/api/github/callback`, "http://localhost:3000/api/github/callback"],
  request_oauth_on_install: true,
  hook_attributes: { url: `${site}/api/github/webhook`, active: false },
  default_permissions: {
    administration: "write", // invite Arc reviewers as collaborators
    contents: "read", // record the submitted commit
    metadata: "read",
    issues: "write", // file submissions in the organisers' repo
  },
  default_events: [],
};

const target = values.org
  ? `https://github.com/organizations/${values.org}/settings/apps/new?state=${state}`
  : `https://github.com/settings/apps/new?state=${state}`;

const page = `<!doctype html><meta charset="utf-8"><title>Create GitHub App</title>
<body style="font-family:system-ui;max-width:40rem;margin:4rem auto;padding:0 1rem">
<h1>Create the submissions GitHub App</h1>
<p>This sends the app manifest to GitHub. Review it there, then click <b>Create GitHub App</b>.</p>
<form method="post" action="${target}">
<input type="hidden" name="manifest" value='${JSON.stringify(manifest).replace(/'/g, "&#39;")}'>
<button style="font-size:1.1rem;padding:.6rem 1.2rem">Continue to GitHub</button>
</form></body>`;

function upsertEnv(vars) {
  const path = ".env.local";
  let text = existsSync(path) ? readFileSync(path, "utf8") : "";
  for (const [k, v] of Object.entries(vars)) {
    const line = `${k}=${JSON.stringify(v)}`;
    const re = new RegExp(`^${k}=.*$`, "m");
    text = re.test(text) ? text.replace(re, line) : `${text}${text && !text.endsWith("\n") ? "\n" : ""}${line}\n`;
  }
  writeFileSync(path, text, { mode: 0o600 });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", local);
  if (url.pathname === "/") {
    res.writeHead(200, { "content-type": "text/html" }).end(page);
    return;
  }
  if (url.pathname !== "/done") {
    res.writeHead(404).end();
    return;
  }
  if (url.searchParams.get("state") !== state) {
    res.writeHead(400).end("State mismatch. Start again.");
    return;
  }
  const code = url.searchParams.get("code");
  const r = await fetch(`https://api.github.com/app-manifests/${code}/conversions`, {
    method: "POST",
    headers: { accept: "application/vnd.github+json" },
  });
  if (!r.ok) {
    res.writeHead(500).end(`GitHub returned ${r.status}: ${await r.text()}`);
    server.close();
    process.exitCode = 1;
    return;
  }
  const app = await r.json();
  upsertEnv({
    GITHUB_APP_ID: String(app.id),
    GITHUB_APP_SLUG: app.slug,
    GITHUB_APP_CLIENT_ID: app.client_id,
    GITHUB_APP_CLIENT_SECRET: app.client_secret,
    GITHUB_APP_PRIVATE_KEY: app.pem,
  });
  res
    .writeHead(200, { "content-type": "text/html" })
    .end(`<body style="font-family:system-ui;margin:4rem auto;max-width:40rem">
<h1>Created ${app.name}</h1><p>Credentials were written to <code>.env.local</code>. You can close this tab.</p>
<p>Next: install it on your submissions repo at <a href="${app.html_url}/installations/new">${app.html_url}/installations/new</a>.</p></body>`);
  console.log(`\nCreated ${app.html_url}`);
  console.log("Credentials written to .env.local. Copy them to your host's environment variables.");
  console.log(`Install it on the submissions repo: ${app.html_url}/installations/new\n`);
  server.close();
});

server.listen(port, () => console.log(`Open ${local} to create the GitHub App.`));
