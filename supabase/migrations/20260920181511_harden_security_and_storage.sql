-- Harden Data API grants, RLS, privileged functions, and Storage for LitLab.

create schema if not exists private;

update public.books set is_public = true where is_public is null;
alter table public.books alter column is_public set not null;
alter table public.books alter column created_at set not null;
alter table public.profiles alter column created_at set not null;
alter table public.stripe_events alter column processed_at set not null;

create index if not exists books_created_by_idx on public.books (created_by);
create index if not exists books_public_created_at_idx
  on public.books (created_at desc) where is_public = true;
create index if not exists characters_book_id_idx on public.characters (book_id);
create index if not exists media_book_id_idx on public.media (book_id);
create index if not exists profiles_stripe_customer_id_idx
  on public.profiles (stripe_customer_id) where stripe_customer_id is not null;

-- Profiles: clients may read/update only their own row, and can update only
-- display_name. Billing and role fields remain service-role-only.
drop policy if exists "Own profile access" on public.profiles;
drop policy if exists "Users read own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;

create policy "Users read own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users update own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

-- The book limit is enforced in a private, non-API function. The advisory
-- lock closes the race where two simultaneous inserts could pass the free cap.
drop policy if exists "Insert via RPC" on public.books;
drop function if exists public.can_create_book(uuid);

create or replace function private.can_create_book()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    return false;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(current_user_id::text, 0)
  );

  return
    exists (
      select 1
      from public.profiles
      where id = current_user_id and role in ('creator', 'admin')
    )
    or (
      select count(*)
      from public.books
      where created_by = current_user_id
    ) < 1;
end;
$$;

revoke all on function private.can_create_book() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.can_create_book() to authenticated;

drop policy if exists "Public read" on public.books;
drop policy if exists "Owner update" on public.books;
drop policy if exists "Owner delete" on public.books;
drop policy if exists "Public or owner read books" on public.books;
drop policy if exists "Users create own books within plan" on public.books;
drop policy if exists "Owners update books" on public.books;
drop policy if exists "Owners delete books" on public.books;

create policy "Public or owner read books"
  on public.books for select
  to anon, authenticated
  using (is_public or (select auth.uid()) = created_by);

create policy "Users create own books within plan"
  on public.books for insert
  to authenticated
  with check (
    (select auth.uid()) = created_by
    and (select private.can_create_book())
  );

create policy "Owners update books"
  on public.books for update
  to authenticated
  using ((select auth.uid()) = created_by)
  with check ((select auth.uid()) = created_by);

create policy "Owners delete books"
  on public.books for delete
  to authenticated
  using ((select auth.uid()) = created_by);

revoke all on table public.books from anon, authenticated;
grant select on table public.books to anon, authenticated;
grant insert, update, delete on table public.books to authenticated;

-- Child rows are visible only when their parent book is public or owned by
-- the current user. Write checks always resolve ownership through the parent.
drop policy if exists "Public read characters" on public.characters;
drop policy if exists "Owner manage characters" on public.characters;
drop policy if exists "Readable characters follow book visibility" on public.characters;
drop policy if exists "Owners insert characters" on public.characters;
drop policy if exists "Owners update characters" on public.characters;
drop policy if exists "Owners delete characters" on public.characters;

create policy "Readable characters follow book visibility"
  on public.characters for select
  to anon, authenticated
  using (exists (
    select 1 from public.books
    where books.id = characters.book_id
      and (books.is_public or books.created_by = (select auth.uid()))
  ));

create policy "Owners insert characters"
  on public.characters for insert
  to authenticated
  with check (exists (
    select 1 from public.books
    where books.id = characters.book_id
      and books.created_by = (select auth.uid())
  ));

create policy "Owners update characters"
  on public.characters for update
  to authenticated
  using (exists (
    select 1 from public.books
    where books.id = characters.book_id
      and books.created_by = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.books
    where books.id = characters.book_id
      and books.created_by = (select auth.uid())
  ));

create policy "Owners delete characters"
  on public.characters for delete
  to authenticated
  using (exists (
    select 1 from public.books
    where books.id = characters.book_id
      and books.created_by = (select auth.uid())
  ));

revoke all on table public.characters from anon, authenticated;
grant select on table public.characters to anon, authenticated;
grant insert, update, delete on table public.characters to authenticated;

drop policy if exists "Public read media" on public.media;
drop policy if exists "Owner manage media" on public.media;
drop policy if exists "Readable media follows book visibility" on public.media;
drop policy if exists "Owners insert media" on public.media;
drop policy if exists "Owners update media" on public.media;
drop policy if exists "Owners delete media" on public.media;

create policy "Readable media follows book visibility"
  on public.media for select
  to anon, authenticated
  using (exists (
    select 1 from public.books
    where books.id = media.book_id
      and (books.is_public or books.created_by = (select auth.uid()))
  ));

create policy "Owners insert media"
  on public.media for insert
  to authenticated
  with check (exists (
    select 1 from public.books
    where books.id = media.book_id
      and books.created_by = (select auth.uid())
  ));

create policy "Owners update media"
  on public.media for update
  to authenticated
  using (exists (
    select 1 from public.books
    where books.id = media.book_id
      and books.created_by = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.books
    where books.id = media.book_id
      and books.created_by = (select auth.uid())
  ));

create policy "Owners delete media"
  on public.media for delete
  to authenticated
  using (exists (
    select 1 from public.books
    where books.id = media.book_id
      and books.created_by = (select auth.uid())
  ));

revoke all on table public.media from anon, authenticated;
grant select on table public.media to anon, authenticated;
grant insert, update, delete on table public.media to authenticated;

revoke all on table public.stripe_events from anon, authenticated;
grant select on table public.stripe_events to authenticated;

-- Trigger functions do not need to be callable through the Data API.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)), 120)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Reproducible public buckets with upload constraints.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('covers', 'covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  (
    'lab-materials',
    'lab-materials',
    true,
    26214400,
    array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/ogg', 'video/mp4', 'application/pdf']
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users upload own LitLab files" on storage.objects;
drop policy if exists "Users update own LitLab files" on storage.objects;
drop policy if exists "Users delete own LitLab files" on storage.objects;

create policy "Users upload own LitLab files"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('covers', 'lab-materials')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users update own LitLab files"
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('covers', 'lab-materials')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('covers', 'lab-materials')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users delete own LitLab files"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('covers', 'lab-materials')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
