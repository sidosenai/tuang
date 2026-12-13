-- TUANG: jalankan sekali di Supabase > SQL Editor
create table if not exists public.tuang_docs (
  user_id    uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  kind       text        not null,
  id         text        not null,
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);

alter table public.tuang_docs enable row level security;

-- Izin akses untuk pengguna yang sudah login (wajib di project Supabase baru)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.tuang_docs to authenticated;

-- Setiap pengguna hanya bisa membaca dan mengubah barisnya sendiri
drop policy if exists "tuang_own_rows" on public.tuang_docs;
create policy "tuang_own_rows" on public.tuang_docs
  for all to authenticated
  using      (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create or replace function public.tuang_touch() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists tuang_touch on public.tuang_docs;
create trigger tuang_touch before update on public.tuang_docs
  for each row execute function public.tuang_touch();
