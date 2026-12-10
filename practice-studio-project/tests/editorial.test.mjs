import test from "node:test";
import assert from "node:assert/strict";
import {
  normalizePublication,
  publicPublication,
  validateAttachment,
  commerceSettings,
} from "../src/editorial.mjs";
import { readCatalog } from "../src/catalog.mjs";
const song = {
  id: "canto-original",
  title: "Canto original",
  artist: "WLS",
  format: "full-chart",
  status: "draft",
  access: "free",
  key: "D",
  bpm: 72,
  meter: "6/8",
  rightsConfirmed: true,
};
test("editorial preserves unknown musical data and validates identifiers, meter, tempo and prices", () => {
  assert.equal(normalizePublication(song).meter, "6/8");
  assert.equal(normalizePublication({ ...song, bpm: "" }).bpm, null);
  for (const patch of [
    { id: "../escape" },
    { bpm: 999 },
    { meter: "4/0" },
    { price: -1 },
    { title: "" },
  ])
    assert.throws(() => normalizePublication({ ...song, ...patch }));
});
test("paid publication exposes only preview and Gumroad; draft and private originals never enter the catalog", () => {
  const p = normalizePublication({
    ...song,
    access: "paid",
    status: "published",
    price: 19.99,
    published: "2026-12-08",
    gumroadURL: "https://edwin.gumroad.com/l/chart",
    previewText: "Muestra breve",
    privateDocument: "secret.pdf",
    document: { path: ".data/private.pdf" },
  });
  const pub = publicPublication(p);
  assert.equal(pub.gumroadURL, "https://edwin.gumroad.com/l/chart");
  assert.equal(pub.url, undefined);
  assert.equal(pub.document, undefined);
  assert.equal(pub.privateDocument, undefined);
  assert.equal(publicPublication({ ...p, status: "draft" }), null);
  assert.equal(readCatalog([pub], "https://wls.example/")[0].meter, "6/8");
  assert.throws(() => publicPublication({ ...p, rightsConfirmed: false }));
  assert.throws(() =>
    publicPublication({
      ...p,
      gumroadURL: "https://gumroad.com.evil.test/l/a",
    }),
  );
});
test("attachments use verified bytes and reject active documents, mismatched images and unsafe filenames", () => {
  const txt = Buffer.from("Verso\nC   G\nMi canto original");
  assert.equal(
    validateAttachment(
      { name: "canto.txt", data: txt.toString("base64") },
      "document",
    ).extension,
    "txt",
  );
  for (const name of ["../../escape.txt", "song.html", "song.svg", "song.mxl"])
    assert.throws(() =>
      validateAttachment({ name, data: txt.toString("base64") }, "document"),
    );
  assert.throws(() =>
    validateAttachment(
      { name: "cover.png", data: txt.toString("base64") },
      "cover",
    ),
  );
  assert.throws(() =>
    validateAttachment(
      {
        name: "active.xml",
        data: Buffer.from(
          '<!DOCTYPE x [<!ENTITY y SYSTEM "file:///etc/passwd">]><score-partwise/>',
        ).toString("base64"),
      },
      "document",
    ),
  );
});
test("commerce contains only approved Gumroad links and public contact configuration", () => {
  const c = commerceSettings({
    basicURL: "https://wls.gumroad.com/l/basic",
    fullURL: "",
    supportEmail: "music@example.test",
    secret: "DO-NOT-PUBLISH",
  });
  assert.equal(c.secret, undefined);
  assert.equal(c.basicURL, "https://wls.gumroad.com/l/basic");
  for (const basicURL of [
    "javascript:hi",
    "https://gumroad.com@evil.test/l/a",
    "https://gumroad.com/settings",
    "http://gumroad.com/l/a",
  ])
    assert.throws(() => commerceSettings({ basicURL }));
});
