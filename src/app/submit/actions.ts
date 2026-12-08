"use server";

import { config, submissionReadiness } from "@/lib/config";
import { submissions } from "@/lib/store";
import { isOpen, parseSubmission, repoUrl, type FieldErrors } from "@/lib/submission";

export type SubmitState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: FieldErrors }
  | { status: "success"; projectName: string; repoUrl: string; resubmission: boolean };

export async function submitProject(_prev: SubmitState, form: FormData): Promise<SubmitState> {
  if (!submissionReadiness().ready) return { status: "error", message: "Submissions are not set up yet." };
  if (!isOpen(config.deadline)) return { status: "error", message: "Submissions are closed." };

  // Honeypot: people never see this field, so anything in it came from a bot. Pretend it worked.
  if (form.get("website")) {
    return { status: "success", projectName: String(form.get("projectName") ?? ""), repoUrl: "", resubmission: false };
  }

  const parsed = parseSubmission(form);
  if (!parsed.ok) {
    return { status: "error", message: "Some fields need attention.", fieldErrors: parsed.errors };
  }

  try {
    const { resubmission } = await submissions().save({ submission: parsed.data, submittedAt: new Date() });
    return { status: "success", projectName: parsed.data.projectName, repoUrl: repoUrl(parsed.data.repo), resubmission };
  } catch (e) {
    console.error("Submission failed", e);
    return { status: "error", message: "Something went wrong saving your submission. Nothing was saved, please try again." };
  }
}
