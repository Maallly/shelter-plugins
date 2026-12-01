import { MODFIED_CLASS } from "../constants";
import {
  clearWidgetCache,
  getWidgetCached,
  myUserId,
  syncOwnWidget,
} from "./api";
import { personalWidget, unloadPersonalWidgetCss } from "./uis/personalWidget";
import { openReportModal } from "./uis/report";
import { getWidgetArgs, serenaSettingsEditor } from "./uis/settings/editor";
import { serenaSettings } from "./uis/settings/settings";
const {
  observeDom,
  settings: { registerSection },
  util: { getFiber, reactFiberWalker },
} = shelter;

const idOf = (p: any): string | undefined =>
  p?.user?.id ?? p?.userId ?? p?.displayProfile?.userId;

function profileUserId(el: Element): string | undefined {
  return idOf(
    reactFiberWalker(getFiber(el), (f: any) => !!idOf(f.pendingProps), true)
      ?.pendingProps,
  );
}

// let's focus on the widget first

const disposers: (() => void)[] = [];

export function onLoad() {
  syncOwnWidget();

  disposers.push(
    // SETTINGS
    registerSection("divider"),
    registerSection("header", "Serena"),
    registerSection("section", "serena-settings", "Serena", serenaSettings),
    registerSection(
      "section",
      "serena-editor",
      "Widget Editor",
      serenaSettingsEditor,
    ),

    // WIDGET
    observeDom(
      "div[role*='tabpanel'][id='widgets-tab'] > [class*='tabPanelScroller_']",
      (el) => {
        if (el.classList.contains(MODFIED_CLASS)) return;
        el.classList.add(MODFIED_CLASS);

        const userId = profileUserId(el);
        if (!userId) return;

        const isMe = userId === myUserId();
        // own widget: synced from the cloud on demand, so it shows even if discord wasn't ready at load
        const own = () =>
          syncOwnWidget().then(() =>
            shelter.plugin.store.widgetPublished ? getWidgetArgs() : null,
          );

        (isMe ? own() : getWidgetCached(userId)).then((args) => {
          if (!args || !el.isConnected || el.querySelector(".pw-card")) return;

          const yourWidget = el.querySelector(
            "[class*='header_'][class*='editingHeader_']",
          ); // your widget text. im bad at naming stuff

          const personalWidgetEl = personalWidget({
            ...args,
            userId,
            onReport: isMe ? undefined : () => openReportModal(userId),
          });

          if (yourWidget) {
            yourWidget.after(personalWidgetEl);
          } else {
            el.prepend(personalWidgetEl);
          }
        });
      },
    ),

    //
  );
}

export function onUnload() {
  for (const d of disposers.splice(0)) d();
  for (const w of document.querySelectorAll(".pw-card")) w.remove();
  for (const m of document.querySelectorAll(
    `div[role*='tabpanel'] > [class*='tabPanelScroller_'].${MODFIED_CLASS}`,
  ))
    m.classList.remove(MODFIED_CLASS);
  unloadPersonalWidgetCss();
  clearWidgetCache();
}
