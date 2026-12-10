import { readFile } from "node:fs/promises";
import vm from "node:vm";
import test from "node:test";
import assert from "node:assert/strict";
import {
  validateCloudConfig,
  requireAdmin,
  remoteCatalog,
} from "../src/cloud.mjs";
import { readCatalog } from "../src/catalog.mjs";
const raw = {
  enabled: true,
  url: "https://project.supabase.co",
  publishableKey: "sb_publishable_12345678901234567890",
  siteURL: "https://studio.example",
  googleEnabled: true,
};
test("cloud config rejects secret keys, mismatched deployment origins and unsafe providers", () => {
  assert.equal(
    validateCloudConfig({ enabled: false }, "https://studio.example"),
    null,
  );
  assert.equal(
    validateCloudConfig(raw, "https://studio.example/account.html")
      .googleEnabled,
    true,
  );
  for (const override of [
    { publishableKey: "sb_secret_NEVER_EXPOSE" },
    { url: "https://evil.example" },
    { url: "https://project.supabase.co/evil" },
    { siteURL: "https://other.example" },
    { siteURL: "http://studio.example" },
  ])
    assert.throws(() =>
      validateCloudConfig({ ...raw, ...override }, "https://studio.example"),
    );
  requireAdmin({ member: { active: true, role: "admin" } });
  for (const m of [
    null,
    { active: false, role: "admin" },
    { active: true, role: "member" },
    { active: true, role: "admin", expires_at: "2000-01-01" },
  ])
    assert.throws(() => requireAdmin({ member: m }));
});
test("remote catalog never signs paid originals and permits only configured storage asset origin", async () => {
  const signed = [];
  const client = {
    from() {
      return {
        select() {
          return this;
        },
        order() {
          return this;
        },
        async limit() {
          return {
            data: [
              {
                item: {
                  id: "paid",
                  title: "Chart",
                  artist: "WLS",
                  format: "full-chart",
                  access: "paid",
                  previewText: "Muestra",
                  price: 19.99,
                  coverPath: "paid/cover.png",
                  previewPath: "paid/sample.pdf",
                  documentPath: "paid/original.pdf",
                },
              },
            ],
          };
        },
      };
    },
    storage: {
      from() {
        return {
          async createSignedUrl(path) {
            signed.push(path);
            return {
              data: {
                signedUrl:
                  "https://project.supabase.co/storage/v1/object/sign/wls-editorial/" +
                  path +
                  "?token=example",
              },
            };
          },
        };
      },
    },
  };
  const cloud = { client };
  const rows = await remoteCatalog(cloud);
  assert.equal(rows[0].url, "");
  assert.deepEqual(signed, ["paid/cover.png", "paid/sample.pdf"]);
  const [item] = readCatalog(rows, "https://studio.example", {
    assetOrigin: "https://project.supabase.co",
  });
  assert.equal(item.documentPath, "");
  assert.throws(() => readCatalog(rows, "https://studio.example"));
  assert.throws(() =>
    readCatalog(
      [
        {
          ...rows[0],
          coverImage: "https://project.supabase.co/auth/v1/anything",
        },
      ],
      "https://studio.example",
      { assetOrigin: "https://project.supabase.co" },
    ),
  );
});

test("official browser SDK exposes its client when loaded as a classic script", async () => {
  const context = vm.createContext({
    WebSocket,
    crypto,
    TextDecoder,
    TextEncoder,
    URL,
    URLSearchParams,
    Headers,
    Request,
    Response,
    fetch,
    setTimeout,
    clearTimeout,
    console,
  });
  vm.runInContext(
    await readFile(
      new URL(
        "../node_modules/@supabase/supabase-js/dist/umd/supabase.js",
        import.meta.url,
      ),
      "utf8",
    ),
    context,
  );
  assert.equal(typeof context.supabase?.createClient, "function");
  const client = context.supabase.createClient(
    "https://example.supabase.co",
    "sb_publishable_12345678901234567890",
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    },
  );
  assert.equal(typeof client.auth.signInWithOtp, "function");
  assert.equal(typeof client.auth.exchangeCodeForSession, "function");
});
