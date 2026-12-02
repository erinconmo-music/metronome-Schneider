import { libraryName } from "./edition.mjs?v=3.0.0";
let connection;
export async function db() {
  if (connection) return connection;
  connection = await new Promise((resolve, reject) => {
    const r = indexedDB.open(libraryName, 1);
    r.onupgradeneeded = () =>
      r.result.createObjectStore("tracks", { keyPath: "id" });
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return connection;
}
async function operation(mode, run) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction("tracks", mode),
      r = run(tx.objectStore("tracks"));
    tx.oncomplete = () => resolve(r.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () =>
      reject(tx.error || new Error("Almacenamiento cancelado"));
  });
}
export const all = () => operation("readonly", (s) => s.getAll());
export const put = (track) => operation("readwrite", (s) => s.put(track));
export const remove = (id) => operation("readwrite", (s) => s.delete(id));
