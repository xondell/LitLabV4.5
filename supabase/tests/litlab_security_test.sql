BEGIN;
SELECT plan(15);

SELECT is(
  (SELECT count(*)::int FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relname IN ('profiles', 'books', 'characters', 'media', 'stripe_events')
     AND c.relrowsecurity),
  5,
  'RLS is enabled on every exposed application table'
);

SELECT is(has_table_privilege('anon', 'public.profiles', 'SELECT'), false, 'anon cannot read profiles');
SELECT is(has_table_privilege('authenticated', 'public.profiles', 'SELECT'), true, 'users can read own profile through RLS');
SELECT is(has_table_privilege('authenticated', 'public.profiles', 'INSERT'), false, 'users cannot insert profiles');
SELECT is(has_column_privilege('authenticated', 'public.profiles', 'role', 'UPDATE'), false, 'users cannot update roles');
SELECT is(has_column_privilege('authenticated', 'public.profiles', 'display_name', 'UPDATE'), true, 'users can update display name');
SELECT is(has_table_privilege('anon', 'public.books', 'SELECT'), true, 'anon can read public books through RLS');
SELECT is(has_table_privilege('anon', 'public.books', 'INSERT'), false, 'anon cannot create books');
SELECT is(has_table_privilege('authenticated', 'public.books', 'INSERT'), true, 'authenticated users can create books through RLS');
SELECT is(to_regprocedure('private.can_create_book()') IS NOT NULL, true, 'plan enforcement function is private');
SELECT is(to_regprocedure('public.can_create_book(uuid)') IS NULL, true, 'legacy exposed plan function was removed');
SELECT is((SELECT count(*)::int FROM storage.buckets WHERE id IN ('covers', 'lab-materials')), 2, 'required buckets exist');
SELECT is(
  (SELECT count(*)::int FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects'
   AND policyname = 'Users upload own LitLab files'),
  1,
  'owner-scoped upload policy exists'
);
SELECT is(has_function_privilege('anon', 'public.handle_new_user()', 'EXECUTE'), false, 'signup trigger is not exposed to anon');
SELECT is(has_table_privilege('anon', 'public.stripe_events', 'SELECT'), false, 'Stripe events are private');

SELECT * FROM finish();
ROLLBACK;
