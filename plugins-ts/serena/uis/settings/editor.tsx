import { createSignal, Index, onMount, Show } from "solid-js";
import { deleteWidget, saveWidget, syncOwnWidget } from "../../api";
import {
  personalWidget,
  type FieldArgs,
  type PersonalWidgetArgs,
  type WidgetImage,
} from "../personalWidget";
const {
  plugin: { store },
  ui: {
    Header,
    HeaderTags,
    Text,
    TextBox,
    TextArea,
    Button,
    ButtonColors,
    ButtonSizes,
    Divider,
  },
} = shelter;

const MAX_FIELDS = 4;

const DEFAULT_WIDGET: PersonalWidgetArgs = {
  header: "About Me",
  cover: { title: "", subtitle: "" },
  fields: [{ title: "", description: "" }],
};

export const getWidgetArgs = (): PersonalWidgetArgs =>
  store.widget ?? DEFAULT_WIDGET;

const setWidget = (patch: Partial<PersonalWidgetArgs>) =>
  (store.widget = { ...getWidgetArgs(), ...patch });

const setCover = (patch: Partial<NonNullable<PersonalWidgetArgs["cover"]>>) =>
  setWidget({ cover: { ...getWidgetArgs().cover, ...patch } });

const fields = () => getWidgetArgs().fields ?? [];

const setField = (i: number, patch: Partial<FieldArgs>) =>
  setWidget({
    fields: fields().map((f, j) => (j === i ? { ...f, ...patch } : f)),
  });

const imageText = (image?: WidgetImage) =>
  typeof image === "string" ? image : "";

const Label = (p: { children: string }) => (
  <Header tag={HeaderTags.H5} style={{ margin: "12px 0 6px" }}>
    {p.children}
  </Header>
);

const Row = (p: { children: any }) => (
  <div style={{ display: "flex", gap: "8px", "align-items": "center" }}>
    {p.children}
  </div>
);

const Editor = () => (
  <div>
    <Label>Header</Label>
    <TextBox
      value={getWidgetArgs().header}
      maxlength={100}
      placeholder="About Me"
      onInput={(header) => setWidget({ header })}
    />

    <Label>Cover</Label>
    <TextBox
      value={getWidgetArgs().cover?.title ?? ""}
      maxlength={100}
      placeholder="Title"
      onInput={(title) => setCover({ title })}
    />
    <div style={{ height: "8px" }} />
    <TextArea
      value={getWidgetArgs().cover?.subtitle ?? ""}
      maxlength={150}
      placeholder="Description"
      resize-y
      onInput={(subtitle) => setCover({ subtitle })}
    />
    <div style={{ height: "8px" }} />
    <TextBox
      value={imageText(getWidgetArgs().cover?.image)}
      placeholder="Image URL"
      onInput={(v) => setCover({ image: v.trim() || undefined })}
    />

    <Label>{`Fields (${fields().length}/${MAX_FIELDS})`}</Label>
    {/* Index, not For: items are replaced on every keystroke, For would remount and drop focus */}
    <Index each={fields()}>
      {(f, i) => (
        <div
          style={{
            display: "flex",
            "flex-direction": "column",
            gap: "6px",
            "margin-bottom": "12px",
          }}
        >
          <Row>
            <TextBox
              value={f().title ?? ""}
              maxlength={50}
              placeholder={`Field ${i + 1} title`}
              onInput={(title) => setField(i, { title })}
            />
            <Button
              size={ButtonSizes.SMALL}
              grow
              color={ButtonColors.CRITICAL_SECONDARY}
              onClick={() =>
                setWidget({ fields: fields().filter((_, j) => j !== i) })
              }
            >
              Remove
            </Button>
          </Row>
          <TextBox
            value={f().description ?? ""}
            maxlength={100}
            placeholder="Description"
            onInput={(description) => setField(i, { description })}
          />
          <TextBox
            value={imageText(f().image)}
            placeholder="Image URL"
            onInput={(v) => setField(i, { image: v.trim() || undefined })}
          />
        </div>
      )}
    </Index>
    <Button
      size={ButtonSizes.SMALL}
      grow
      disabled={fields().length >= MAX_FIELDS}
      onClick={() =>
        setWidget({ fields: [...fields(), { title: "", description: "" }] })
      }
    >
      Add Field
    </Button>

    <Divider mt mb />
    <div style={{ display: "flex", gap: "8px", "flex-wrap": "wrap" }}>
      <Button
        grow
        size={ButtonSizes.SMALL}
        onClick={async () => {
          if (await saveWidget(getWidgetArgs())) store.widgetPublished = true;
        }}
      >
        Save widget to cloud
      </Button>
      <Button
        grow
        size={ButtonSizes.SMALL}
        color={ButtonColors.CRITICAL_SECONDARY}
        onClick={async () => {
          // hides it on your own profile too; the draft stays for next save
          if (await deleteWidget()) store.widgetPublished = false;
        }}
      >
        Delete widget from cloud
      </Button>
    </div>
  </div>
);

const Preview = () => (
  <div style={{ position: "sticky", top: "0" }}>
    <Label>Preview</Label>
    {personalWidget(getWidgetArgs())}

    <Text
      style={{
        display: "block",
        "margin-top": "8px",
        color: "var(--text-muted)",
      }}
    >
      Your widget must comply to our rules, otherwise widget will get taken down
    </Text>
  </div>
);

export const serenaSettingsEditor = () => {
  const [loading, setLoading] = createSignal(true);
  onMount(() => syncOwnWidget().finally(() => setLoading(false)));

  return (
    <>
      <Header tag={HeaderTags.H1}>Widget Editor</Header>
      <Show
        when={!loading()}
        fallback={<Text>Loading your widget from cloud…</Text>}
      >
        <div
          style={{
            display: "grid",
            "grid-template-columns": "minmax(0, 1fr) minmax(0, 1fr)",
            gap: "24px",
            "align-items": "start",
          }}
        >
          <Editor />
          <Preview />
        </div>
      </Show>
    </>
  );
};
