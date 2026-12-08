"use server";

import { config, submissionReadiness } from "@/lib/config";
import { github, SubmissionError, type SubmitResult } from "@/lib/github";
import { getSession } from "@/lib/session";
import { isOpen, parseSubmission, type FieldErrors } from "@/lib/submission";

export type SubmitState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: FieldErrors }
  | { status: "success"; result: SubmitResult; projectName: string };

export async function submitProject(_prev: SubmitState, form: FormData): Promise<SubmitState> {
  if (!submissionReadiness().ready) return { status: "error", message: "Submissions are not set up yet." };
  if (!isOpen(config.deadline)) return { status: "error", message: "Submissions are closed." };

  const session = await getSession();
  if (!session) return { status: "error", message: "Your GitHub session expired. Sign in again to submit." };

  const parsed = parseSubmission(form);
  if (!parsed.ok) {
    return { status: "error", message: "Some fields need attention.", fieldErrors: parsed.errors };
  }

  try {
    const result = await github().submit(session, parsed.data);
    return { status: "success", result, projectName: parsed.data.projectName };
  } catch (e) {
    if (e instanceof SubmissionError) return { status: "error", message: e.message };
    console.error("Submission failed", e);
    return {
      status: "error",
      message: "Something went wrong talking to GitHub. Your entry was not saved, please try again.",
    };
  }
}
