import { readFile, writeFile, cp, mkdir } from "node:fs/promises";
import { validateCloudConfig } from "../src/cloud.mjs";
export async function buildOnline() {
  try {
    process.loadEnvFile(".env.local");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  const url = process.env.WLS_SUPABASE_URL || "",
    publishableKey = process.env.WLS_SUPABASE_PUBLISHABLE_KEY || "",
    siteURL = process.env.WLS_SITE_URL || "";
  const enabled = !!(url || publishableKey || siteURL);
  const config = {
    enabled,
    url,
    publishableKey,
    siteURL,
    googleEnabled: process.env.WLS_GOOGLE_ENABLED === "true",
  };
  if (enabled) validateCloudConfig(config, siteURL);
  if (enabled) {
    let index = await readFile("dist/index.html", "utf8");
    index = index.replace(
      "img-src 'self' data:;",
      "img-src 'self' data: " + config.url + ";",
    );
    await writeFile("dist/index.html", index);
  }
  const policy =
    "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: " +
    (enabled ? config.url : "") +
    "; media-src 'self' blob:; connect-src 'self' https:; worker-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
  await writeFile(
    "dist/_headers",
    `/*\n  Content-Security-Policy: ${policy}\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), geolocation=()\n/account.html\n  Cache-Control: no-store\n/admin/*\n  Cache-Control: no-store\n/cloud-config.json\n  Cache-Control: no-store\n`,
  );
  await writeFile("dist/cloud-config.json", JSON.stringify(config) + "\n");
  await cp(
    "node_modules/@supabase/supabase-js/dist/umd/supabase.js",
    "dist/vendor/supabase.js",
  );
  await cp(
    "node_modules/@supabase/supabase-js/LICENSE",
    "dist/vendor/SUPABASE-LICENSE.txt",
  );
  await mkdir("dist/admin", { recursive: true });
  let html = await readFile("tools/editorial-admin.html", "utf8");
  html = html
    .replace('<html lang="es">', '<html lang="es" data-online="true">')
    .replace(
      "Administración local de este proyecto. Los cambios aparecen en la\n        biblioteca de este equipo. Para que lleguen a la web pública hay que\n        desplegar la actualización.",
      "Administración online. Solo los administradores activos pueden publicar canciones y gestionar accesos.",
    )
    .replaceAll(
      "Publicado en el catálogo local",
      "Publicado en la biblioteca online",
    )
    .replaceAll("Publicar en catálogo local", "Publicar en biblioteca online")
    .replace(
      '<meta name="viewport"',
      '<meta name="referrer" content="no-referrer" /><meta name="viewport"',
    )
    .replace(
      '<button id="backup"',
      '<a href="#members">Usuarios</a><a href="/account.html">Tu cuenta</a><button id="backup"',
    )
    .replace(
      '<section id="commerce"',
      `<section id="members" class="commerce" aria-labelledby="members-title"><h2 id="members-title">Accesos de usuarios</h2><p>Activa o desactiva el acceso, el plan y su vencimiento. Los cambios no procesan pagos. Los administradores se asignan desde el proyecto.</p><p id="members-status" role="status" aria-live="polite"></p><div id="members-list"></div></section><section id="commerce"`,
    );
  html = html.replace(
    "<head>",
    '<head><meta http-equiv="Content-Security-Policy" content="' +
      policy.replace("frame-ancestors 'none'; ", "") +
      '">',
  );
  await writeFile("dist/admin/index.html", html);
  let account = await readFile("dist/account.html", "utf8");
  account = account.replace(
    "<head>",
    '<head><meta http-equiv="Content-Security-Policy" content="' +
      policy.replace("frame-ancestors 'none'; ", "") +
      '">',
  );
  await writeFile("dist/account.html", account);
  await cp("tools/editorial-admin.mjs", "dist/admin/admin.mjs");
  const css = await readFile("tools/editorial-admin.css", "utf8");
  await writeFile(
    "dist/admin/admin.css",
    css +
      "\n.member-row{display:flex;align-items:end;gap:16px;flex-wrap:wrap;padding:24px 0;border-bottom:1px solid var(--line,#d7dcdd)}.member-row p{flex:1 1 220px;overflow-wrap:anywhere}.member-row label{display:grid;gap:8px;max-width:100%}.member-row input{max-width:100%}\n",
  );
  console.log(
    enabled
      ? "Online configuration embedded (publishable key only)."
      : "Online routes built; activation requires Supabase configuration.",
  );
}
