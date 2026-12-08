import { NextResponse, type NextRequest } from "next/server";
import { submissionReadiness } from "@/lib/config";
import { github } from "@/lib/github";
import { consumeState, setSession } from "@/lib/session";

export async function GET(req: NextRequest) {
  const to = (path: string) => NextResponse.redirect(new URL(path, req.url));
  if (!submissionReadiness().ready) return to("/submit");

  const params = req.nextUrl.searchParams;
  const code = params.get("code");
  const stateOk = await consumeState(params.get("state"));

  // Installed from GitHub's own pages, or a stale tab. Ask the user to sign in rather than
  // redirecting automatically, which would loop forever if their browser drops cookies.
  if (!code || !stateOk) return to("/submit?notice=signin#form");

  try {
    await setSession(await github().exchangeCode(code));
  } catch (e) {
    console.error("GitHub sign-in failed", e);
    return to("/submit?error=signin");
  }
  return to("/submit#form");
}
