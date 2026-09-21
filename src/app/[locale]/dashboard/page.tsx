'use client';

import { useState, useEffect, useCallback } from 'react';
import { addBook, getUserBooks, deleteBook, UserBook } from '@/lib/actions';
import SignOutButton from '@/components/SignOutButton';
import { Link } from '@/i18n/routing';
import { useLocale, useTranslations } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';
import type { Database } from '@/types/database';
import Image from 'next/image';

type Profile = Pick<
  Database['public']['Tables']['profiles']['Row'],
  'display_name' | 'role' | 'subscribed'
>;

const MEDIA_TYPES = [
  { value: 'podcast', label: 'Podcast', icon: '🎧' },
  { value: 'video', label: 'Video', icon: '📺' },
  { value: 'pdf_game', label: 'Board Game (PDF)', icon: '🎮' },
  { value: 'infographic', label: 'Infographic', icon: '🖼️' },
];

export default function DashboardPage() {
  const t = useTranslations();
  const locale = useLocale();
  const [activeTab, setActiveTab] = useState<'my-books' | 'add-book'>('my-books');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const [characters, setCharacters] = useState<{name:string, role:string, description:string}[]>([]);
  const [mediaItems, setMediaItems] = useState<{type:string, title:string, author:string, url:string, duration:string}[]>([]);

  const [myBooks, setMyBooks] = useState<UserBook[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    async function getSession() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      if (user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('display_name, role, subscribed')
          .eq('id', user.id)
          .single();
        setProfile(prof);
      }
    }
    getSession();
  }, [supabase]);

  const loadBooks = useCallback(async () => {
    const result = await getUserBooks();
    if (!result.error) {
      setMyBooks(result.books);
    }
    setBooksLoading(false);
  }, []);

  useEffect(() => {
    void getUserBooks().then((result) => {
      if (!result.error) setMyBooks(result.books);
      setBooksLoading(false);
    });
  }, []);

  const handleUpgrade = async () => {
    setMessage('');
    const response = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locale }),
    });
    const result = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !result.url) {
      setMessage(result.error ?? 'Unable to start checkout.');
      return;
    }
    window.location.assign(result.url);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData(e.currentTarget);
    formData.append('charactersJson', JSON.stringify(characters));
    formData.append('mediaJson', JSON.stringify(mediaItems));
    
    const result = await addBook(formData);
    
    if (result.message === 'limit_reached') {
        setMessage(t('limits.book_reached'));
    } else {
        setMessage(result.message);
    }
    
    setLoading(false);

    if (result.success) {
      (e.target as HTMLFormElement).reset();
      setCharacters([]);
      setMediaItems([]);
      setBooksLoading(true);
      await loadBooks();
      setActiveTab('my-books');
      window.scrollTo(0,0);
    }
  };

  const handleDelete = async (bookId: string) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    setDeletingId(bookId);
    const result = await deleteBook(bookId);
    if (result.success) {
      setMyBooks((prev) => prev.filter((b) => b.id !== bookId));
    } else {
      setMessage(result.message);
    }
    setDeletingId(null);
  };

  const addCharacter = () =>
    setCharacters((current) => [
      ...current,
      { name: '', role: '', description: '' },
    ]);
  const updateCharacter = (idx: number, field: string, val: string) => {
    const newArr = [...characters];
    newArr[idx] = { ...newArr[idx], [field]: val };
    setCharacters(newArr);
  };
  const removeCharacter = (idx: number) =>
    setCharacters((current) => current.filter((_, i) => i !== idx));

  const addMedia = () =>
    setMediaItems((current) => [
      ...current,
      { type: 'podcast', title: '', author: '', url: '', duration: '' },
    ]);
  const updateMedia = (idx: number, field: string, val: string) => {
    const newArr = [...mediaItems];
    newArr[idx] = { ...newArr[idx], [field]: val };
    setMediaItems(newArr);
  };
  const removeMedia = (idx: number) =>
    setMediaItems((current) => current.filter((_, i) => i !== idx));

  const isLimitReached = profile?.role === 'student' && myBooks.length >= 1;

  return (
    <div className="bg-gray-50 min-h-screen pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-black">{t('dashboard.title')}</h1>
            <div className="flex items-center gap-2 mt-1">
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded border ${profile?.role === 'creator' ? 'bg-[#C1FF00] border-black text-black' : 'bg-gray-100 border-gray-300 text-gray-500'}`}>
                    {profile?.role === 'creator' ? t('auth.status_premium') : t('auth.status_free')}
                </span>
                <p className="text-sm font-medium text-gray-500">
                {profile?.display_name || user?.email}
                </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {profile?.role === 'student' && (
                <button onClick={handleUpgrade} className="hidden sm:inline-flex bg-[#C1FF00] text-black text-xs font-black px-4 py-2 border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
                    {t('pricing.premium_cta')}
                </button>
            )}
            <SignOutButton />
          </div>
        </div>

        {profile?.role === 'student' && (
            <div className="mb-8 p-6 bg-black text-white border-4 border-[#C1FF00] shadow-[8px_8px_0px_0px_rgba(193,255,0,1)] flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                    <h2 className="text-xl font-black">{t('pricing.premium_cta')}</h2>
                    <p className="text-sm font-bold text-white/70">Unlock unlimited books and high-res QR codes today.</p>
                </div>
                <button onClick={handleUpgrade} className="w-full sm:w-auto bg-[#C1FF00] text-black font-black px-8 py-4 border-2 border-black hover:bg-white transition-colors">
                    UPGRADE NOW
                </button>
            </div>
        )}

        <div className="flex gap-1 bg-white border border-gray-200 rounded-xl p-1 mb-8">
          <button onClick={() => setActiveTab('my-books')} className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all duration-200 ${ activeTab === 'my-books' ? 'bg-black text-white shadow-sm' : 'text-gray-500 hover:text-black hover:bg-gray-50' }`}>
            {t('header.catalog')}
            {myBooks.length > 0 && <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${ activeTab === 'my-books' ? 'bg-white/20' : 'bg-gray-100' }`}>{myBooks.length}</span>}
          </button>
          <button onClick={() => setActiveTab('add-book')} className={`flex-1 py-3 px-4 rounded-lg text-sm font-bold transition-all duration-200 ${ activeTab === 'add-book' ? 'bg-black text-white shadow-sm' : 'text-gray-500 hover:text-black hover:bg-gray-50' }`}>
            {t('home.addContent')}
          </button>
        </div>

        {message && (
          <div className={`mb-6 p-4 rounded-xl text-sm font-semibold flex items-center gap-3 ${ message.startsWith('Error') || message.startsWith('Failed') || message.includes('atinsă') || message.includes('reached') ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200' }`}>
            <span className="text-xl">{message.includes('reached') || message.includes('atinsă') ? '🔒' : '✅'}</span>
            {message}
            <button onClick={() => setMessage('')} className="ml-auto text-lg opacity-50 hover:opacity-100">×</button>
          </div>
        )}

        {activeTab === 'my-books' && (
          <div>
            {booksLoading ? (
              <div className="text-center py-10"><p className="text-sm font-bold text-gray-400">Loading your collection...</p></div>
            ) : myBooks.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📖</div>
                <h3 className="text-xl font-black text-black">{t('catalog.noResults')}</h3>
                <p className="text-sm font-medium text-gray-500 mt-2 mb-6">{t('catalog.noResultsHint')}</p>
                <button onClick={() => setActiveTab('add-book')} className="inline-flex items-center gap-2 bg-black text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-gray-800 transition-colors">{t('home.addContent')}</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {myBooks.map((book) => (
                  <div key={book.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200">
                    {book.cover_url ? (
                      <div className="aspect-[3/2] bg-gray-50 overflow-hidden relative">
                        <Image
                          src={book.cover_url}
                          alt={book.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[3/2] bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center">
                        <span className="text-4xl">📖</span>
                      </div>
                    )}
                    <div className="p-5">
                      <h3 className="font-black text-lg text-black leading-tight line-clamp-2">{book.title}</h3>
                      <p className="text-sm font-semibold text-gray-500 mt-1">{book.author}</p>
                      <div className="mt-3">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${book.isPublic ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {book.isPublic ? '🌐 Public' : '🔒 Private'}
                        </span>
                      </div>
                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <Link href={`/book/${book.id}`} className="text-xs font-bold text-black hover:underline">View Book</Link>
                        <button onClick={() => handleDelete(book.id)} disabled={deletingId === book.id} className="text-xs font-bold text-red-400 hover:text-red-600 transition-colors">
                          {deletingId === book.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'add-book' && (
          <div>
            {isLimitReached ? (
                <div className="bg-white border-4 border-black p-10 text-center rounded-2xl shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                    <div className="text-6xl mb-6">🔒</div>
                    <h2 className="text-2xl font-black mb-4">{t('limits.book_reached')}</h2>
                    <p className="text-gray-600 mb-8 max-w-md mx-auto">Free accounts are limited to 1 book. Support LitLab and unlock unlimited uploads, premium QR designs and more.</p>
                    <button onClick={handleUpgrade} className="bg-[#C1FF00] text-black font-black px-10 py-5 border-2 border-black hover:bg-black hover:text-white transition-all">
                        {t('pricing.premium_cta')}
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-8">
                <section className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
                  <h2 className="font-black text-lg text-black mb-6">1. {t('dashboard.bookInfo')}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">{t('dashboard.bookTitle')} *</label>
                      <input name="title" type="text" required className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-black outline-none focus:border-black transition-colors" placeholder="Enter the book title" />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">{t('dashboard.author')} *</label>
                      <input name="author" type="text" required className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-black outline-none focus:border-black transition-colors" placeholder="Author name" />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">{t('dashboard.publishedYear')}</label>
                      <input name="published_year" type="number" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-black outline-none focus:border-black transition-colors" placeholder="e.g. 1967" />
                    </div>
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">{t('dashboard.originalLanguage')}</label>
                      <select name="original_language" defaultValue="" className="w-full px-4 py-3 border border-gray-200 rounded-xl bg-white text-sm font-medium text-black outline-none focus:border-black transition-colors">
                        <option value="">—</option>
                        <option value="ro">Română</option>
                        <option value="en">English</option>
                        <option value="ru">Русский</option>
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                        <option value="es">Español</option>
                        <option value="it">Italiano</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">{t('book.description')} (Short)</label>
                      <textarea name="description_en" rows={2} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-black outline-none focus:border-black transition-colors resize-none" placeholder="A brief tease about the book..." />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">{t('book.plotSummary')} (Detailed)</label>
                      <textarea name="plotSummary" rows={4} className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-black outline-none focus:border-black transition-colors resize-none" placeholder="When the Devil arrives in Moscow disguised as Professor Woland..." />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5">{t('dashboard.coverImage')}</label>
                      <input name="cover" type="file" accept="image/*" className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm font-medium text-black outline-none focus:border-black transition-colors file:mr-3 file:px-3 file:py-1 file:bg-black file:text-white file:border-0 file:rounded-lg file:text-xs file:font-bold file:cursor-pointer" />
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-3 bg-gray-50 rounded-xl p-4 border border-gray-200">
                      <input type="checkbox" id="isPublic" name="isPublic" className="w-5 h-5 rounded border-gray-300 text-black focus:ring-black cursor-pointer" />
                      <div>
                        <label htmlFor="isPublic" className="font-bold text-sm text-black block cursor-pointer">Publish to Public Catalog</label>
                        <p className="text-xs text-gray-500">If checked, this book will be visible to everyone on the main catalog page.</p>
                      </div>
                    </div>
                  </div>
                </section>
    
                <section className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="font-black text-lg text-black">2. {t('book.characters')}</h2>
                    <button type="button" onClick={addCharacter} className="text-xs font-bold bg-gray-100 px-3 py-1.5 rounded-lg text-black hover:bg-gray-200 transition-colors">+ Add Character</button>
                  </div>
                  <div className="space-y-4">
                    {characters.length === 0 && <p className="text-sm font-medium text-gray-400 italic">No characters added yet. Click above to add one.</p>}
                    {characters.map((char, idx) => (
                      <div key={idx} className="bg-gray-50 border border-gray-200 p-4 rounded-xl flex flex-col sm:flex-row gap-4 relative">
                        <button type="button" onClick={() => removeCharacter(idx)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 scale-150">×</button>
                        <div className="flex-1 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Name</label>
                              <input type="text" value={char.name} onChange={(e) => updateCharacter(idx, 'name', e.target.value)} placeholder="e.g. Woland" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" required />
                            </div>
                            <div>
                              <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Role</label>
                              <input type="text" value={char.role} onChange={(e) => updateCharacter(idx, 'role', e.target.value)} placeholder="e.g. Antagonist / Devil" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" required />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">{t('book.description')}</label>
                            <textarea value={char.description} onChange={(e) => updateCharacter(idx, 'description', e.target.value)} rows={2} placeholder="A mysterious foreign professor who..." className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none" required />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
    
                <section className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="font-black text-lg text-black">3. {t('book.mediaLab')}</h2>
                    <button type="button" onClick={addMedia} className="text-xs font-bold bg-gray-100 px-3 py-1.5 rounded-lg text-black hover:bg-gray-200 transition-colors">+ Add Media</button>
                  </div>
                  <div className="space-y-4">
                    {mediaItems.length === 0 && <p className="text-sm font-medium text-gray-400 italic">No media items added yet. Click above to add one.</p>}
                    {mediaItems.map((media, idx) => (
                      <div key={idx} className="bg-gray-50 border border-gray-200 p-4 rounded-xl flex flex-col sm:flex-row gap-4 relative">
                        <button type="button" onClick={() => removeMedia(idx)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500 scale-150">×</button>
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">{t('dashboard.mediaType')}</label>
                            <select value={media.type} onChange={(e) => updateMedia(idx, 'type', e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm appearance-none">
                              {MEDIA_TYPES.map(m => <option key={m.value} value={m.value}>{m.icon} {m.label}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Title</label>
                            <input type="text" value={media.title} onChange={(e) => updateMedia(idx, 'title', e.target.value)} placeholder="Media Title" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" required />
                          </div>
                          <div>
                            <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">{t('dashboard.studentAuthor')}</label>
                            <input type="text" value={media.author} onChange={(e) => updateMedia(idx, 'author', e.target.value)} placeholder="Author alias" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" required />
                          </div>
                          {media.type === 'podcast' && (
                            <div>
                              <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">Duration</label>
                              <input type="text" value={media.duration} onChange={(e) => updateMedia(idx, 'duration', e.target.value)} placeholder="e.g. 45:30" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                            </div>
                          )}
                          <div className="sm:col-span-2">
                            <label className="block text-[10px] font-black uppercase text-gray-500 mb-1">{t('dashboard.fileUpload')} OR External Link</label>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input type="file" name={`media_file_${idx}`} className="flex-1 px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-black outline-none bg-white file:mr-2 file:px-2 file:py-1 file:bg-gray-100 file:text-black file:border-0 file:rounded file:text-[10px] file:font-bold file:cursor-pointer" />
                              <span className="text-xs text-gray-400 font-bold self-center">OR</span>
                              <input type="text" value={media.url} onChange={(e) => updateMedia(idx, 'url', e.target.value)} placeholder="https://youtube.com/..." className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
    
                <div className="flex justify-end gap-4">
                  <button type="reset" onClick={() => { setCharacters([]); setMediaItems([]); }} className="px-6 py-3 border border-gray-300 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-colors">{t('dashboard.reset')}</button>
                  <button type="submit" disabled={loading} className="px-8 py-3 bg-black text-white font-black text-sm rounded-xl hover:bg-gray-800 disabled:opacity-50 transition-all duration-200">
                    {loading ? t('dashboard.submitting') : t('dashboard.submit')}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
