-- PROFILES (replaces User table, extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'student', -- 'student' | 'creator' | 'admin'
  stripe_customer_id text,
  subscribed boolean not null default false,
  created_at timestamptz default now()
);

-- BOOKS
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  published_year int,
  cover_url text,
  desc_en text,
  desc_ru text,
  desc_ro text,
  desc_fr text,
  plot_summary text,
  is_public boolean default true,
  qr_code_id text unique,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

-- CHARACTERS
create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text,
  description text,
  avatar_url text,
  book_id uuid references public.books(id) on delete cascade
);

-- MEDIA
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  type text not null, -- 'podcast' | 'video' | 'pdf' | 'infographic'
  title text not null,
  author text,
  url text not null,
  duration text,
  book_id uuid references public.books(id) on delete cascade
);

-- STRIPE EVENTS
create table if not exists public.stripe_events (
  id uuid primary key default gen_random_uuid(),
  event_id text unique not null,
  type text not null,
  data jsonb,
  customer_id text,
  processed_at timestamptz default now()
);

-- RPC: Single source of truth for freemium limits
create or replace function public.can_create_book(user_id uuid)
returns boolean language plpgsql security definer as $$
begin
  return (
    exists (
      select 1 from public.profiles
      where id = user_id and role in ('creator', 'admin')
    )
    or
    (select count(*) from public.books where created_by = user_id) < 1
  );
end; $$;

-- RLS: profiles
alter table public.profiles enable row level security;
drop policy if exists "Own profile access" on public.profiles;
create policy "Own profile access" on public.profiles
  for all using (auth.uid() = id);

-- RLS: books
alter table public.books enable row level security;

drop policy if exists "Public read" on public.books;
create policy "Public read" on public.books
  for select using (is_public = true or auth.uid() = created_by);

drop policy if exists "Insert via RPC" on public.books;
create policy "Insert via RPC" on public.books
  for insert with check (public.can_create_book(auth.uid()));

drop policy if exists "Owner update" on public.books;
create policy "Owner update" on public.books
  for update using (auth.uid() = created_by);

drop policy if exists "Owner delete" on public.books;
create policy "Owner delete" on public.books
  for delete using (auth.uid() = created_by);

-- RLS: characters and media (readable by anyone, writable by book owner)
alter table public.characters enable row level security;
drop policy if exists "Public read characters" on public.characters;
create policy "Public read characters" on public.characters for select using (true);
drop policy if exists "Owner manage characters" on public.characters;
create policy "Owner manage characters" on public.characters for all using (
  exists (select 1 from public.books where id = book_id and created_by = auth.uid())
);

alter table public.media enable row level security;
drop policy if exists "Public read media" on public.media;
create policy "Public read media" on public.media for select using (true);
drop policy if exists "Owner manage media" on public.media;
create policy "Owner manage media" on public.media for all using (
  exists (select 1 from public.books where id = book_id and created_by = auth.uid())
);

-- RLS: stripe_events (service role bypasses for writes)
alter table public.stripe_events enable row level security;
drop policy if exists "Admin read logs" on public.stripe_events;
create policy "Admin read logs" on public.stripe_events
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data->>'name');
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
