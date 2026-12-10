-- WLS 3.7. Apply once to a new Supabase project. No secrets in this migration.
begin;
create table public.wls_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('member','admin')),
  active boolean not null default true,
  plan text not null default 'trial' check (plan in ('trial','full')),
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.wls_members enable row level security;
create function public.wls_is_admin() returns boolean language sql stable security definer
set search_path = '' as $$
 select exists (select 1 from public.wls_members m join auth.users u on u.id=m.user_id
 where m.user_id=auth.uid() and m.role='admin' and m.active and u.email_confirmed_at is not null
 and (m.expires_at is null or m.expires_at>now()));
$$;
create function public.wls_has_access() returns boolean language sql stable security definer
set search_path = '' as $$
 select exists (select 1 from public.wls_members m join auth.users u on u.id=m.user_id
 where m.user_id=auth.uid() and m.active and u.email_confirmed_at is not null
 and (m.expires_at is null or m.expires_at>now()));
$$;
revoke all on function public.wls_is_admin(), public.wls_has_access() from public, anon, authenticated;
grant execute on function public.wls_is_admin(), public.wls_has_access() to anon, authenticated;
create policy member_read on public.wls_members for select to authenticated
using ((user_id=auth.uid() and public.wls_has_access()) or public.wls_is_admin());
revoke all on public.wls_members from anon, authenticated;
grant select on public.wls_members to authenticated;
create function public.wls_register_member() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into public.wls_members(user_id) values(new.id); return new; end; $$;
revoke all on function public.wls_register_member() from public, anon, authenticated;
create trigger wls_new_user after insert on auth.users for each row execute function public.wls_register_member();
insert into public.wls_members(user_id) select id from auth.users on conflict do nothing;

create table public.wls_editorial (
 id text primary key check(id ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
 revision integer not null check(revision>0),
 item jsonb not null check(jsonb_typeof(item)='object' and octet_length(item::text)<40000),
 history jsonb not null default '[]',
 ever_free boolean not null default false,
 updated_at timestamptz not null default now()
);
alter table public.wls_editorial enable row level security;
create policy editorial_admin_read on public.wls_editorial for select to authenticated using(public.wls_is_admin());
revoke all on public.wls_editorial from anon, authenticated;
grant select on public.wls_editorial to authenticated;
create table public.wls_catalog (id text primary key references public.wls_editorial(id), item jsonb not null);
alter table public.wls_catalog enable row level security;
create policy catalog_read on public.wls_catalog for select to anon,authenticated using(true);
revoke all on public.wls_catalog from anon,authenticated;
grant select on public.wls_catalog to anon,authenticated;
create table public.wls_commerce (id boolean primary key default true check(id), settings jsonb not null);
insert into public.wls_commerce values(true,'{"provider":"gumroad","mode":"external","basicURL":"","fullURL":"","supportEmail":"","basicPrice":4.99,"fullPrice":19.99}');
alter table public.wls_commerce enable row level security;
create policy commerce_read on public.wls_commerce for select to anon,authenticated using(true);
revoke all on public.wls_commerce from anon,authenticated;
grant select on public.wls_commerce to anon,authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('wls-editorial','wls-editorial',false,8388608,array['image/png','image/jpeg','image/webp','application/pdf','text/plain','application/xml'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
create policy wls_upload on storage.objects for insert to authenticated with check(
 bucket_id='wls-editorial' and public.wls_is_admin() and name ~ '^[a-z0-9][a-z0-9-]{0,79}/[a-f0-9]{24}\.(pdf|txt|xml|png|jpg|jpeg|webp)$');
-- Objects are immutable. No update/delete policy: replacing a file creates a new object.
create policy wls_asset_read on storage.objects for select to anon,authenticated using(
 bucket_id='wls-editorial' and (public.wls_is_admin() or exists (
  select 1 from public.wls_catalog c where name in
  (c.item->>'coverPath',c.item->>'previewPath',c.item->>'documentPath')
 )));

create function public.wls_asset_path(a jsonb, song_id text, slot text) returns text
language plpgsql stable security definer set search_path='' as $$
declare p text;
begin
 if a is null or a='null'::jsonb then return ''; end if;
 p:=substring(a->>'url' from '^\./content/editorial/(.*)$');
 if p is null or split_part(p,'/',1)<>song_id or p !~ '^[a-z0-9][a-z0-9-]{0,79}/[a-f0-9]{24}\.(pdf|txt|xml|png|jpg|jpeg|webp)$'
 or length(coalesce(a->>'name','')) not between 1 and 180 then raise exception 'Archivo no válido'; end if;
 if (slot='cover' and p !~ '\.(png|jpg|jpeg|webp)$') or (slot<>'cover' and p !~ '\.(pdf|txt|xml)$') then raise exception 'Tipo de archivo no permitido'; end if;
 if not exists(select 1 from storage.objects where bucket_id='wls-editorial' and name=p) then raise exception 'Sube primero el archivo'; end if;
 return p;
end; $$;
revoke all on function public.wls_asset_path(jsonb,text,text) from public, anon, authenticated;

create function public.wls_save_publication(payload jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 x jsonb; old public.wls_editorial; song_id text; revision integer; published boolean;
 cover_path text; preview_path text; document_path text; public_item jsonb; hist jsonb; k text;
 allowed text[]:=array['id','title','artist','authors','format','genre','instrumentation','difficulty','key','bpm','meter','duration','description','previewText','status','access','price','currency','youtube','gumroadURL','rightsConfirmed','rightsNote','published','coverImage','preview','document','revision'];
begin
 if not public.wls_is_admin() then raise exception 'Acceso de administrador requerido' using errcode='42501'; end if;
 if jsonb_typeof(payload)<>'object' or octet_length(payload::text)>25000 then raise exception 'Publicación demasiado grande'; end if;
 x:='{}'; foreach k in array allowed loop if payload ? k then x:=x||jsonb_build_object(k,payload->k); end if; end loop;
 song_id:=x->>'id';
 if song_id is null or song_id !~ '^[a-z0-9][a-z0-9-]{0,79}$' or length(btrim(coalesce(x->>'title',''))) not between 1 and 180
 or coalesce(x->>'format','') not in ('full-chart','chord-chart','lead-sheet')
 or coalesce(x->>'status','') not in ('draft','review','published','withdrawn')
 or coalesce(x->>'access','') not in ('free','paid') then raise exception 'Publicación incompleta'; end if;
 foreach k in array array['artist','authors','genre','instrumentation','difficulty','key','meter','duration','description','previewText','rightsNote','youtube','gumroadURL'] loop
  if jsonb_typeof(x->k) is distinct from 'string' then raise exception 'Campo de texto no válido: %',k; end if;
 end loop;
 if length(x->>'artist')>120 or length(x->>'authors')>300 or length(x->>'description')>3000 or length(x->>'previewText')>6000 or length(x->>'rightsNote')>500
 or length(x->>'genre')>80 or length(x->>'instrumentation')>100 or length(x->>'difficulty')>50 or length(x->>'duration')>12
 or ((x->>'key')<>'' and (x->>'key') !~ '^[A-G][#b]?m?$')
 or ((x->>'meter')<>'' and (x->>'meter') !~ '^([1-9]|1[0-6])/(2|4|8|16)$') then raise exception 'Datos musicales no válidos'; end if;
 if (x->>'bpm') is not null and (jsonb_typeof(x->'bpm')<>'number' or (x->>'bpm')::numeric not between 30 and 300) then raise exception 'Tempo no válido'; end if;
 if (x->>'price') is not null and (jsonb_typeof(x->'price')<>'number' or (x->>'price')::numeric not between 0 and 10000 or round((x->>'price')::numeric,2)<>(x->>'price')::numeric) then raise exception 'Precio no válido'; end if;
 if coalesce(x->>'gumroadURL','')<>'' and (x->>'gumroadURL') !~ '^https://([a-zA-Z0-9-]+\.)?gumroad\.com/l/[a-zA-Z0-9_-]+$' then raise exception 'Enlace Gumroad no válido'; end if;
 if coalesce(x->>'youtube','')<>'' and (x->>'youtube') !~ '^https://www\.youtube\.com/watch\?v=[a-zA-Z0-9_-]{11}$' then raise exception 'YouTube no válido'; end if;
 perform pg_advisory_xact_lock(hashtext(song_id));
 select * into old from public.wls_editorial where id=song_id for update;
 if coalesce(old.revision,0)<>coalesce((x->>'revision')::integer,0) then raise exception 'La canción cambió. Recarga antes de guardar.' using errcode='40001'; end if;
 if old.ever_free and x->>'access'='paid' then raise exception 'Un original publicado gratis no puede convertirse en privado.'; end if;
 cover_path:=public.wls_asset_path(x->'coverImage',song_id,'cover');
 preview_path:=public.wls_asset_path(x->'preview',song_id,'preview');
 document_path:=public.wls_asset_path(x->'document',song_id,'document');
 published:=x->>'status'='published';
 if published and ((x->'rightsConfirmed') is distinct from 'true'::jsonb or length(btrim(x->>'artist'))=0) then raise exception 'Confirma los derechos y el artista'; end if;
 if published and x->>'access'='free' and document_path='' and length(btrim(x->>'previewText'))=0 then raise exception 'Añade un documento o texto'; end if;
 if published and x->>'access'='paid' and ((x->>'price') is null or (x->>'price')::numeric<=0 or coalesce(x->>'gumroadURL','')='' or (preview_path='' and length(btrim(x->>'previewText'))=0)) then raise exception 'Faltan precio, Gumroad o muestra'; end if;
 if x->>'access'='paid' and preview_path<>'' and (preview_path=document_path or (x->'preview'->>'hash')=(x->'document'->>'hash')) then raise exception 'La muestra no puede ser el original completo'; end if;
 revision:=coalesce(old.revision,0)+1;
 x:=x||jsonb_build_object('revision',revision,'currency','USD','published',case when published then coalesce(old.item->>'published',to_char(now() at time zone 'America/Bogota','YYYY-MM-DD')) else old.item->>'published' end);
 select coalesce(jsonb_agg(v order by ord),'[]') into hist from jsonb_array_elements(coalesce(old.history,'[]')) with ordinality t(v,ord) where ord>greatest(jsonb_array_length(coalesce(old.history,'[]'))-49,0);
 hist:=hist||jsonb_build_array(jsonb_build_object('revision',revision,'status',x->>'status','at',now(),'actor',auth.uid()));
 insert into public.wls_editorial(id,revision,item,history,ever_free) values(song_id,revision,x,hist,coalesce(old.ever_free,false) or (published and x->>'access'='free'))
 on conflict(id) do update set revision=excluded.revision,item=excluded.item,history=excluded.history,ever_free=excluded.ever_free,updated_at=now();
 if published then
  public_item:=x-array['rightsConfirmed','rightsNote','coverImage','preview','document','status'];
  public_item:=public_item||jsonb_build_object('editorial',true,'coverPath',cover_path,'previewPath',preview_path,'documentPath',case when x->>'access'='free' then document_path else '' end,
  'resourceName',case when x->>'access'='free' then x->'document'->>'name' else '' end,
  'resourceExtension',case when x->>'access'='free' then x->'document'->>'extension' else '' end);
  insert into public.wls_catalog values(song_id,public_item) on conflict(id) do update set item=excluded.item;
 else delete from public.wls_catalog where id=song_id; end if;
 return x||jsonb_build_object('history',hist);
end; $$;
revoke all on function public.wls_save_publication(jsonb) from public, anon, authenticated;
grant execute on function public.wls_save_publication(jsonb) to authenticated;

create function public.wls_save_commerce(payload jsonb) returns void language plpgsql security definer set search_path='' as $$
declare k text; x jsonb;
begin
 if not public.wls_is_admin() then raise exception 'Administrador requerido' using errcode='42501'; end if;
 foreach k in array array['basicURL','fullURL'] loop
 if coalesce(payload->>k,'')<>'' and (payload->>k) !~ '^https://([a-zA-Z0-9-]+\.)?gumroad\.com/l/[a-zA-Z0-9_-]+$' then raise exception 'Enlace Gumroad no válido'; end if;
 end loop;
 if length(coalesce(payload->>'supportEmail',''))>254 or (coalesce(payload->>'supportEmail','')<>'' and (payload->>'supportEmail') !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') then raise exception 'Correo no válido'; end if;
 x:=jsonb_build_object('provider','gumroad','mode','external','basicPrice',4.99,'fullPrice',19.99,'basicURL',coalesce(payload->>'basicURL',''),'fullURL',coalesce(payload->>'fullURL',''),'supportEmail',coalesce(payload->>'supportEmail',''));
 update public.wls_commerce set settings=x where id;
end; $$;
revoke all on function public.wls_save_commerce(jsonb) from public, anon, authenticated;
grant execute on function public.wls_save_commerce(jsonb) to authenticated;

create table public.wls_access_audit(id bigint generated always as identity primary key, actor uuid not null, target uuid not null, details jsonb not null, at timestamptz not null default now());
alter table public.wls_access_audit enable row level security;
revoke all on public.wls_access_audit from anon,authenticated;
create function public.wls_list_members() returns table(user_id uuid,email text,role text,active boolean,plan text,expires_at timestamptz)
language plpgsql stable security definer set search_path='' as $$
begin
 if not public.wls_is_admin() then raise exception 'Administrador requerido' using errcode='42501'; end if;
 return query select m.user_id,u.email::text,m.role,m.active,m.plan,m.expires_at from public.wls_members m join auth.users u on u.id=m.user_id order by m.created_at desc limit 1000;
end; $$;
create function public.wls_set_access(target uuid, enabled boolean, tier text, until_at timestamptz default null) returns void
language plpgsql security definer set search_path='' as $$
begin
 if not public.wls_is_admin() then raise exception 'Administrador requerido' using errcode='42501'; end if;
 if tier not in ('trial','full') or enabled is null then raise exception 'Plan no válido'; end if;
 if not exists(select 1 from public.wls_members where user_id=target and role='member') then raise exception 'Los administradores se gestionan desde el propietario del proyecto'; end if;
 update public.wls_members set active=enabled,plan=tier,expires_at=until_at where user_id=target;
 insert into public.wls_access_audit(actor,target,details) values(auth.uid(),target,jsonb_build_object('active',enabled,'plan',tier,'expires_at',until_at));
end; $$;
revoke all on function public.wls_list_members(),public.wls_set_access(uuid,boolean,text,timestamptz) from public, anon, authenticated;
grant execute on function public.wls_list_members(),public.wls_set_access(uuid,boolean,text,timestamptz) to authenticated;
commit;
