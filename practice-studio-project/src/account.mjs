import { getCloud, unwrap, accountAccess } from "./cloud.mjs";
const $ = (id) => document.getElementById(id);
let cloud,
  email = "",
  sending = false,
  notice = "";
function message(text, error = false) {
  $("account-status").textContent = text;
  $("account-status").dataset.error = String(error);
}
async function render() {
  const account = await accountAccess(cloud.client);
  $("signin").hidden = !!account;
  $("session").hidden = !account;
  if (!account) {
    message(notice || "Elige cómo quieres entrar.");
    return;
  }
  $("identity").textContent = account.user.email;
  const m = account.member;
  $("access").textContent = !m
    ? "Tu acceso está desactivado o ha vencido. Contacta al administrador."
    : `${m.role === "admin" ? "Administrador" : m.plan === "full" ? "Acceso Full" : "Acceso de prueba"}${m.expires_at ? " · Hasta " + new Date(m.expires_at).toLocaleDateString("es") : ""}`;
  $("admin-link").hidden = m?.role !== "admin";
  message(notice || "Sesión iniciada.");
}
async function run(fn) {
  if (sending) return;
  sending = true;
  for (const b of document.querySelectorAll("button")) b.disabled = true;
  try {
    await fn();
  } catch {
    message(
      "No se pudo completar. Revisa el código o la conexión y vuelve a intentarlo.",
      true,
    );
  } finally {
    sending = false;
    for (const b of document.querySelectorAll("button")) b.disabled = false;
  }
}
try {
  cloud = await getCloud();
  if (!cloud) {
    message(
      "El acceso online todavía no está configurado. Puedes seguir usando el estudio local.",
    );
  } else {
    const params = new URL(location.href).searchParams;
    if (params.has("code")) {
      const code = params.get("code");
      history.replaceState(null, "", location.pathname);
      try {
        unwrap(await cloud.client.auth.exchangeCodeForSession(code));
      } catch {
        notice =
          "El acceso no se completó o caducó. Solicita otro código o vuelve a entrar con Google.";
      }
    } else if (params.has("error")) {
      history.replaceState(null, "", location.pathname);
      notice =
        "El acceso de Google no se completó. Puedes usar correo o intentarlo de nuevo.";
    }
    $("google").hidden = !cloud.config.googleEnabled;
    await render();
    $("email-form").onsubmit = (e) => {
      e.preventDefault();
      run(async () => {
        email = $("email").value.trim();
        unwrap(
          await cloud.client.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: true },
          }),
        );
        $("code-form").hidden = false;
        message(
          "Si el envío está habilitado, recibirás un código. Comprueba también spam.",
        );
        $("code").focus();
      });
    };
    $("code-form").onsubmit = (e) => {
      e.preventDefault();
      run(async () => {
        unwrap(
          await cloud.client.auth.verifyOtp({
            email,
            token: $("code").value.trim(),
            type: "email",
          }),
        );
        $("code").value = "";
        await render();
      });
    };
    $("google").onclick = () =>
      run(async () => {
        unwrap(
          await cloud.client.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: cloud.config.siteURL + "/account.html" },
          }),
        );
      });
    $("logout").onclick = () =>
      run(async () => {
        unwrap(await cloud.client.auth.signOut({ scope: "global" }));
        notice = "";
        await render();
      });
  }
} catch {
  message(
    "No se pudo conectar el acceso online. Revisa la configuración del dominio y vuelve a cargar.",
    true,
  );
}
