import { describe, expect, it } from "vitest";
import { findMarkedRepo, isOpen, parseSubmission, renderIssueBody, repoMarker } from "./submission";

function form(overrides: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    repo: "Team-A/hitl",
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
    expect(r.data.slidesUrl).toBeUndefined();
    expect(r.data.members).toEqual([{ name: "Ada", email: "ada@example.com", github: "ada" }]);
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

  it("reports field errors by path", () => {
    const r = parseSubmission(form({ "members.0.email": "nope", consent: "", demoUrl: "not a url" }));
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(Object.keys(r.errors).sort()).toEqual(["consent", "demoUrl", "members.0.email"]);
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

describe("issue markers", () => {
  it("round trips case-insensitively", () => {
    expect(findMarkedRepo(`${repoMarker("Team-A/HITL")}\nbody`)).toBe("team-a/hitl");
    expect(findMarkedRepo("no marker")).toBeNull();
  });

  it("renders a body that carries the marker and escapes html", () => {
    const r = parseSubmission(form({ description: "Uses <script> tags safely in text." }));
    if (!r.ok) throw new Error("invalid fixture");
    const body = renderIssueBody({
      submission: r.data,
      submittedBy: "ada",
      repoUrl: "https://github.com/Team-A/hitl",
      isPrivate: true,
      branch: "main",
      commitSha: "abcdef1234567890abcdef1234567890abcdef12",
      submittedAt: new Date("2026-12-11T13:00:00Z"),
      reviewers: [{ login: "arc-eng", status: "invited" }],
    });
    expect(findMarkedRepo(body)).toBe("team-a/hitl");
    expect(body).toContain("&lt;script&gt;");
    expect(body).toContain("[`abcdef1`](https://github.com/Team-A/hitl/tree/abcdef1234567890abcdef1234567890abcdef12)");
    expect(body).toContain("`arc-eng`: invited");
  });
});

describe("isOpen", () => {
  it("closes exactly at the deadline", () => {
    const d = new Date("2026-12-11T14:00:00Z");
    expect(isOpen(d, new Date("2026-12-11T13:59:59Z"))).toBe(true);
    expect(isOpen(d, d)).toBe(false);
  });
});
