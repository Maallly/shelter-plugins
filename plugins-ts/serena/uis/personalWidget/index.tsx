import { Cover } from "./Cover";
import { css } from "./css";
import { Fields } from "./Fields";
import { Header } from "./Header";
import type { PersonalWidgetArgs } from "./types";

export type * from "./types";

let removeCss: (() => void) | undefined;

/** call from the consuming plugin's onUnload */
export function unloadPersonalWidgetCss() {
  removeCss?.();
  removeCss = undefined;
}

export function personalWidget(args: PersonalWidgetArgs) {
  removeCss ??= shelter.ui.injectCss(css);

  const cover =
    args.cover &&
    (args.cover.title?.trim() ||
      args.cover.subtitle?.trim() ||
      args.cover.image)
      ? args.cover
      : undefined;

  const fields = (args.fields ?? [])
    .filter((f) => f.title?.trim() || f.description?.trim() || f.image)
    .slice(0, 4);

  return (
    <div class="pw-card">
      <Header text={args.header} onReport={args.onReport} />
      {cover && <Cover cover={cover} userId={args.userId} />}
      {fields.length > 0 && <Fields fields={fields} userId={args.userId} />}
    </div>
  ) as HTMLDivElement;
}
