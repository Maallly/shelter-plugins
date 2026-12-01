import { createSignal } from "solid-js";
import { reportWidget, type ReportReason } from "../api";

const {
  ui: { openConfirmationModal, Select, SelectOption, TextArea, Text },
} = shelter;

const REASONS: [ReportReason, string][] = [
  ["nsfw", "NSFW / sexual content"],
  ["harassment", "Harassment or bullying"],
  ["hate", "Hate speech"],
  ["spam", "Spam or scam"],
  ["impersonation", "Impersonation"],
  ["other", "Something else"],
];

export async function openReportModal(userId: string) {
  const [reason, setReason] = createSignal<ReportReason>("other");
  const [details, setDetails] = createSignal("");

  try {
    await openConfirmationModal({
      header: () => "Report widget",
      body: () => (
        <div
          style={{ display: "flex", "flex-direction": "column", gap: "12px" }}
        >
          <style>{`.serena-report-select [role="listbox"] { max-height: 160px; overflow-y: auto; }`}</style>
          <Text>Why does this widget break the rules?</Text>
          <Select
            class="serena-report-select"
            value={reason()}
            onChange={(v) => setReason(v as ReportReason)}
          >
            {REASONS.map(([value, label]) => (
              <SelectOption value={value}>{label}</SelectOption>
            ))}
          </Select>
          <TextArea
            value={details()}
            onInput={setDetails}
            placeholder="Details (optional)"
            maxlength={500}
            resize-y
          />
        </div>
      ),
      confirmText: "Report",
      type: "danger",
    });
  } catch {
    return; // cancelled
  }
  await reportWidget(userId, reason(), details());
}
