-- Jalankan sekali di Supabase: SQL Editor > New query > Run
create table public.players (
  id uuid primary key references auth.users on delete cascade,
  name text unique not null check (name ~ '^[a-z0-9_]{3,12}$'),
  level int not null default 1
);
create table public.saves (
  id uuid primary key references auth.users on delete cascade,
  data jsonb not null default '{}'
);
create table public.friends (
  a uuid not null references public.players on delete cascade,
  b uuid not null references public.players on delete cascade,
  status text not null default 'pending' check (status in ('pending','ok')),
  primary key (a, b), check (a <> b)
);
alter table public.players enable row level security;
alter table public.saves enable row level security;
alter table public.friends enable row level security;

create policy lihat_pemain on public.players for select to authenticated using (true);
create policy buat_profil on public.players for insert to authenticated
  with check (id = auth.uid() and name = split_part(auth.jwt() ->> 'email', '@', 1));
create policy ubah_profil on public.players for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy simpanan_sendiri on public.saves for all to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy lihat_teman on public.friends for select to authenticated using (auth.uid() in (a, b));
create policy minta_teman on public.friends for insert to authenticated with check (a = auth.uid() and status = 'pending');
create policy terima_teman on public.friends for update to authenticated using (b = auth.uid()) with check (b = auth.uid());
create policy hapus_teman on public.friends for delete to authenticated using (auth.uid() in (a, b));

grant select, insert on public.players to authenticated;
grant update (level) on public.players to authenticated;
grant select, insert, update on public.saves to authenticated;
grant select, insert, delete on public.friends to authenticated;
grant update (status) on public.friends to authenticated;
