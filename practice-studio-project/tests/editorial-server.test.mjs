import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { request } from "node:http";
import { startEditorialServer } from "../tools/editorial-server.mjs";
test("local admin persists drafts, publishes free files, withholds paid originals and rejects CSRF/conflicts", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "wls-editorial-"));
  await mkdir(path.join(root, "src/content"), { recursive: true });
  await mkdir(path.join(root, "dist/content"), { recursive: true });
  await writeFile(path.join(root, "src/content/catalog.json"), "[]");
  await writeFile(path.join(root, "dist/index.html"), "WLS");
  const app = await startEditorialServer({ root, port: 0 });
  try {
    const boot = await (await fetch(app.url + "/api/editorial")).json();
    const headers = {
      "content-type": "application/json",
      origin: app.url,
      "x-wls-token": boot.token,
    };
    const item = {
      id: "original-test",
      title: "Obra original",
      artist: "Prueba",
      format: "full-chart",
      access: "free",
      status: "draft",
      rightsConfirmed: true,
      meter: "3/4",
    };
    const payload = {
      item,
      files: {
        document: {
          name: "original.txt",
          data: Buffer.from("Intro\nC G\nUna obra de prueba").toString(
            "base64",
          ),
        },
      },
    };
    const post = (x, h = headers) =>
      fetch(app.url + "/api/editorial", {
        method: "POST",
        headers: h,
        body: JSON.stringify(x),
      });
    assert.equal(
      (
        await post(payload, {
          "content-type": "application/json",
          origin: "https://evil.test",
        })
      ).status,
      403,
    );
    let response = await post(payload);
    assert.equal(response.status, 200);
    let saved = (await response.json()).item;
    assert.deepEqual(
      JSON.parse(
        await readFile(path.join(root, "src/content/catalog.json"), "utf8"),
      ),
      [],
    );
    response = await post({ item: { ...saved, status: "published" } });
    assert.equal(response.status, 200);
    saved = (await response.json()).item;
    let catalog = JSON.parse(
      await readFile(path.join(root, "src/content/catalog.json"), "utf8"),
    );
    assert.equal(catalog.length, 1);
    assert.equal(catalog[0].meter, "3/4");
    assert.equal(
      (await fetch(app.url + "/" + catalog[0].url.slice(2))).status,
      200,
    );
    assert.equal((await post({ item: { ...item, revision: 0 } })).status, 409);
    const paid = {
      ...item,
      id: "paid-test",
      access: "paid",
      price: 4.99,
      status: "published",
      gumroadURL: "https://wls.gumroad.com/l/test",
      previewText: "Una muestra breve",
    };
    response = await post({ item: paid, files: payload.files });
    assert.equal(response.status, 200);
    const paidSaved = (await response.json()).item;
    catalog = JSON.parse(
      await readFile(path.join(root, "src/content/catalog.json"), "utf8"),
    );
    assert.equal(catalog.find((x) => x.id === "paid-test").url, undefined);
    assert.equal(
      (await fetch(app.url + "/" + paidSaved.document.url.slice(2))).status,
      404,
    );
    assert.equal(
      (await fetch(app.url + "/.data/editorial/store.json")).status,
      404,
    );
    assert.equal((await fetch(app.url + "/admin/")).status, 200);
    const wrongHost = await new Promise((resolve, reject) => {
      const r = request(
        app.url + "/admin/",
        { headers: { host: "evil.test" } },
        (res) => {
          res.resume();
          resolve(res.statusCode);
        },
      );
      r.on("error", reject);
      r.end();
    });
    assert.equal(wrongHost, 421);
    response = await post({ item: { ...saved, status: "withdrawn" } });
    assert.equal(response.status, 200);
    assert.equal(
      JSON.parse(
        await readFile(path.join(root, "src/content/catalog.json"), "utf8"),
      ).length,
      1,
    );
  } finally {
    await app.close();
    await rm(root, { recursive: true, force: true });
  }
});
