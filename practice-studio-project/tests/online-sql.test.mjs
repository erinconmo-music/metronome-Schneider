import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { normalizePublication } from "../src/editorial.mjs";
const admin = "00000000-0000-4000-8000-000000000001",
  member = "00000000-0000-4000-8000-000000000002",
  unverified = "00000000-0000-4000-8000-000000000003";
test("online SQL: permissions, publish/withdraw, private paid originals, conflicts and immediate access revocation", async () => {
  const db = new PGlite();
  try {
    // Test-only Supabase Auth/Storage contract. Production uses Supabase's real schemas.
    await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
   alter default privileges in schema public grant execute on functions to anon,authenticated;
   alter default privileges in schema public grant all on tables to anon,authenticated;
   create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,raw_user_meta_data jsonb);
   create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
   grant usage on schema auth,storage to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;
   create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
   create table storage.objects(id bigint generated always as identity primary key,bucket_id text,name text);
   alter table storage.objects enable row level security; grant select,insert,update,delete on storage.objects to anon,authenticated; grant usage on sequence storage.objects_id_seq to authenticated;`);
    await db.exec(
      await readFile(
        new URL(
          "../supabase/migrations/202612090001_online_editorial.sql",
          import.meta.url,
        ),
        "utf8",
      ),
    );
    await db.query(
      `insert into auth.users values($1,'admin@example.invalid',now(),'{}'),($2,'member@example.invalid',now(),'{"role":"admin","plan":"full"}'),($3,'not-verified@example.invalid',null,'{}')`,
      [admin, member, unverified],
    );
    assert.equal(
      (
        await db.query("select role from wls_members where user_id=$1", [
          member,
        ])
      ).rows[0].role,
      "member",
    );
    await db.query("update wls_members set role='admin' where user_id=$1", [
      admin,
    ]);
    async function as(role, id = "") {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claim.sub',$1,false)", [
        id,
      ]);
      await db.exec("set role " + role);
    }
    const item = normalizePublication({
      id: "obra-propia",
      title: "Obra propia",
      artist: "WLS",
      format: "full-chart",
      previewText: "Texto original",
      rightsConfirmed: true,
      status: "published",
    });
    const save = (x) =>
      db.query("select wls_save_publication($1::jsonb) as item", [
        JSON.stringify(x),
      ]);
    await as("anon");
    await assert.rejects(save(item), /permission denied/);
    await assert.rejects(
      db.query("select wls_asset_path(null, 'x', 'cover')"),
      /permission denied/,
    );
    await as("authenticated", member);
    await assert.rejects(save(item), /administrador/);
    await assert.rejects(
      db.query("update wls_members set role='admin' where user_id=$1", [
        member,
      ]),
      /permission denied/,
    );
    await assert.rejects(
      db.query("select * from wls_list_members()"),
      /Administrador/,
    );
    await as("authenticated", unverified);
    assert.equal(
      (await db.query("select wls_has_access() as ok")).rows[0].ok,
      false,
    );
    await as("authenticated", admin);
    const first = (await save(item)).rows[0].item;
    assert.equal(first.revision, 1);
    await assert.rejects(save(item), /cambió/);
    await as("anon");
    let rows = (await db.query("select item from wls_catalog")).rows;
    assert.equal(rows[0].item.title, item.title);
    assert.equal("rightsNote" in rows[0].item, false);
    await assert.rejects(
      db.query("select * from wls_editorial"),
      /permission denied/,
    );
    await as("authenticated", admin);
    await save({ ...first, status: "withdrawn" });
    await as("anon");
    assert.equal((await db.query("select * from wls_catalog")).rows.length, 0);
    await as("authenticated", admin);
    const asset = {
      url: "./content/editorial/paid-chart/aaaaaaaaaaaaaaaaaaaaaaaa.pdf",
      name: "original.pdf",
      extension: "pdf",
      hash: "a".repeat(64),
      size: 100,
    };
    await db.query(
      "insert into storage.objects(bucket_id,name)values('wls-editorial',$1)",
      ["paid-chart/aaaaaaaaaaaaaaaaaaaaaaaa.pdf"],
    );
    const paid = normalizePublication({
      ...item,
      id: "paid-chart",
      access: "paid",
      price: 19.99,
      gumroadURL: "https://wls.gumroad.com/l/chart",
      document: asset,
    });
    await save(paid);
    await as("anon");
    rows = (await db.query("select item from wls_catalog")).rows;
    assert.equal(rows[0].item.documentPath, "");
    assert.equal(
      JSON.stringify(rows).includes("aaaaaaaaaaaaaaaaaaaaaaaa"),
      false,
    );
    assert.equal(
      (await db.query("select * from storage.objects")).rows.length,
      0,
    );
    await as("authenticated", member);
    assert.equal(
      (await db.query("select * from storage.objects")).rows.length,
      0,
    );
    await assert.rejects(
      db.query(
        "insert into storage.objects(bucket_id,name) values('wls-editorial','evil/aaaaaaaaaaaaaaaaaaaaaaaa.pdf')",
      ),
      /row-level security/,
    );
    await as("authenticated", admin);
    await assert.rejects(
      save({ ...paid, revision: 1, preview: asset }),
      /muestra/,
    );
    await assert.rejects(
      save({
        ...first,
        revision: 2,
        access: "paid",
        price: 4.99,
        gumroadURL: "https://wls.gumroad.com/l/x",
      }),
      /convertirse/,
    );
    await assert.rejects(
      save({ ...paid, revision: 1, gumroadURL: "https://evil.example/l/x" }),
      /Gumroad/,
    );
    await assert.rejects(
      db.query("select wls_set_access($1,false,$2,null)", [admin, "trial"]),
      /propietario/,
    );
    await db.query("select wls_set_access($1,true,$2,now()-interval '1 day')", [
      member,
      "full",
    ]);
    await as("authenticated", member);
    assert.equal((await db.query("select * from wls_members")).rows.length, 0);
    await as("authenticated", admin);
    await db.query("select wls_set_access($1,true,$2,null)", [member, "full"]);
    await as("authenticated", member);
    assert.equal(
      (await db.query("select plan from wls_members")).rows[0].plan,
      "full",
    );
    await as("authenticated", admin);
    await db.query("select wls_set_access($1,false,$2,null)", [
      member,
      "trial",
    ]);
    await as("authenticated", member);
    assert.equal((await db.query("select * from wls_members")).rows.length, 0);
    await as("authenticated", admin);
    assert.equal(
      (await db.query("select * from wls_list_members()")).rows.length,
      3,
    );
    // Reusing an old token after disabling an administrator also fails at the database boundary.
    await as("postgres");
    await db.query("update wls_members set active=false where user_id=$1", [
      admin,
    ]);
    await as("authenticated", admin);
    await assert.rejects(save({ ...paid, revision: 1 }), /administrador/);
  } finally {
    await db.close();
  }
});
