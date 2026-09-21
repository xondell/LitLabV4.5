revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

drop policy if exists "Admin read logs" on public.stripe_events;
create policy "Admin read logs"
on public.stripe_events
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  )
);
