import { AboutIcon, FlagIcon } from "../icons";

export const Header = (p: { text: string; onReport?: () => void }) => (
  <div class="pw-header">
    <span class="pw-header-icon">
      <AboutIcon />
    </span>
    <span class="pw-clamp">{p.text}</span>
    {p.onReport && (
      <button
        type="button"
        class="pw-report"
        title="Report widget"
        aria-label="Report widget"
        onClick={() => p.onReport!()}
      >
        <FlagIcon />
      </button>
    )}
  </div>
);
