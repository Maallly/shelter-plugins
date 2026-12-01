import { type CoverArgs, imageSrc } from "./types";

export const Cover = (p: { cover: CoverArgs; userId?: string }) => (
  <div class="pw-cover" classList={{ "pw-has-image": !!p.cover.image }}>
    {p.cover.image && (
      <img
        class="pw-cover-image"
        alt=""
        src={imageSrc(p.cover.image, p.userId)}
      />
    )}
    <div class="pw-cover-text">
      {p.cover.title?.trim() && (
        <div class="pw-cover-title pw-clamp">{p.cover.title}</div>
      )}
      {p.cover.subtitle?.trim() && (
        <div class="pw-cover-subtitle">{p.cover.subtitle}</div>
      )}
    </div>
  </div>
);
