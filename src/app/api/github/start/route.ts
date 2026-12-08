import { NextResponse, type NextRequest } from "next/server";
import { submissionReadiness } from "@/lib/config";
import { github } from "@/lib/github";
import { issueState } from "@/lib/session";

/** Starts the GitHub round trip: `?mode=install` installs the app on a repo, otherwise signs in. */
export async function GET(req: NextRequest) {
  if (!submissionReadiness().ready) return NextResponse.redirect(new URL("/submit", req.url));
  const state = await issueState();
  const gh = github();
  const target = req.nextUrl.searchParams.get("mode") === "install" ? gh.installUrl(state) : gh.signInUrl(state);
  return NextResponse.redirect(new URL(target, req.url));
}
