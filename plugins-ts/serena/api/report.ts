import { ensureAuthorized } from "./auth";
import { request, toast } from "./client";

const {
  ui: { ToastColors },
} = shelter;

export type ReportReason =
  "nsfw" | "harassment" | "hate" | "spam" | "impersonation" | "other";

export async function reportWidget(
  userId: string,
  reason: ReportReason,
  details?: string,
): Promise<boolean> {
  if (!(await ensureAuthorized())) return false;

  try {
    const res = await request("/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        reason,
        details: details?.trim() || undefined,
      }),
    });

    const { notified } = (await res.json()) as { notified?: boolean };
    toast(notified ? "Report sent to moderation" : "Report saved");

    return true;
  } catch (e) {
    toast(
      `Failed to report: ${(e as Error)?.message ?? e}`,
      ToastColors.CRITICAL,
    );
    return false;
  }
}
