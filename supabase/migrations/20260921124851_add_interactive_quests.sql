create table if not exists public.interactive_quests (
  book_id uuid primary key references public.books(id) on delete cascade,
  title jsonb not null check (jsonb_typeof(title) = 'object'),
  subtitle jsonb not null check (jsonb_typeof(subtitle) = 'object'),
  questions jsonb not null check (jsonb_typeof(questions) = 'array'),
  created_at timestamptz not null default now()
);

alter table public.interactive_quests enable row level security;

drop policy if exists "Public read interactive quests" on public.interactive_quests;
create policy "Public read interactive quests"
  on public.interactive_quests for select
  to anon, authenticated
  using (true);

drop policy if exists "Owners manage interactive quests" on public.interactive_quests;
create policy "Owners manage interactive quests"
  on public.interactive_quests for all
  to authenticated
  using (
    exists (
      select 1 from public.books
      where books.id = interactive_quests.book_id
        and books.created_by = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.books
      where books.id = interactive_quests.book_id
        and books.created_by = (select auth.uid())
    )
  );

revoke all on table public.interactive_quests from anon, authenticated;
grant select on table public.interactive_quests to anon, authenticated;
grant insert, update, delete on table public.interactive_quests to authenticated;
