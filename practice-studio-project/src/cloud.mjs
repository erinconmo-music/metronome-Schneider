// The SDK is installed and served by our build, never loaded from a third-party CDN.
let pending;
export function validateCloudConfig(raw, pageURL) {
  if (!raw?.enabled) return null;
  const url = new URL(raw.url),
    site = new URL(raw.siteURL),
    page = new URL(pageURL);
  if (
    url.protocol !== "https:" ||
    !/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname) ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password ||
    url.port
  )
    throw Error(
      "La URL del servicio no es válida. Revisa la configuración de publicación.",
    );
  if (
    site.protocol !== "https:" ||
    site.origin !== page.origin ||
    site.pathname !== "/" ||
    site.search ||
    site.hash ||
    site.username ||
    site.password
  )
    throw Error(
      "Esta copia no corresponde al dominio configurado. Abre la web publicada.",
    );
  if (!/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(raw.publishableKey || ""))
    throw Error(
      "Configura una clave pública publishable; nunca una clave secreta.",
    );
  return {
    url: url.origin,
    publishableKey: raw.publishableKey,
    siteURL: site.origin,
    googleEnabled: raw.googleEnabled === true,
  };
}
export async function getCloud() {
  return (pending ||= (async () => {
    const res = await fetch(new URL("./cloud-config.json", import.meta.url), {
      cache: "no-store",
    });
    if (!res.ok)
      throw Error(
        "No se pudo cargar la configuración. Recarga para volver a intentarlo.",
      );
    const config = validateCloudConfig(await res.json(), location.href);
    if (!config) return null;
    // The vendor build declares a global var and must run as a classic script.
    if (!globalThis.supabase)
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = new URL("./vendor/supabase.js", import.meta.url).href;
        script.onload = resolve;
        script.onerror = () =>
          reject(Error("No se pudo cargar el acceso. Recarga la página."));
        document.head.append(script);
      });
    if (typeof globalThis.supabase?.createClient !== "function")
      throw Error("No se pudo iniciar el servicio de acceso.");
    const client = globalThis.supabase.createClient(
      config.url,
      config.publishableKey,
      {
        auth: {
          flowType: "pkce",
          persistSession: true,
          storage: sessionStorage,
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      },
    );
    return { client, config };
  })());
}
export function unwrap(result) {
  if (result.error)
    throw Error(result.error.message || "No se pudo completar la operación.");
  return result.data;
}
export async function accountAccess(client) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  const member = unwrap(
    await client
      .from("wls_members")
      .select("role,active,plan,expires_at")
      .eq("user_id", data.user.id)
      .maybeSingle(),
  );
  return { user: data.user, member };
}
export function requireAdmin(account) {
  if (
    !account?.member?.active ||
    account.member.role !== "admin" ||
    (account.member.expires_at &&
      Date.parse(account.member.expires_at) <= Date.now())
  )
    throw Error("Tu cuenta no tiene acceso de administrador activo.");
}
export async function remoteCatalog(cloud) {
  const rows = unwrap(
    await cloud.client
      .from("wls_catalog")
      .select("item")
      .order("id")
      .limit(500),
  );
  const items = [];
  // Bound concurrency and issue short-lived URLs only for server-approved public paths.
  for (let i = 0; i < rows.length; i += 8)
    items.push(
      ...(await Promise.all(
        rows.slice(i, i + 8).map(async ({ item }) => {
          const result = { ...item };
          for (const [pathKey, urlKey] of [
            ["coverPath", "coverImage"],
            ["previewPath", "previewURL"],
            ["documentPath", "url"],
          ]) {
            result[urlKey] = "";
            if (
              item[pathKey] &&
              !(pathKey === "documentPath" && item.access === "paid")
            )
              result[urlKey] = unwrap(
                await cloud.client.storage
                  .from("wls-editorial")
                  .createSignedUrl(item[pathKey], 60),
              ).signedUrl;
          }
          return result;
        }),
      )),
    );
  return items;
}
export async function loadCommerce() {
  const cloud = await getCloud();
  if (cloud)
    return unwrap(
      await cloud.client
        .from("wls_commerce")
        .select("settings")
        .eq("id", true)
        .single(),
    ).settings;
  const r = await fetch(new URL("./content/commerce.json", import.meta.url), {
    cache: "no-cache",
  });
  if (!r.ok) throw Error("No se pudieron cargar los enlaces comerciales.");
  return r.json();
}
