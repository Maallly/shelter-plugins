import { MODFIED_CLASS } from "../constants";
import { settingsFrom } from "../ui/settings";

const {
  observeDom,
  http,
  util: { log },
  plugin: { store },
  solid: { createSignal },
  ui: { tooltip, openModal, ModalRoot, ModalHeader, ModalBody, ModalSizes },
} = shelter;

const disposers: (() => void)[] = [];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const windIcon = `
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
       viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12.8 19.6A2 2 0 1 0 14 16H2" />
    <path d="M17.5 8a2.5 2.5 0 1 1 2 4H2" />
    <path d="M9.8 4.4A2 2 0 1 1 11 8H2" />
  </svg>
`;

export const settings = settingsFrom([
  {
    type: "checkbox",
    key: "edit",
    label: "Edit with message on send",
  },
  {
    type: "text",
    key: "editContent",
    label: "Content",
    fallback: "Must have been the wind~",
  },
  {
    type: "text",
    key: "delay",
    label: "Delay (ms)",
    fallback: "1000",
  },
]);

const openSettings = (e: MouseEvent) => {
  e.preventDefault();
  openModal(({ close }) => (
    <ModalRoot size={ModalSizes.SMALL}>
      <ModalHeader close={close}>Edit settings</ModalHeader>
      <ModalBody>{settings()}</ModalBody>
    </ModalRoot>
  ));
};

export function onLoad() {
  disposers.push(
    http.intercept("post", /\/channels\/\d+\/messages$/, async (req, send) => {
      const res = await send(req);
      if (!store.enabled || !res.ok || !res.body) return res;

      const { channel_id, id } = res.body;
      sleep(store.delay ?? 1000)
        .then(() => {
          // delete
          if (!store.edit) {
            const res = http.del!({
              url: `/channels/${channel_id}/messages/${id}`,
            });

            return res;
          }

          // edit
          const res = http.patch!({
            url: `/channels/${channel_id}/messages/${id}`,
            body: {
              content: store.editContent ?? "Must have been the wind~",
            },
          });

          return res;
        })
        .then((r) => !r.ok && log(`Error : delete message return ${r.status}`))
        .catch((err) => log(`Error : ${err}`));

      return res;
    }),

    observeDom(
      '[class*="channelTextArea"]:not([class*="channelTextAreaDisabled_"]):not([class*="inlineContainer_"]) [class*="buttons_"]',
      (node) => {
        if (node.classList.contains(MODFIED_CLASS)) return;
        node.classList.add(MODFIED_CLASS);

        const [enabled, setEnabled] = createSignal(!!store.enabled);

        const toggleEnabled = () => {
          store.enabled = !enabled();
          setEnabled(!enabled());
        };

        const windButton = (
          <div
            role="button"
            tabIndex={0}
            style={{
              display: "flex",
              "align-items": "center",
              padding: "0 6px",
              cursor: "pointer",
              color: "#fff",
              opacity: enabled() ? 1 : 0.4,
            }}
            onClick={toggleEnabled}
            oncontextmenu={openSettings}
            innerHTML={windIcon}
          />
        ) as HTMLElement;

        tooltip(windButton, () =>
          enabled() ? "Blow wind: on" : "Blow wind: off",
        );

        node.prepend(windButton);
      },
    ),
  );
}

export function onUnload() {
  for (const d of disposers.splice(0)) d();
}
