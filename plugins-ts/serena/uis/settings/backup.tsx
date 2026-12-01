import {
  createResource,
  createSignal,
  For,
  Match,
  Show,
  Switch,
} from "solid-js";
import {
  createBackup,
  deleteBackup,
  isAuthorized,
  listBackups,
  restoreBackup,
} from "../../api";

const {
  ui: {
    Text,
    TextBox,
    Button,
    ButtonColors,
    ButtonSizes,
    openConfirmationModal,
  },
} = shelter;

const muted = { color: "var(--text-muted)" };

const confirm = (header: string, body: string, confirmText: string) =>
  openConfirmationModal({
    header: () => header,
    body: () => body,
    confirmText,
    type: "danger",
  }).then(
    () => true,
    () => false,
  );

export const BackupSection = () => {
  const [name, setName] = createSignal("default");
  const [backups, { refetch }] = createResource(
    () => isAuthorized() || undefined,
    () => listBackups(),
  );

  const save = async () => {
    const n = name().trim();
    if (
      backups()?.some((b) => b.name === n) &&
      !(await confirm(
        "Overwrite backup",
        `Replace "${n}" with your current config?`,
        "Overwrite",
      ))
    )
      return;
    if (await createBackup(n)) refetch();
  };

  const restore = async (n: string) => {
    if (
      await confirm(
        "Use backup",
        `Replace all your shelter plugins and settings with "${n}"? Discord will reload.`,
        "Use",
      )
    )
      restoreBackup(n);
  };

  const remove = async (n: string) => {
    if (
      (await confirm(
        "Delete backup",
        `Delete "${n}" from the cloud?`,
        "Delete",
      )) &&
      (await deleteBackup(n))
    )
      refetch();
  };

  return (
    <Show
      when={isAuthorized()}
      fallback={
        <Text style={muted}>Authorize below to use cloud backups.</Text>
      }
    >
      <Text style={{ ...muted, display: "block", "margin-bottom": "8px" }}>
        Backs up every plugin, its settings and shelter's own settings. Plugin
        settings can hold tokens from other plugins, they're stored on the API
        server.
      </Text>

      <div style={{ display: "flex", gap: "8px" }}>
        <TextBox
          placeholder="Profile name"
          value={name()}
          maxlength={32}
          onInput={setName}
        />
        <Button
          disabled={!/^[\w .-]{1,32}$/.test(name().trim())}
          grow
          onClick={save}
        >
          Back up
        </Button>
      </div>

      <div
        style={{
          display: "flex",
          "align-items": "center",
          "margin-top": "16px",
        }}
      >
        <Text style={{ flex: 1 }}>Cloud backups</Text>
        <Button
          grow
          size={ButtonSizes.SMALL}
          color={ButtonColors.SECONDARY}
          disabled={backups.loading}
          onClick={refetch}
        >
          Refresh
        </Button>
      </div>

      <Switch>
        <Match when={backups.loading}>
          <Text style={muted}>Loading…</Text>
        </Match>
        <Match when={backups() === null}>
          <Text style={muted}>Couldn't load backups.</Text>
        </Match>
        <Match when={backups()?.length === 0}>
          <Text style={muted}>No backups yet.</Text>
        </Match>
      </Switch>

      <For each={backups.loading ? [] : (backups() ?? [])}>
        {(b) => (
          <div
            style={{
              display: "flex",
              gap: "8px",
              "align-items": "center",
              "margin-top": "8px",
            }}
          >
            <Text style={{ flex: 1 }}>
              {b.name}
              <span style={muted}>
                {b.updatedAt && ` · ${new Date(b.updatedAt).toLocaleString()}`}
                {b.size && ` · ${(b.size / 1024).toFixed(0)} KB`}
              </span>
            </Text>

            <Button
              grow
              size={ButtonSizes.SMALL}
              onClick={() => restore(b.name)}
            >
              Use
            </Button>

            <Button
              grow
              size={ButtonSizes.SMALL}
              color={ButtonColors.CRITICAL_SECONDARY}
              onClick={() => remove(b.name)}
            >
              Delete
            </Button>
          </div>
        )}
      </For>
    </Show>
  );
};
