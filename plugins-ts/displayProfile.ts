const {
  observeDom,
  util: { getFiber, reactFiberWalker },
} = shelter;

/**
 * Profile theme methods (canEditThemes, getPreviewThemeColors) live on the DisplayProfile class
 * the profile UI builds, not on UserProfileStore records. shelter can't search webpack for it,
 * so this waits for the first rendered profile and hands its prototype to `cb` once.
 * The profile that triggers it has already rendered, so it only picks up the patch when reopened.
 */
export function onDisplayProfileProto(cb: (proto: any) => void): () => void {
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

/** canEditThemes is a getter and spitroast can't patch getters, so swap the descriptor. Returns the undo. */
export function forceCanEditThemes(proto: any): () => void {
  const desc = Object.getOwnPropertyDescriptor(proto, "canEditThemes");
  if (!desc) return () => {};
  Object.defineProperty(proto, "canEditThemes", { ...desc, get: () => true });
  return () => Object.defineProperty(proto, "canEditThemes", desc);
}
