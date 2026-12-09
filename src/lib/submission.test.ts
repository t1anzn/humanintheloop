import { describe, expect, it } from "vitest";
import { findMarkedRepo, isOpen, parseLinkedInUrl, parseRepoUrl, parseSubmission, renderIssueBody, repoMarker } from "./submission";

function form(overrides: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    repo: "https://github.com/Team-A/hitl",
    teamName: "Team A",
    projectName: "Third Umpire",
    summary: "Classifies decisive moments",
    description: "We built a classifier for edge and no-edge deliveries.",
    responsibleAi: "Low confidence calls are routed to a human reviewer.",
    slidesUrl: "",
    demoUrl: "https://example.com/demo",
    "members.0.name": "Ada",
    "members.0.email": "ada@example.com",
    "members.0.github": "@ada",
    consent: "on",
    ...overrides,
  };
  for (const [k, v] of Object.entries(base)) f.set(k, v);
  return f;
}

describe("parseSubmission", () => {
  it("accepts a valid submission and normalises fields", () => {
    const r = parseSubmission(form());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.repo).toBe("Team-A/hitl");
    expect(r.data.slidesUrl).toBeUndefined();
    expect(r.data.members).toEqual([{ name: "Ada", email: "ada@example.com", github: "ada", linkedin: undefined }]);
  });

  it("flags a blank member row at its own index", () => {
    const f = form({ "members.1.name": "", "members.1.email": "" });
    const r = parseSubmission(f);
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(["members.1.email", "members.1.name"]);
  });

  it("treats a missing GitHub field as optional", () => {
    const r = parseSubmission(form({ "members.1.name": "Bo", "members.1.email": "bo@example.com" }));
    expect(r.ok && r.data.members.map((m) => m.github)).toEqual(["ada", undefined]);
  });

  it("requires a demo video or presentation link", () => {
    const r = parseSubmission(form({ demoUrl: "" }));
    expect(!r.ok && r.errors).toEqual({ demoUrl: "Add a link to your demo video or presentation" });
  });

  it("reports field errors by path", () => {
    const r = parseSubmission(form({ "members.0.email": "nope", consent: "", demoUrl: "not a url" }));
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.errors).sort()).toEqual(["consent", "demoUrl", "members.0.email"]);
  });

  it("rejects a missing or non-GitHub repo link", () => {
    for (const repo of ["", "https://gitlab.com/team/repo", "https://github.com/team"]) {
      const r = parseSubmission(form({ repo }));
      expect(!r.ok && Object.keys(r.errors)).toEqual(["repo"]);
    }
  });

  it("normalises an optional LinkedIn link and rejects anything else", () => {
    const ok = parseSubmission(form({ "members.0.linkedin": "linkedin.com/in/ada-lovelace/" }));
    expect(ok.ok && ok.data.members[0].linkedin).toBe("https://www.linkedin.com/in/ada-lovelace");
    const bad = parseSubmission(form({ "members.0.linkedin": "https://example.com/ada" }));
    expect(!bad.ok && Object.keys(bad.errors)).toEqual(["members.0.linkedin"]);
  });

  it("ignores members beyond the limit", () => {
    const f = form();
    for (let i = 1; i < 8; i++) {
      f.set(`members.${i}.name`, `M${i}`);
      f.set(`members.${i}.email`, `m${i}@example.com`);
    }
    const r = parseSubmission(f);
    expect(r.ok && r.data.members).toHaveLength(5);
  });
});

describe("parseRepoUrl", () => {
  it("reduces the usual ways of pasting a repo link to owner/name", () => {
    for (const input of [
      "https://github.com/Team-A/hitl",
      "http://www.github.com/Team-A/hitl/",
      "github.com/Team-A/hitl.git",
      "https://github.com/Team-A/hitl/tree/main/src",
      "  https://github.com/Team-A/hitl?tab=readme  ",
    ]) {
      expect(parseRepoUrl(input)).toBe("Team-A/hitl");
    }
  });

  it("rejects links that are not a GitHub repo", () => {
    for (const input of ["Team-A/hitl", "https://github.com/Team-A", "https://gitlab.com/a/b", "https://github.com/-bad/x", "https://github.com/a/.."]) {
      expect(parseRepoUrl(input)).toBeNull();
    }
  });
});

describe("parseLinkedInUrl", () => {
  it("accepts the usual profile link shapes", () => {
    for (const input of [
      "https://www.linkedin.com/in/ada-lovelace",
      "linkedin.com/in/ada-lovelace/",
      "https://uk.linkedin.com/in/ada-lovelace?trk=profile",
      "www.linkedin.com/in/ada-lovelace",
    ]) {
      expect(parseLinkedInUrl(input)).toBe("https://www.linkedin.com/in/ada-lovelace");
    }
  });

  it("rejects links that are not a LinkedIn profile", () => {
    for (const input of ["ada-lovelace", "https://linkedin.com/company/arc", "https://notlinkedin.com/in/ada", "https://linkedin.com/in/"]) {
      expect(parseLinkedInUrl(input)).toBeNull();
    }
  });
});

describe("issue markers", () => {
  it("round trips case-insensitively", () => {
    expect(findMarkedRepo(`${repoMarker("Team-A/HITL")}\nbody`)).toBe("team-a/hitl");
    expect(findMarkedRepo("no marker")).toBeNull();
  });

  it("renders a body that carries the marker and escapes html", () => {
    const r = parseSubmission(form({ description: "Uses <script> tags safely in text." }));
    if (!r.ok) throw new Error("invalid fixture");
    const body = renderIssueBody({ submission: r.data, submittedAt: new Date("2026-12-11T13:00:00Z") }, ["arc-eng"]);
    expect(findMarkedRepo(body)).toBe("team-a/hitl");
    expect(body).toContain("&lt;script&gt;");
    expect(body).toContain("**Repository:** https://github.com/Team-A/hitl");
    expect(body).toContain("**Demo video or presentation:** https://example.com/demo");
    expect(body).toContain("`arc-eng`");
  });
});

describe("isOpen", () => {
  it("closes exactly at the deadline", () => {
    const d = new Date("2026-12-11T14:00:00Z");
    expect(isOpen(d, new Date("2026-12-11T13:59:59Z"))).toBe(true);
    expect(isOpen(d, d)).toBe(false);
  });
});
