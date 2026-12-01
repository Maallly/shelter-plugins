import { For } from "solid-js";
import { type FieldArgs, imageSrc } from "./types";

export const Fields = (p: { fields: FieldArgs[]; userId?: string }) => (
  <div class="pw-fields">
    <For each={p.fields}>
      {(f) => (
        <div class="pw-field">
          {f.image && (
            <img
              class="pw-field-image"
              alt=""
              src={imageSrc(f.image, p.userId)}
            />
          )}
          <div class="pw-field-text">
            <div class="pw-field-title pw-clamp">{f.title}</div>
            <div class="pw-field-desc pw-clamp">{f.description}</div>
          </div>
        </div>
      )}
    </For>
  </div>
);
