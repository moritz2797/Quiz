-- Komplette Einrichtung für die Quizshow. Mehrfach ausführbar.
create table if not exists public.questions (id text primary key, data jsonb);
create table if not exists public.files (id uuid primary key, kind text, name text, type text, size bigint);
create table if not exists public.settings (key text primary key, value text);
alter table public.questions enable row level security;
alter table public.files enable row level security;
alter table public.settings enable row level security;
insert into storage.buckets (id, name, public) values ('quiz','quiz',false) on conflict (id) do nothing;

drop policy if exists "nur angemeldet" on public.questions;
drop policy if exists "nur angemeldet" on public.files;
drop policy if exists "nur angemeldet" on public.settings;
drop policy if exists "quiz dateien" on storage.objects;
drop policy if exists "quiz lesen" on realtime.messages;
drop policy if exists "quiz senden" on realtime.messages;
create policy "nur angemeldet" on public.questions for all to authenticated using (true) with check (true);
create policy "nur angemeldet" on public.files for all to authenticated using (true) with check (true);
create policy "nur angemeldet" on public.settings for all to authenticated using (true) with check (true);
create policy "quiz dateien" on storage.objects for all to authenticated using (bucket_id = 'quiz') with check (bucket_id = 'quiz');
create policy "quiz lesen" on realtime.messages for select to authenticated using (realtime.topic() = 'quiz');
create policy "quiz senden" on realtime.messages for insert to authenticated with check (realtime.topic() = 'quiz');
