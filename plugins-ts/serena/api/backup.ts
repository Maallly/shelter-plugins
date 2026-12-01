import { ensureAuthorized } from "./auth";
import { request, toast } from "./client";

const {
  plugin: { id: selfId },
  ui: { ToastColors, openConfirmationModal },
} = shelter;

const STORES = ["dbstore", "plugins-internal", "plugins-data"] as const;
type Backup = Record<(typeof STORES)[number], Record<string, unknown>>;
export type BackupInfo = { name: string; updatedAt?: string; size?: number };

const idb = <T>(r: IDBRequest<T>) =>
  new Promise<T>((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });

function keep(db: Backup, store: string, key: string) {
  if (store === "dbstore") return false;
  if (store === "plugins-data" && key === selfId) return true;
  if (key.startsWith("__DEVMODE_PLUGIN")) return true;

  return !!(db["plugins-internal"][key] as any)?.injectorIntegration;
}

async function readLocal(db: IDBDatabase): Promise<Backup> {
  const out = {} as Backup;

  for (const name of STORES) {
    const s = db.transaction(name).objectStore(name);
    const [keys, values] = await Promise.all([
      idb(s.getAllKeys()),
      idb(s.getAll()),
    ]);

    out[name] = Object.fromEntries(keys.map((k, i) => [String(k), values[i]]));
  }

  return out;
}

const fail = (what: string) => (e: unknown) => {
  toast(`${what}: ${(e as Error)?.message ?? e}`, ToastColors.CRITICAL);

  return null;
};

export async function listBackups(): Promise<BackupInfo[] | null> {
  if (!(await ensureAuthorized())) return null;

  return request("/backup").then(
    (r) => r.json(),
    fail("Couldn't list backups"),
  );
}

export async function createBackup(name: string): Promise<boolean> {
  if (!(await ensureAuthorized())) return false;
  try {
    const db = await idb(indexedDB.open("shelter"));
    const local = await readLocal(db).finally(() => db.close());

    for (const store of STORES)
      for (const key in local[store])
        if (keep(local, store, key)) delete local[store][key];

    // remote plugin code is ~all of the size and can be redownloaded from src on restore
    for (const [id, p] of Object.entries(local["plugins-internal"]) as [
      string,
      any,
    ][])
      if (!p.local && p.src) {
        const { js, ...rest } = p;
        local["plugins-internal"][id] = rest;
      }

    await request(`/backup/${encodeURIComponent(name)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(local),
    });

    toast(`Backed up to "${name}"`);

    return true;
  } catch (e) {
    return !!fail("Backup failed")(e);
  }
}

export async function restoreBackup(name: string): Promise<void> {
  if (!(await ensureAuthorized())) return;
  try {
    const backup: Backup = await (
      await request(`/backup/${encodeURIComponent(name)}`)
    ).json();
    const db = await idb(indexedDB.open("shelter"));
    const local = await readLocal(db);

    const lost: string[] = [];

    await Promise.all(
      Object.entries(backup["plugins-internal"] ?? {}).map(
        async ([id, p]: [string, any]) => {
          if (p.js != null) return;

          const have = local["plugins-internal"][id] as any;

          if (have?.js != null && have.src === p.src)
            return void Object.assign(p, {
              js: have.js,
              manifest: have.manifest,
            });
          try {
            const get = (f: string) =>
              fetch(new URL(f, p.src), { cache: "no-store" }).then((r) =>
                r.ok ? r : Promise.reject(r.status),
              );

            const [js, manifest] = await Promise.all([
              get("plugin.js").then((r) => r.text()),
              get("plugin.json").then((r) => r.json()),
            ]);

            Object.assign(p, { js, manifest });
          } catch {
            delete backup["plugins-internal"][id];

            lost.push(p.manifest?.name ?? id);
          }
        },
      ),
    );

    if (lost.length) {
      const ok = await openConfirmationModal({
        header: () => "Some plugins couldn't download",
        body: () =>
          `${lost.join(", ")} won't be restored. Use the backup without them?`,
        confirmText: "Use anyway",
        type: "danger",
      }).then(
        () => true,
        () => false,
      );

      if (!ok) return db.close();
    }

    const tx = db.transaction(STORES, "readwrite");

    for (const store of STORES) {
      const s = tx.objectStore(store);

      for (const key in local[store])
        if (!keep(local, store, key)) s.delete(key);

      for (const [key, value] of Object.entries(backup[store] ?? {}))
        if (!keep(local, store, key)) s.put(value, key);
    }

    tx.oncomplete = () => location.reload();
    tx.onerror = () => fail("Restore failed")(tx.error);
  } catch (e) {
    fail("Restore failed")(e);
  }
}

export async function deleteBackup(name: string): Promise<boolean> {
  if (!(await ensureAuthorized())) return false;

  return request(`/backup/${encodeURIComponent(name)}`, {
    method: "DELETE",
  }).then(
    () => true,
    (e) => !!fail("Delete failed")(e),
  );
}
