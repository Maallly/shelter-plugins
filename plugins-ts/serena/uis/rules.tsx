const {
  ui: { openConfirmationModal, Text },
} = shelter;

const RULES = [
  "No NSFW or gore in your widget.",
  "No harassment, threats or targeting other users.",
  "No hate speech or slurs.",
  "Don't impersonate other people.",
];

export const confirmRules = () =>
  openConfirmationModal({
    header: () => "Serena rules",
    body: () => (
      <Text>
        By signing in you agree to follow these rules:
        <ul
          style={{
            margin: "8px 0 0",
            "padding-left": "20px",
            "list-style": "disc",
          }}
        >
          {RULES.map((r) => (
            <li>{r}</li>
          ))}
        </ul>
        <Text
          style={{
            color: "red",
            "font-weight": "bold",
          }}
        >
          Breaking these rules can result to an blacklist.
        </Text>
      </Text>
    ),
    confirmText: "I agree",
    cancelText: "Cancel",
    type: "neutral",
  }).then(
    () => true,
    () => false,
  );
