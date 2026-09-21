alter table public.books
  add column if not exists original_language text;

alter table public.books
  add constraint books_original_language_format
  check (original_language is null or original_language ~ '^[a-z]{2,10}$');

update public.books
  set original_language = 'en'
  where qr_code_id = 'harry-potter-philosophers-stone'
    and original_language is null;
