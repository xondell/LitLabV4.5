'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

const DEFAULT_PAGE_SIZE = 12;
const MAX_PAGE_SIZE = 50;
const MAX_COVER_SIZE = 5 * 1024 * 1024;
const MAX_MEDIA_SIZE = 25 * 1024 * 1024;
const ALLOWED_MEDIA_TYPES = new Set([
  'podcast',
  'video',
  'pdf_game',
  'infographic',
]);

type BookRow = Database['public']['Tables']['books']['Row'];
type CharacterRow = Database['public']['Tables']['characters']['Row'];
type MediaRow = Database['public']['Tables']['media']['Row'];
type InteractiveQuestRow = Database['public']['Tables']['interactive_quests']['Row'];
type BookQueryRow = BookRow & {
  characters: CharacterRow[] | null;
  media: MediaRow[] | null;
  interactive_quests: InteractiveQuestRow | InteractiveQuestRow[] | null;
};

interface BookFilters {
  search?: string;
  page?: number;
  perPage?: number;
}

interface CharacterInput {
  name: string;
  role: string;
  description: string;
}

interface MediaInput {
  type: string;
  title: string;
  author: string;
  url: string;
  duration: string;
}

export interface CharacterData {
  id: string;
  name: string;
  role: string | null;
  description: string | null;
  avatarUrl: string | null;
}

export interface MediaData {
  id: string;
  type: string;
  title: string;
  author: string | null;
  url: string;
  duration: string | null;
}

export interface InteractiveQuestionData {
  question: Record<string, string>;
  options: Record<string, string[]>;
  correctIndex: number;
  explanation: Record<string, string>;
}

export interface InteractiveQuestData {
  title: Record<string, string>;
  subtitle: Record<string, string>;
  questions: InteractiveQuestionData[];
}

export interface PublicBook {
  id: string;
  qrCodeId: string | null;
  title: string;
  author: string;
  originalLanguage: string | null;
  publishedYear: number | null;
  coverUrl: string | null;
  description: string | null;
  plotSummary?: string | null;
  userName?: string | null;
  characters?: CharacterData[];
  media?: MediaData[];
  interactiveQuest?: InteractiveQuestData | null;
}

export interface UserBook {
  id: string;
  title: string;
  author: string;
  published_year: number | null;
  cover_url: string | null;
  desc_en: string | null;
  isPublic: boolean;
  created_at: string;
}

const cleanText = (value: FormDataEntryValue | null, maxLength: number) =>
  typeof value === 'string' ? value.trim().slice(0, maxLength) : '';

const normalizeSearch = (value: string) =>
  value
    .trim()
    .slice(0, 100)
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ');

const parseArray = <T>(
  value: FormDataEntryValue | null,
  isValid: (item: unknown) => item is T,
  maxItems: number,
): T[] => {
  if (typeof value !== 'string' || !value) return [];

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length > maxItems) return [];
    return parsed.filter(isValid);
  } catch {
    return [];
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isLocalizedText = (value: unknown): value is Record<string, string> =>
  isRecord(value) && Object.values(value).every((item) => typeof item === 'string');

const isLocalizedOptions = (value: unknown): value is Record<string, string[]> =>
  isRecord(value) && Object.values(value).every(
    (items) => Array.isArray(items) && items.every((item) => typeof item === 'string'),
  );

const mapInteractiveQuest = (quest: InteractiveQuestRow | undefined): InteractiveQuestData | null => {
  if (!quest || !isLocalizedText(quest.title) || !isLocalizedText(quest.subtitle) || !Array.isArray(quest.questions)) {
    return null;
  }

  const questions = quest.questions.flatMap((item): InteractiveQuestionData[] => {
    const correctIndex = isRecord(item) ? item.correct_index : undefined;
    if (!isRecord(item) || !isLocalizedText(item.question) || !isLocalizedOptions(item.options) ||
      typeof correctIndex !== 'number' || !Number.isInteger(correctIndex) || !isLocalizedText(item.explanation)) {
      return [];
    }
    return [{
      question: item.question,
      options: item.options,
      correctIndex,
      explanation: item.explanation,
    }];
  });

  return questions.length === quest.questions.length
    ? { title: quest.title, subtitle: quest.subtitle, questions }
    : null;
};

const isCharacterInput = (value: unknown): value is CharacterInput =>
  isRecord(value) &&
  typeof value.name === 'string' &&
  typeof value.role === 'string' &&
  typeof value.description === 'string';

const isMediaInput = (value: unknown): value is MediaInput =>
  isRecord(value) &&
  typeof value.type === 'string' &&
  ALLOWED_MEDIA_TYPES.has(value.type) &&
  typeof value.title === 'string' &&
  typeof value.author === 'string' &&
  typeof value.url === 'string' &&
  typeof value.duration === 'string';

const isSafeExternalUrl = (value: string) => {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const extensionForMime = (mime: string) => {
  const extensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'audio/mpeg': 'mp3',
    'audio/ogg': 'ogg',
    'video/mp4': 'mp4',
    'application/pdf': 'pdf',
  };
  return extensions[mime];
};

const storageObjectFromPublicUrl = (
  value: string | null,
): { bucket: 'covers' | 'lab-materials'; path: string } | null => {
  if (!value) return null;
  try {
    const pathname = new URL(value).pathname;
    const marker = '/storage/v1/object/public/';
    const markerIndex = pathname.indexOf(marker);
    if (markerIndex < 0) return null;
    const [bucket, ...pathParts] = pathname.slice(markerIndex + marker.length).split('/');
    if (bucket !== 'covers' && bucket !== 'lab-materials') return null;
    const path = pathParts.map(decodeURIComponent).join('/');
    return path ? { bucket, path } : null;
  } catch {
    return null;
  }
};

const mapBook = (book: BookQueryRow, locale = 'en'): PublicBook => {
  const localizedDescription = {
    en: book.desc_en,
    ru: book.desc_ru,
    ro: book.desc_ro,
    fr: book.desc_fr,
  }[locale] ?? book.desc_en;

  return {
    id: book.id,
    qrCodeId: book.qr_code_id,
    title: book.title,
    author: book.author,
    originalLanguage: book.original_language,
    publishedYear: book.published_year,
    coverUrl: book.cover_url,
    description: localizedDescription,
    plotSummary: book.plot_summary,
    characters: (book.characters ?? []).map((character) => ({
      id: character.id,
      name: character.name,
      role: character.role,
      description: character.description,
      avatarUrl: character.avatar_url,
    })),
    media: (book.media ?? []).map((item) => ({
      id: item.id,
      type: item.type,
      title: item.title,
      author: item.author,
      url: item.url,
      duration: item.duration,
    })),
    interactiveQuest: mapInteractiveQuest(
      Array.isArray(book.interactive_quests)
        ? book.interactive_quests[0]
        : book.interactive_quests ?? undefined,
    ),
  };
};

export async function getBooks(
  filters: BookFilters = {},
): Promise<{
  books: PublicBook[];
  total: number;
  page: number;
  totalPages: number;
}> {
  const supabase = await createClient();
  const page = Math.max(1, Math.trunc(filters.page ?? 1));
  const perPage = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Math.trunc(filters.perPage ?? DEFAULT_PAGE_SIZE)),
  );
  const search = filters.search ? normalizeSearch(filters.search) : '';

  let query = supabase
    .from('books')
    .select('*, characters(*), media(*), interactive_quests(*)', {
      count: 'exact',
    })
    .eq('is_public', true);

  if (search) {
    query = query.or(`title.ilike.%${search}%,author.ilike.%${search}%`);
  }

  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range((page - 1) * perPage, page * perPage - 1);

  if (error) {
    console.error('getBooks failed:', error.code);
    return { books: [], total: 0, page, totalPages: 0 };
  }

  const books = (data ?? []) as unknown as BookQueryRow[];
  const total = count ?? 0;
  return {
    books: books.map((book) => mapBook(book)),
    total,
    page,
    totalPages: Math.ceil(total / perPage),
  };
}

export async function getBookById(id: string, locale = 'en'): Promise<PublicBook | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('books')
    .select('*, characters(*), media(*), interactive_quests(*)')
    .eq('id', id)
    .single();

  if (error || !data) return null;
  return mapBook(data as unknown as BookQueryRow, locale);
}

export async function getLatestBooks(limit = 4): Promise<PublicBook[]> {
  const safeLimit = Math.min(20, Math.max(1, Math.trunc(limit)));
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('books')
    .select('*, characters(*), media(*), interactive_quests(*)')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(safeLimit);

  if (error || !data) return [];
  return (data as unknown as BookQueryRow[]).map((book) => mapBook(book));
}

export async function getUserBooks(): Promise<{
  books: UserBook[];
  error: string | null;
  count: number;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { books: [], error: 'Not authenticated', count: 0 };

  const { data, count, error } = await supabase
    .from('books')
    .select('*', { count: 'exact' })
    .eq('created_by', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('getUserBooks failed:', error.code);
    return { books: [], error: 'Failed to load books', count: 0 };
  }

  const books = (data ?? []).map((book) => ({
    id: book.id,
    title: book.title,
    author: book.author,
    published_year: book.published_year,
    cover_url: book.cover_url,
    desc_en: book.desc_en,
    isPublic: book.is_public,
    created_at: book.created_at,
  }));

  return { books, error: null, count: count ?? 0 };
}

export async function addBook(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, message: 'You must be logged in to add a book.' };
  }

  const title = cleanText(formData.get('title'), 200);
  const author = cleanText(formData.get('author'), 200);
  const description = cleanText(formData.get('description_en'), 2_000);
  const plotSummary = cleanText(formData.get('plotSummary'), 10_000) || null;
  const yearValue = cleanText(formData.get('published_year'), 4);
  const publishedYear = yearValue ? Number.parseInt(yearValue, 10) : null;
  const originalLanguage = cleanText(formData.get('original_language'), 10).toLowerCase();

  if (!title || !author) {
    return { success: false, message: 'Title and author are required.' };
  }
  if (
    publishedYear !== null &&
    (!Number.isInteger(publishedYear) ||
      publishedYear < 0 ||
      publishedYear > new Date().getFullYear() + 1)
  ) {
    return { success: false, message: 'Published year is invalid.' };
  }
  if (originalLanguage && !/^[a-z]{2,10}$/.test(originalLanguage)) {
    return { success: false, message: 'Original language is invalid.' };
  }

  const [profileResult, countResult] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).single(),
    supabase
      .from('books')
      .select('id', { count: 'exact', head: true })
      .eq('created_by', user.id),
  ]);
  if (profileResult.error || countResult.error) {
    console.error(
      'Plan limit check failed:',
      profileResult.error?.code ?? countResult.error?.code,
    );
    return { success: false, message: 'Unable to verify the account limit.' };
  }
  const hasUnlimitedPlan = ['creator', 'admin'].includes(profileResult.data.role);
  if (!hasUnlimitedPlan && (countResult.count ?? 0) >= 1) {
    return { success: false, message: 'limit_reached' };
  }

  const characters = parseArray(
    formData.get('charactersJson'),
    isCharacterInput,
    50,
  ).map((character) => ({
    name: character.name.trim().slice(0, 120),
    role: character.role.trim().slice(0, 120),
    description: character.description.trim().slice(0, 2_000),
  }));
  const mediaItems = parseArray(
    formData.get('mediaJson'),
    isMediaInput,
    30,
  ).map((item) => ({
    type: item.type,
    title: item.title.trim().slice(0, 200),
    author: item.author.trim().slice(0, 200),
    url: item.url.trim().slice(0, 2_000),
    duration: item.duration.trim().slice(0, 50),
  }));

  const uploaded: Array<{ bucket: 'covers' | 'lab-materials'; path: string }> = [];
  let bookId: string | null = null;

  try {
    let coverUrl: string | null = null;
    const coverFile = formData.get('cover');
    if (coverFile instanceof File && coverFile.size > 0) {
      const extension = extensionForMime(coverFile.type);
      if (!extension || !coverFile.type.startsWith('image/')) {
        return { success: false, message: 'Cover must be a JPG, PNG, or WebP image.' };
      }
      if (coverFile.size > MAX_COVER_SIZE) {
        return { success: false, message: 'Cover image must be 5 MB or smaller.' };
      }

      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from('covers').upload(path, coverFile, {
        contentType: coverFile.type,
        upsert: false,
      });
      if (error) throw error;
      uploaded.push({ bucket: 'covers', path });
      coverUrl = supabase.storage.from('covers').getPublicUrl(path).data.publicUrl;
    }

    for (let index = 0; index < mediaItems.length; index += 1) {
      const file = formData.get(`media_file_${index}`);
      if (!(file instanceof File) || file.size === 0) {
        if (!isSafeExternalUrl(mediaItems[index].url)) {
          throw new Error('Each media item needs a valid URL or uploaded file.');
        }
        continue;
      }

      const extension = extensionForMime(file.type);
      if (!extension || file.size > MAX_MEDIA_SIZE) {
        throw new Error('Media files must use an allowed format and be 25 MB or smaller.');
      }

      const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage
        .from('lab-materials')
        .upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      uploaded.push({ bucket: 'lab-materials', path });
      mediaItems[index].url = supabase.storage
        .from('lab-materials')
        .getPublicUrl(path).data.publicUrl;
    }

    const { data: book, error: bookError } = await supabase
      .from('books')
      .insert({
        title,
        author,
        original_language: originalLanguage || null,
        published_year: publishedYear,
        cover_url: coverUrl,
        desc_en: description,
        plot_summary: plotSummary,
        is_public: formData.get('isPublic') === 'on',
        created_by: user.id,
      })
      .select('id')
      .single();
    if (bookError) throw bookError;
    bookId = book.id;

    if (characters.length > 0) {
      const { error } = await supabase.from('characters').insert(
        characters.map((character) => ({ ...character, book_id: book.id })),
      );
      if (error) throw error;
    }

    if (mediaItems.length > 0) {
      const { error } = await supabase.from('media').insert(
        mediaItems.map((item) => ({
          ...item,
          duration: item.duration || null,
          book_id: book.id,
        })),
      );
      if (error) throw error;
    }

    revalidatePath('/[locale]', 'layout');
    return { success: true, message: `Book "${title}" was added successfully.` };
  } catch (error) {
    console.error('addBook failed:', error instanceof Error ? error.message : 'unknown');
    if (bookId) await supabase.from('books').delete().eq('id', bookId);
    await Promise.all(
      uploaded.map(({ bucket, path }) => supabase.storage.from(bucket).remove([path])),
    );
    return { success: false, message: 'The book could not be saved. Please try again.' };
  }
}

export async function deleteBook(bookId: string) {
  if (!/^[0-9a-f-]{36}$/i.test(bookId)) {
    return { success: false, message: 'Book not found' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, message: 'Not authenticated' };

  const { data: book, error: fetchError } = await supabase
    .from('books')
    .select('id, created_by, cover_url, media(url)')
    .eq('id', bookId)
    .single();

  if (fetchError || !book) return { success: false, message: 'Book not found' };
  if (book.created_by !== user.id) {
    return { success: false, message: 'Unauthorized' };
  }

  const relatedMedia = (book.media ?? []) as Array<{ url: string }>;
  const storedObjects = [
    storageObjectFromPublicUrl(book.cover_url),
    ...relatedMedia.map((item) => storageObjectFromPublicUrl(item.url)),
  ].filter(
    (item): item is { bucket: 'covers' | 'lab-materials'; path: string } =>
      item !== null,
  );

  const { error } = await supabase.from('books').delete().eq('id', bookId);
  if (error) {
    console.error('deleteBook failed:', error.code);
    return { success: false, message: 'Failed to delete book.' };
  }


  await Promise.all(
    storedObjects.map(async ({ bucket, path }) => {
      const { error: storageError } = await supabase.storage.from(bucket).remove([path]);
      if (storageError) console.error('Storage cleanup failed:', storageError.message);
    }),
  );

  revalidatePath('/[locale]', 'layout');
  return { success: true, message: 'Book deleted successfully.' };
}
