import { onDisplayProfileProto } from "../displayProfile";
import { settingsFrom } from "../ui/settings";

const {
  observeDom,
  patcher,
  plugin: { store },
  util: { getFiber, reactFiberWalker, log },
} = shelter;

const API_URL = "https://usrbg.is-hardly.online/users";

let data: {
  endpoint: string;
  bucket: string;
  prefix: string;
  users: Record<string, string>;
} | null = null;

const disposers: (() => void)[] = [];

function imageUrl(userId?: string): string | undefined {
  const etag = userId && data?.users[userId];
  if (!etag) return;
  return `${data!.endpoint}/${data!.bucket}/${data!.prefix}${userId}?${etag}`;
}

export const settings = settingsFrom([
  {
    type: "switch",
    key: "nitroFirst",
    label: "Prefer Nitro banner",
    note: "Use the Nitro banner over the USRBG one when a user has both",
    fallback: true,
  },
  {
    type: "switch",
    key: "voiceBackground",
    label: "Voice chat backgrounds",
    note: "Use USRBG banners as voice chat tile backgrounds",
    fallback: true,
  },
  <a
    href="https://github.com/AutumnVN/usrbg#how-to-request-your-own-usrbg-banner"
    target="_blank"
  >
    Get your own USRBG banner
  </a>,
]);

export function onLoad() {
  fetch(API_URL)
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d) => (data = d))
    .catch((e) => log(`usrbg fetch failed: ${e}`, "error"));

  disposers.push(
    onDisplayProfileProto((proto) => {
      disposers.push(
        patcher.instead(
          "getPreviewBanner",
          proto,
          function (this: any, args, orig) {
            // args[0] = pending banner while editing own profile
            if (
              args[0] !== undefined ||
              (this.banner && (store.nitroFirst ?? true))
            )
              return orig(...args);

            return imageUrl(this.userId) ?? orig(...args);
          },
        ),
      );
    }),

    observeDom("[data-selenium-video-tile]", (el) => {
      const tile = el as HTMLElement;
      if (!(store.voiceBackground ?? true)) return;

      const userId = reactFiberWalker(getFiber(tile), "participantUserId", true)
        ?.pendingProps?.participantUserId;
      const url = imageUrl(userId);

      if (!url) return;

      Object.assign(tile.style, {
        backgroundImage: `url("${url}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      });

      tile
        .querySelectorAll<HTMLElement>('[style*="background-color"]')
        .forEach((el) => (el.style.backgroundColor = "transparent"));
    }),
  );
}

export function onUnload() {
  for (const d of disposers.splice(0)) d();
  data = null;
}
