'use server';

import { createClient } from '@/lib/supabase/server';
import { getAdminClient } from '@/lib/supabase/admin';

// ----- BOOK FETCHING -----

interface BookFilters {
  lang?: string;
  genre?: string;
  mediaType?: string;
  search?: string;
  page?: number;
  perPage?: number;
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

export interface PublicBook {
  id: string;
  title: string;
  author: string;
  publishedYear: number | null;
  coverUrl: string | null;
  description: string | null;
  plotSummary?: string | null;
  userName?: string | null;
  characters?: CharacterData[];
  media?: MediaData[];
}

export async function getBooks(filters: BookFilters = {}): Promise<{ books: PublicBook[]; total: number; page: number; totalPages: number }> {
  try {
    const supabase = await createClient();
    const page = filters.page || 1;
    const perPage = filters.perPage || 12;

    let query = supabase
      .from('books')
      .select('*, profiles(display_name), characters(*), media(*)', { count: 'exact' })
      .eq('is_public', true);
    
    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,author.ilike.%${filters.search}%`);
    }

    const { data: books, count, error } = await query
      .order('created_at', { ascending: false })
      .range((page - 1) * perPage, page * perPage - 1);

    if (error) throw error;

    const mapped = (books || []).map((b: any) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      publishedYear: b.published_year,
      coverUrl: b.cover_url,
      description: b.desc_en, // Mapping desc_en as default description
      plotSummary: b.plot_summary,
      userName: b.profiles?.display_name,
      characters: (b.characters || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        role: c.role,
        description: c.description,
        avatarUrl: c.avatar_url,
      })),
      media: (b.media || []).map((m: any) => ({
        id: m.id,
        type: m.type,
        title: m.title,
        author: m.author,
        url: m.url,
        duration: m.duration,
      })),
    }));

    const total = count || 0;
    return { books: mapped, total, page, totalPages: Math.ceil(total / perPage) };
  } catch (err) {
    console.error('getBooks error', err);
    return { books: [], total: 0, page: 1, totalPages: 1 };
  }
}

export async function getBookById(id: string): Promise<PublicBook | null> {
  const supabase = await createClient();
  const { data: b, error } = await supabase
    .from('books')
    .select('*, profiles(display_name), characters(*), media(*)')
    .eq('id', id)
    .single();

  if (error || !b) return null;

  return {
    id: b.id,
    title: b.title,
    author: b.author,
    publishedYear: b.published_year,
    coverUrl: b.cover_url,
    description: b.desc_en,
    plotSummary: b.plot_summary,
    userName: b.profiles?.display_name,
    characters: (b.characters || []).map((c: any) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      description: c.description,
      avatarUrl: c.avatar_url,
    })),
    media: (b.media || []).map((m: any) => ({
      id: m.id,
      type: m.type,
      title: m.title,
      author: m.author,
      url: m.url,
      duration: m.duration,
    })),
  };
}

export async function getLatestBooks(limit: number = 4): Promise<PublicBook[]> {
  const supabase = await createClient();
  const { data: books, error } = await supabase
    .from('books')
    .select('*, profiles(display_name), characters(*), media(*)')
    .eq('is_public', true)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error || !books) return [];

  return books.map((b: any) => ({
    id: b.id,
    title: b.title,
    author: b.author,
    publishedYear: b.published_year,
    coverUrl: b.cover_url,
    description: b.desc_en,
    plotSummary: b.plot_summary,
    userName: b.profiles?.display_name,
    characters: (b.characters || []).map((c: any) => ({
      id: c.id,
      name: c.name,
      role: c.role,
      description: c.description,
      avatarUrl: c.avatar_url,
    })),
    media: (b.media || []).map((m: any) => ({
      id: m.id,
      type: m.type,
      title: m.title,
      author: m.author,
      url: m.url,
      duration: m.duration,
    })),
  }));
}

// ----- DASHBOARD: USER'S BOOKS -----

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

export async function getUserBooks(): Promise<{ books: UserBook[]; error: string | null; count: number }> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return { books: [], error: 'Not authenticated', count: 0 };
    }

    const { data: books, count, error } = await supabase
      .from('books')
      .select('*', { count: 'exact' })
      .eq('created_by', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formattedBooks = (books || []).map((b: any) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      published_year: b.published_year,
      cover_url: b.cover_url,
      desc_en: b.desc_en,
      isPublic: b.is_public,
      created_at: b.created_at,
    }));

    return { books: formattedBooks, error: null, count: count || 0 };
  } catch (err) {
    console.error('getUserBooks error:', err);
    return { books: [], error: 'Failed to load books', count: 0 };
  }
}

// ----- DASHBOARD: ADD BOOK -----

export async function addBook(formData: FormData) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.id) {
      return { success: false, message: 'You must be logged in to add a book.' };
    }

    // Freemium check via RPC
    const { data: canCreate, error: rpcError } = await supabase.rpc('can_create_book', { user_id: user.id });
    if (rpcError) throw rpcError;
    if (!canCreate) {
      return { success: false, message: 'limit_reached' };
    }

    const title = formData.get('title') as string;
    const author = formData.get('author') as string;
    const published_year = formData.get('published_year') as string;

    // Upload cover to Supabase Storage
    let cover_url: string | null = null;
    const coverFile = formData.get('cover') as File;
    if (coverFile && coverFile.size > 0) {
      const ext = coverFile.name.split('.').pop() || 'jpg';
      const filename = `${user.id}/${Date.now()}_cover.${ext}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('covers')
        .upload(filename, coverFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('covers')
        .getPublicUrl(filename);
      
      cover_url = publicUrl;
    }

    const desc_en = formData.get('description_en') as string || '';
    const plotSummary = formData.get('plotSummary') as string || null;
    const isPublic = formData.get('isPublic') === 'on';

    const charactersStr = formData.get('charactersJson') as string;
    let characters = [];
    try { if (charactersStr) characters = JSON.parse(charactersStr); } catch(e) {}

    const mediaStr = formData.get('mediaJson') as string;
    let mediaItems = [];
    try { if (mediaStr) mediaItems = JSON.parse(mediaStr); } catch(e) {}

    // Upload media files to Supabase Storage
    for (let i = 0; i < mediaItems.length; i++) {
        const file = formData.get(`media_file_${i}`) as File;
        if (file && file.size > 0) {
            const ext = file.name.split('.').pop() || 'tmp';
            const filename = `${user.id}/${Date.now()}_media_${i}.${ext}`;
            
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('lab-materials')
                .upload(filename, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('lab-materials')
                .getPublicUrl(filename);
            
            mediaItems[i].url = publicUrl;
        }
    }

    // Insert book
    const { data: book, error: bookError } = await supabase
      .from('books')
      .insert({
        title,
        author,
        published_year: published_year ? parseInt(published_year) : null,
        cover_url,
        desc_en,
        plot_summary: plotSummary,
        is_public: isPublic,
        created_by: user.id
      })
      .select()
      .single();

    if (bookError) throw bookError;

    // Insert characters if any
    if (characters.length > 0) {
        const { error: charError } = await supabase
          .from('characters')
          .insert(characters.map((c: any) => ({
            name: c.name,
            role: c.role,
            description: c.description,
            book_id: book.id
          })));
        if (charError) throw charError;
    }

    // Insert media if any
    if (mediaItems.length > 0) {
        const { error: mediaError } = await supabase
          .from('media')
          .insert(mediaItems.map((m: any) => ({
            type: m.type,
            title: m.title,
            author: m.author,
            url: m.url,
            duration: m.duration || null,
            book_id: book.id
          })));
        if (mediaError) throw mediaError;
    }

    return {
      success: true,
      message: `Book "${title}" by ${author} has been added successfully!`,
    };
  } catch (err) {
    console.error('addBook error:', err);
    return { success: false, message: 'Unexpected error occurred.' };
  }
}

// ----- DELETE BOOK -----

export async function deleteBook(bookId: string) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user?.id) {
      return { success: false, message: 'Not authenticated' };
    }

    // RLS handles the check, but we can do a quick select first
    const { data: book, error: fetchError } = await supabase
      .from('books')
      .select('id, created_by')
      .eq('id', bookId)
      .single();

    if (fetchError || !book) {
      return { success: false, message: 'Book not found' };
    }

    if (book.created_by !== user.id) {
       return { success: false, message: 'Unauthorized' };
    }

    const { error: deleteError } = await supabase
      .from('books')
      .delete()
      .eq('id', bookId);

    if (deleteError) throw deleteError;

    return { success: true, message: 'Book deleted successfully.' };
  } catch (err: any) {
    console.error('deleteBook error:', err);
    return { success: false, message: err.message || 'Failed to delete book.' };
  }
}
