import QuickLRU from "quick-lru";
import type { PersonalWidgetArgs, WidgetImage } from "../uis/personalWidget";
import { ensureAuthorized } from "./auth";
import { apiUrl, myUserId, request, toast } from "./client";

const {
  plugin: { store },
  ui: { ToastColors },
  util: { log },
} = shelter;

export const getWidgetUsers = async (): Promise<string[]> =>
  (await request("/widget/users")).json();

export async function getWidget(
  userId: string,
): Promise<PersonalWidgetArgs | null> {
  try {
    return await (await request(`/widget/${userId}`)).json();
  } catch {
    return null;
  }
}

// own widget sync

let ownSync: Promise<void> | undefined;
let ownSyncUser: string | undefined;

/** pulls your published widget from the public endpoint, no serena login needed. reruns after an account switch */
export function syncOwnWidget(): Promise<void> {
  const me = myUserId();
  if (!me) return Promise.resolve(); // discord not ready yet, next call retries
  if (me !== ownSyncUser) [ownSync, ownSyncUser] = [undefined, me];

  return (ownSync ??= pullOwnWidget(me));
}

async function pullOwnWidget(me: string): Promise<void> {
  try {
    const res = await fetch(`${apiUrl()}/widget/${me}`);

    if (res.status === 404) {
      store.widgetPublished = false; // keep the local draft, it's just not live
      return;
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    store.widget = await res.json();
    store.widgetPublished = true;
  } catch (e) {
    ownSync = undefined;
    log(["[serena] couldn't load widget from cloud", e], "warn");
  }
}

// widget cache for profile views

const TTL = 5 * 60 * 1000;
const usersCache = new QuickLRU<string, Promise<Set<string>>>({
  maxSize: 1,
  maxAge: TTL,
});
const widgetCache = new QuickLRU<string, Promise<PersonalWidgetArgs | null>>({
  maxSize: Infinity,
  maxAge: TTL,
});

export async function getWidgetCached(
  userId: string,
): Promise<PersonalWidgetArgs | null> {
  let users = usersCache.get("users");

  if (!users) {
    users = getWidgetUsers().then(
      (ids) => new Set(ids),
      () => new Set<string>(),
    );
    usersCache.set("users", users);
  }

  if (!(await users).has(userId)) return null;
  const hit = widgetCache.get(userId);

  if (hit) return hit;
  const widget = getWidget(userId);

  widgetCache.set(userId, widget);

  return widget;
}

export function clearWidgetCache() {
  usersCache.clear();
  widgetCache.clear();
}

// save / delete your own

export async function saveWidget(widget: PersonalWidgetArgs): Promise<boolean> {
  if (!(await ensureAuthorized())) return false;
  const url = (i?: WidgetImage) => (typeof i === "string" && i ? i : undefined);
  try {
    toast("Saving widget");

    await request("/widget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        header: widget.header,
        cover: widget.cover && {
          ...widget.cover,
          image: url(widget.cover.image),
        },
        fields: widget.fields?.map((f) => ({ ...f, image: url(f.image) })),
      }),
    });

    clearWidgetCache();
    toast("Widget saved");

    return true;
  } catch (e) {
    toast(
      `Failed to save widget: ${(e as Error)?.message ?? e}`,
      ToastColors.CRITICAL,
    );

    return false;
  }
}

export async function deleteWidget(): Promise<boolean> {
  if (!(await ensureAuthorized())) return false;
  try {
    await request("/widget", { method: "DELETE" });

    clearWidgetCache();
    toast("Widget deleted");

    return true;
  } catch (e) {
    toast(
      `Failed to delete widget: ${(e as Error)?.message ?? e}`,
      ToastColors.CRITICAL,
    );

    return false;
  }
}
