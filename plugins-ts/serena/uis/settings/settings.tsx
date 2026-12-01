import { Show } from "solid-js";
import { authorize, DEFAULT_API_URL, isAuthorized, logout } from "../../api";
import { BackupSection } from "./backup";

const {
  plugin: { store },
  ui: { Header, HeaderTags, Text, TextBox, Button, ButtonColors, Divider },
} = shelter;

const Label = (p: { children: string }) => (
  <Header tag={HeaderTags.H5} style={{ margin: "12px 0 6px" }}>
    {p.children}
  </Header>
);

export const serenaSettings = () => (
  <>
    <Header tag={HeaderTags.H1}>Serena</Header>

    <Text style={{ margin: "0 0 12px" }}>Becarefull when exporting your shelter config. It may contain serena's login</Text>

    <Divider />

    <Header tag={HeaderTags.H1} style={{ margin: "10px 0 0" }}>
      Config Backup
    </Header>

    <Label>Cloud</Label>

    <BackupSection />

    <Divider style={{ margin: "10px 0 0" }} />

    <Header tag={HeaderTags.H1} style={{ margin: "10px 0 0" }}>
      API Config
    </Header>

    <Label>Base URL</Label>

    <TextBox
      placeholder={DEFAULT_API_URL}
      value={store.apiUrl ?? ""}
      maxlength={100}
      onInput={(v) => (store.apiUrl = v.trim() || undefined)}
    />

    <Text
      style={{
        display: "block",
        margin: "12px 0 6px",
        color: "var(--text-muted)",
      }}
    >
      {isAuthorized() ? "Authorized" : "Not authorized"}
    </Text>

    <Show
      when={isAuthorized()}
      fallback={
        <Button grow onClick={authorize}>
          Authorize
        </Button>
      }
    >
      <div style={{ display: "flex", gap: "8px" }}>
        <Button color={ButtonColors.SECONDARY} grow onClick={() => logout()}>
          Log out
        </Button>

        <Button
          color={ButtonColors.CRITICAL_SECONDARY}
          grow
          onClick={() => logout(true)}
        >
          Log out everywhere
        </Button>
      </div>
    </Show>
  </>
);
