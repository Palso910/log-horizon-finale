-- ============================================================
-- LOG HORIZON — schéma Supabase
-- À exécuter dans : Supabase > SQL Editor (puis seed.sql, puis la dernière ligne avec TON e-mail)
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Tables ----------
create table if not exists site_content (
  id int primary key default 1 check (id = 1),         -- une seule ligne
  data jsonb not null default '{}'::jsonb,              -- slogan, vision, thème, images, légal, FAQ…
  updated_at timestamptz default now()
);

create table if not exists projects (
  id text primary key,
  position int not null default 0,
  name text not null, status text not null default 'En réflexion', tag text default '', icon text default '🚀',
  image_url text default '', logo_url text default '', site_url text default '', button_label text default 'Visiter le site',
  description text default '', details jsonb not null default '[]'::jsonb
);

create table if not exists trends (                      -- sections « tendance » ajoutables depuis l'admin
  id uuid primary key default gen_random_uuid(),
  position int not null default 0,
  kicker text default '', title text not null, body text default '', image_url text default '',
  cta_label text default '', cta_url text default '', published boolean not null default true
);

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  position int not null default 0,
  author text not null, role text default '', text text not null, rating int not null default 5 check (rating between 1 and 5),
  source_url text default '', avatar_url text default '', published boolean not null default true
);

create table if not exists messages (                    -- contact + waitlist (écrit par l'API serveur uniquement)
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact', 'waitlist')),
  name text not null, email text not null, message text default '',
  created_at timestamptz default now()
);

create table if not exists consents (                    -- journal RGPD des choix cookies
  id uuid primary key default gen_random_uuid(),
  choice text not null check (choice in ('all', 'essential')),
  user_agent text default '', created_at timestamptz default now()
);

create table if not exists admins (email text primary key);

-- ---------- Sécurité : fonction « est admin » ----------
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- ---------- Row Level Security : lecture publique, écriture admin ----------
alter table site_content enable row level security;
alter table projects enable row level security;
alter table trends enable row level security;
alter table reviews enable row level security;
alter table messages enable row level security;
alter table consents enable row level security;
alter table admins enable row level security;

create policy "lecture publique" on site_content for select using (true);
create policy "lecture publique" on projects for select using (true);
create policy "lecture publique" on trends for select using (published or is_admin());
create policy "lecture publique" on reviews for select using (published or is_admin());
create policy "admin écrit" on site_content for all using (is_admin()) with check (is_admin());
create policy "admin écrit" on projects for all using (is_admin()) with check (is_admin());
create policy "admin écrit" on trends for all using (is_admin()) with check (is_admin());
create policy "admin écrit" on reviews for all using (is_admin()) with check (is_admin());
create policy "admin lit" on messages for select using (is_admin());
create policy "admin supprime" on messages for delete using (is_admin());
create policy "admin lit" on consents for select using (is_admin());
create policy "admin voit son compte" on admins for select using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
-- (les insertions dans messages / consents passent par l'API serveur avec la clé service_role)

-- ---------- Storage : bucket public « site-media » (logos, couvertures, galerie) ----------
insert into storage.buckets (id, name, public) values ('site-media', 'site-media', true) on conflict (id) do nothing;
create policy "media lecture" on storage.objects for select using (bucket_id = 'site-media');
create policy "media ajout admin" on storage.objects for insert with check (bucket_id = 'site-media' and is_admin());
create policy "media modif admin" on storage.objects for update using (bucket_id = 'site-media' and is_admin());
create policy "media suppression admin" on storage.objects for delete using (bucket_id = 'site-media' and is_admin());

-- ---------- À FAIRE APRÈS avoir créé ton utilisateur (Authentication > Users > Add user) ----------
-- insert into admins (email) values ('TON_EMAIL@exemple.com');
