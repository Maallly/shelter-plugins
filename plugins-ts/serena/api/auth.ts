import { confirmRules } from "../uis/rules";
import { apiUrl, CLIENT_ID, isAuthorized, request, toast } from "./client";

const {
  http,
  plugin: { store },
  ui: { openConfirmationModal, ToastColors },
  util: { log },
} = shelter;

/** error whose message already says which step broke */
const step = (name: string) => (e: unknown) => {
  throw new Error(`${name} failed: ${(e as Error)?.message ?? e}`);
};

const confirm = (host: string) =>
  openConfirmationModal({
    header: () => "Authorize Serena",
    body: () => `Let ${host} read your Discord identity? Only the "identify" scope is requested.`,
    confirmText: "Authorize",
    type: "neutral",
  }).then(
    () => true,
    () => false, // cancelled
  );

/** discord's own authorize call: no popup, it answers with where it would redirect */
async function requestCode(redirectUri: string): Promise<URL> {
  await http.ready;
  const res = await http.post!({
    url: "/oauth2/authorize",
    query: { client_id: CLIENT_ID, response_type: "code", redirect_uri: redirectUri, scope: "identify" },
    body: { permissions: "0", authorize: true, integration_type: 0 },
  } as any);

  const location: string | undefined = res.body?.location;
  if (!location) throw new Error(res.body?.message ?? "no redirect location");

  // only ever follow it back to our own callback, never wherever the response points
  const callback = new URL(location, redirectUri);
  const expected = new URL(redirectUri);
  if (
    callback.origin !== expected.origin ||
    callback.pathname !== expected.pathname ||
    callback.username ||
    callback.password
  )
    throw new Error("Discord returned an unexpected callback URL");
  return callback;
}

/** the api answers the callback with our bearer token as plain text */
async function exchange(callback: URL): Promise<string> {
  const res = await fetch(callback);
  if (!res.ok) throw new Error((await res.text()) || `HTTP ${res.status}`);
  return res.text();
}

export async function authorize(): Promise<boolean> {
  const redirectUri = `${apiUrl()}/auth/callback`;
  const { host } = new URL(redirectUri);
  if (!(await confirmRules()) || !(await confirm(host))) return false;

  try {
    const callback = await requestCode(redirectUri).catch(step("Requesting Discord authorization"));
    store.token = await exchange(callback).catch(step(`Contacting ${host}`));
    toast("Authorized!");
    return true;
  } catch (e) {
    log(["[serena]", e], "error");
    toast((e as Error).message, ToastColors.CRITICAL);
    return false;
  }
}

export const ensureAuthorized = async () => isAuthorized() || authorize();

export const getMe = async (): Promise<{ userId: string }> => (await request("/auth/me")).json();

export async function logout(everywhere = false): Promise<void> {
  await request(everywhere ? "/auth/logout/all" : "/auth/logout", { method: "POST" }).catch((e) =>
    log(["[serena] logout failed, dropping token anyway", e], "warn"),
  );
  store.token = undefined;
  toast("Logged out");
}
