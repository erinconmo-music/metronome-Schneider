import { getCloud, unwrap, accountAccess, requireAdmin } from "./cloud.mjs";
import { validateAttachment } from "./editorial.mjs";
let connected;
async function admin() {
  const cloud = (connected ||= await getCloud());
  if (!cloud)
    throw Error(
      "El administrador online aún no está conectado. Configura el proyecto y vuelve a cargar.",
    );
  requireAdmin(await accountAccess(cloud.client));
  return cloud;
}
export async function bootstrap() {
  const cloud = await admin();
  const rows = unwrap(
    await cloud.client
      .from("wls_editorial")
      .select("item,history")
      .order("updated_at", { ascending: false })
      .limit(500),
  );
  const settings = unwrap(
    await cloud.client
      .from("wls_commerce")
      .select("settings")
      .eq("id", true)
      .single(),
  ).settings;
  await renderMembers(cloud);
  return {
    items: rows.map((x) => ({ ...x.item, history: x.history })),
    settings,
    online: true,
  };
}
async function upload(cloud, songId, slot, file) {
  const value = validateAttachment(file, slot);
  const digest = await crypto.subtle.digest("SHA-256", value.bytes);
  const hash = Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 24);
  const path = `${songId}/${suffix}.${value.extension}`;
  const contentType = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    pdf: "application/pdf",
    txt: "text/plain",
    xml: "application/xml",
  }[value.extension];
  unwrap(
    await cloud.client.storage
      .from("wls-editorial")
      .upload(path, value.bytes, { contentType, upsert: false }),
  );
  return {
    url: `./content/editorial/${path}`,
    name: value.name,
    extension: value.extension,
    hash,
    size: value.size,
  };
}
export async function post(payload) {
  const cloud = await admin();
  if (payload.settings) {
    unwrap(
      await cloud.client.rpc("wls_save_commerce", {
        payload: payload.settings,
      }),
    );
    return {};
  }
  const item = { ...payload.item };
  for (const [slot, file] of Object.entries(payload.files || {})) {
    if (!["cover", "document", "preview"].includes(slot))
      throw Error("Adjunto no permitido.");
    item[slot === "cover" ? "coverImage" : slot] = await upload(
      cloud,
      item.id,
      slot,
      file,
    );
  }
  const data = unwrap(
    await cloud.client.rpc("wls_save_publication", { payload: item }),
  );
  return { item: data };
}
async function renderMembers(cloud) {
  const root = document.getElementById("members-list");
  if (!root) return;
  const rows = unwrap(await cloud.client.rpc("wls_list_members"));
  root.replaceChildren();
  for (const member of rows) {
    const form = document.createElement("form");
    form.className = "member-row";
    const identity = document.createElement("p");
    identity.textContent = member.email;
    form.append(identity);
    const role = document.createElement("span");
    role.textContent = member.role === "admin" ? "Administrador" : "Miembro";
    form.append(role);
    if (member.role === "admin") {
      root.append(form);
      continue;
    }
    const label = (title, input) => {
      const label = document.createElement("label");
      label.append(document.createTextNode(title), input);
      form.append(label);
      return input;
    };
    const active = label("Acceso activo", document.createElement("input"));
    active.type = "checkbox";
    active.checked = member.active;
    const tier = label("Plan", document.createElement("select"));
    for (const [value, title] of [
      ["trial", "Prueba"],
      ["full", "Full"],
    ]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = title;
      tier.append(option);
    }
    tier.value = member.plan;
    const until = label(
      "Vence el · hora local",
      document.createElement("input"),
    );
    until.type = "datetime-local";
    if (member.expires_at) {
      const d = new Date(member.expires_at);
      until.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
    }
    const b = document.createElement("button");
    b.textContent = "Guardar acceso";
    b.type = "submit";
    form.append(b);
    form.onsubmit = async (e) => {
      e.preventDefault();
      b.disabled = true;
      const status = document.getElementById("members-status");
      try {
        unwrap(
          await cloud.client.rpc("wls_set_access", {
            target: member.user_id,
            enabled: active.checked,
            tier: tier.value,
            until_at: until.value ? new Date(until.value).toISOString() : null,
          }),
        );
        status.textContent = `Acceso actualizado para ${member.email}.`;
        await renderMembers(cloud);
      } catch {
        status.textContent =
          "No se pudo guardar. Revisa tus permisos y la conexión.";
      } finally {
        b.disabled = false;
      }
    };
    root.append(form);
  }
  if (!rows.length) root.textContent = "Todavía no hay usuarios registrados.";
}
