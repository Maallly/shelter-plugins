// shared plumbing for every serena-api call: base url, bearer fetch, toasts
const {
  plugin: { store },
  ui: { showToast, ToastColors },
} = shelter;

export const CLIENT_ID = "1576947679370547250";
export const DEFAULT_API_URL = "https://serena.mallyy.workers.dev";

export function apiUrl(): string {
  const raw = (store.apiUrl as string | undefined)?.trim() || DEFAULT_API_URL;
  return (/^https?:\/\//.test(raw) ? raw : `https://${raw}`).replace(
    /\/+$/,
    "",
  );
}

export const toast = (content: string, color = ToastColors.SUCCESS) =>
  showToast({ title: "Serena", content, color, duration: 3000 });

export const isAuthorized = () => !!store.token;

/** logged-in discord user's id */
export const myUserId = (): string | undefined =>
  shelter.flux.storesFlat.UserStore.getCurrentUser()?.id;

/** fetch against the api with the bearer token; 401 drops the stored token */
export async function request(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const res = await fetch(apiUrl() + path, {
    ...init,
    headers: {
      ...init.headers,
      ...(store.token ? { Authorization: `Bearer ${store.token}` } : {}),
    },
  });

  if (res.status === 401) store.token = undefined;
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);

  return res;
}
