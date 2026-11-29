import { forceCanEditThemes } from "../displayProfile";
const {
  observeDom,
  util: { getFiber, reactFiberWalker },
} = shelter;

const disposers: (() => void)[] = [];

function onDisplayProfileProto(cb: (proto: any) => void): () => void {
  let done = false;
  return observeDom('[class*="user-profile-"]', (el) => {
    if (done) return;

    const dp = reactFiberWalker(getFiber(el), "displayProfile", true)
      ?.pendingProps?.displayProfile;
    const proto = dp && Object.getPrototypeOf(dp);

    if (typeof proto?.getPreviewThemeColors !== "function") return;

    done = true;
    cb(proto);
  });
}

export function onLoad() {
  disposers.push(
    onDisplayProfileProto((proto) => disposers.push(forceCanEditThemes(proto))),
  );
}

export function onUnload() {
  for (const d of disposers.splice(0)) d();
}
