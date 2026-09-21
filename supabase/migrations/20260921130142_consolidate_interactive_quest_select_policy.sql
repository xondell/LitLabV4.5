drop policy if exists "Owners manage interactive quests" on public.interactive_quests;

create policy "Owners insert interactive quests"
  on public.interactive_quests for insert
  to authenticated
  with check (
    exists (
      select 1 from public.books
      where books.id = interactive_quests.book_id
        and books.created_by = (select auth.uid())
    )
  );

create policy "Owners update interactive quests"
  on public.interactive_quests for update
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

create policy "Owners delete interactive quests"
  on public.interactive_quests for delete
  to authenticated
  using (
    exists (
      select 1 from public.books
      where books.id = interactive_quests.book_id
        and books.created_by = (select auth.uid())
    )
  );
