// Isolated UI fixture. No sample is added to the real editorial catalog.
import { mkdtemp, mkdir, cp, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { startEditorialServer } from "./editorial-server.mjs";
const project = fileURLToPath(new URL("../", import.meta.url));
await mkdir(path.join(project, ".data"), { recursive: true });
const root = await mkdtemp(path.join(project, ".data/editorial-qa-"));
await cp(path.join(project, "dist"), path.join(root, "dist"), {
  recursive: true,
});
await mkdir(path.join(root, "src/content"), { recursive: true });
await writeFile(path.join(root, "src/content/catalog.json"), "[]\n");
await writeFile(path.join(root, "dist/content/catalog.json"), "[]\n");
const fixture = path.join(root, "ejercicio-original.txt");
await writeFile(
  fixture,
  "Ejercicio original de verificación WLS\n\nIntro\nD   G   A\n\nVerso\nTexto original para comprobar la publicación.\n",
);
const app = await startEditorialServer({ root, port: 4314 });
await writeFile(
  path.join(project, ".data/editorial-qa-current.json"),
  JSON.stringify({ root, fixture, url: app.url }),
);
console.log(`QA aislada: ${app.url}/admin/\nAdjunto de prueba: ${fixture}`);
