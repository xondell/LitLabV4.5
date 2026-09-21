'use client';

import { useState, useEffect } from 'react';
import { QRCode } from 'react-qrcode-logo';
import { PublicBook } from '@/lib/actions';
import { useLocale, useTranslations } from 'next-intl';
import { createClient } from '@/lib/supabase/client';
import { Link } from '@/i18n/routing';
import type { Database } from '@/types/database';
import Image from 'next/image';
import InteractiveQuest from '@/components/InteractiveQuest';

type Profile = Pick<Database['public']['Tables']['profiles']['Row'], 'role'>;

const LANGUAGE_LABELS: Record<string, string> = {
  ro: 'Română',
  en: 'English',
  ru: 'Русский',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  it: 'Italiano',
  grc: 'Ancient Greek',
  other: 'Other',
};

const getYouTubeThumbnail = (url: string) => {
  try {
    const parsed = new URL(url);
    const videoId = parsed.hostname === 'youtu.be'
      ? parsed.pathname.slice(1)
      : parsed.hostname.endsWith('youtube.com')
        ? parsed.searchParams.get('v')
        : null;

    return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId)
      ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
      : null;
  } catch {
    return null;
  }
};

interface BookDetailClientProps {
  book: PublicBook;
  pageUrl: string;
}

export default function BookDetailClient({ book, pageUrl }: BookDetailClientProps) {
  const t = useTranslations();
  const locale = useLocale();
  const [profile, setProfile] = useState<Profile | null>(null);
  const supabase = createClient();

  useEffect(() => {
    async function getProfile() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single();
        setProfile(prof);
      }
    }
    getProfile();
  }, [supabase]);

  const mediaByType = {
    podcast: book.media?.filter((m) => m.type === 'podcast') || [],
    video: book.media?.filter((m) => m.type === 'video') || [],
    pdf_game: book.media?.filter((m) => m.type === 'pdf_game') || [],
    infographic: book.media?.filter((m) => m.type === 'infographic') || [],
  };

  const hasMedia = Object.values(mediaByType).some((arr) => arr.length > 0);
  const isPremium = profile?.role === 'creator';

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
          {/* Left Panel: Cover + QR */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden aspect-[3/4] flex items-center justify-center relative">
              {book.coverUrl ? (
                <Image
                  src={book.coverUrl}
                  alt={`Cover for ${book.title}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="text-center p-6">
                  <div className="text-8xl mb-4">📖</div>
                  <p className="text-xs font-bold text-black/40 uppercase tracking-wider">{t('dashboard.coverImage')}</p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="w-3 h-3 bg-green-500 rounded-full"></span>
              <span className="text-sm font-bold text-black/60">{t('book.available')}</span>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 text-center relative overflow-hidden">
               <h3 className="font-black text-sm uppercase tracking-wider text-black/60 mb-4">{t('book.scanQR')}</h3>
               
               <div className="relative inline-block rounded-xl overflow-hidden">
                 <QRCode value={pageUrl} size={isPremium ? 180 : 140} bgColor="#ffffff" fgColor="#000000" qrStyle="dots" eyeRadius={8} />
               </div>

               {!isPremium && (
                 <div className="mt-4">
                    <p className="text-[10px] font-black uppercase text-black mb-3">{t('limits.qr_locked')}</p>
                    <Link href="/dashboard" className="inline-block bg-[#C1FF00] border border-black text-[10px] font-black px-3 py-1.5 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[1px] active:translate-y-[1px] transition-all">
                        {t('pricing.premium_cta')}
                    </Link>
                 </div>
               )}
               
               <p className="text-xs text-black/50 mt-3 font-medium">{t('book.scanHint')}</p>
            </div>
          </div>

          {/* Right Panel: Info & Extended Content */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-black/50">
                  {book.originalLanguage && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-black bg-[#C1FF00] px-3 py-1 text-xs font-black text-black shadow-[2px_2px_0_0_#000]">
                      <span aria-hidden="true">🌐</span>
                      {t('book.originalLanguage')}: {LANGUAGE_LABELS[book.originalLanguage] ?? book.originalLanguage.toUpperCase()}
                    </span>
                  )}
                  <span>
                  {book.publishedYear} {book.userName && `· ${t('dashboard.studentAuthor')}: ${book.userName}`}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h1 className="text-4xl sm:text-5xl font-black text-black leading-tight">{book.title}</h1>
              <p className="text-xl font-semibold text-black/70 mt-2">{book.author}</p>
            </div>

            {book.description && (
              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <h2 className="font-black text-sm uppercase tracking-wider text-black/60 mb-3">{t('book.description')}</h2>
                <p className="text-base font-medium text-black/80 leading-relaxed whitespace-pre-wrap">{book.description}</p>
              </div>
            )}

            {book.plotSummary && (
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-6">
                <h2 className="font-black text-sm uppercase tracking-wider text-black/60 mb-3">{t('book.plotSummary')}</h2>
                <p className="text-base font-medium text-black/80 leading-relaxed whitespace-pre-wrap">{book.plotSummary}</p>
              </div>
            )}

            {book.interactiveQuest ? (
              <InteractiveQuest
                title={book.interactiveQuest.title[locale] ?? book.interactiveQuest.title.en}
                subtitle={book.interactiveQuest.subtitle[locale] ?? book.interactiveQuest.subtitle.en}
                correct={t('book.interactive.correct')}
                tryAgain={t('book.interactive.tryAgain')}
                result={(score, total) => t('book.interactive.result', { score, total })}
                questions={book.interactiveQuest.questions.map((question) => ({
                  question: question.question[locale] ?? question.question.en,
                  options: question.options[locale] ?? question.options.en,
                  answer: question.correctIndex,
                  explanation: question.explanation[locale] ?? question.explanation.en,
                }))}
              />
            ) : book.qrCodeId === 'harry-potter-philosophers-stone' ? (
              <InteractiveQuest
                title={t('book.interactive.title')}
                subtitle={t('book.interactive.subtitle')}
                correct={t('book.interactive.correct')}
                tryAgain={t('book.interactive.tryAgain')}
                result={(score, total) => t('book.interactive.result', { score, total })}
                questions={[
                  {
                    question: t('book.interactive.q1'),
                    options: [t('book.interactive.q1a'), t('book.interactive.q1b'), t('book.interactive.q1c')],
                    answer: 0,
                    explanation: t('book.interactive.q1e'),
                  },
                  {
                    question: t('book.interactive.q2'),
                    options: [t('book.interactive.q2a'), t('book.interactive.q2b'), t('book.interactive.q2c')],
                    answer: 1,
                    explanation: t('book.interactive.q2e'),
                  },
                  {
                    question: t('book.interactive.q3'),
                    options: [t('book.interactive.q3a'), t('book.interactive.q3b'), t('book.interactive.q3c')],
                    answer: 2,
                    explanation: t('book.interactive.q3e'),
                  },
                ]}
              />
            ) : null}

            {book.characters && book.characters.length > 0 && (
              <div className="pt-6">
                <h2 className="font-black text-lg text-black mb-4 uppercase tracking-wider">{t('book.characters')}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {book.characters.map((char) => (
                    <div key={char.id} className="bg-white border border-gray-200 rounded-xl p-4 flex gap-4 hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 overflow-hidden relative">
                        {char.avatarUrl ? (
                          <Image
                            src={char.avatarUrl}
                            alt={char.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-black text-white font-black text-xl flex items-center justify-center">
                            {char.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-black text-black text-base">{char.name}</h3>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{char.role}</p>
                        <p className="text-sm font-medium text-gray-600 leading-relaxed">{char.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {hasMedia && (
              <div className="pt-8 mt-8 border-t border-gray-100">
                <h2 className="font-black text-2xl text-black mb-6">{t('book.mediaLab')}</h2>

                <div className="space-y-8">
                  {mediaByType.podcast.length > 0 && (
                    <div>
                      <h3 className="font-black text-sm uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                        <span>🎧</span> {t('book.podcasts')}
                      </h3>
                      <div className="grid grid-cols-1 gap-4">
                        {mediaByType.podcast.map((m) => (
                          <div key={m.id} className="bg-black text-white rounded-xl p-4 flex items-center gap-4">
                            <a href={m.url} target="_blank" rel="noopener noreferrer" className="w-12 h-12 bg-[#C1FF00] text-black rounded-full flex items-center justify-center shrink-0 hover:scale-105 transition-transform">
                              <span className="ml-1">▶</span>
                            </a>
                            <div className="flex-1">
                              <a href={m.url} target="_blank" rel="noopener noreferrer" className="font-black text-white hover:underline block">{m.title}</a>
                              <p className="text-xs text-gray-400 font-medium">{t('dashboard.studentAuthor')}: {m.author} {m.duration && `· ${m.duration}`}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {mediaByType.video.length > 0 && (
                    <div>
                      <h3 className="font-black text-sm uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                        <span>📺</span> {t('book.videos')}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {mediaByType.video.map((m) => {
                          const thumbnailUrl = getYouTubeThumbnail(m.url);

                          return (
                            <a
                              key={m.id}
                              href={m.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:-translate-y-0.5 hover:border-black hover:shadow-md"
                            >
                              <div className="relative aspect-video bg-gray-100">
                                {thumbnailUrl ? (
                                  // User-provided YouTube URLs use the provider's thumbnail service directly.
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img src={thumbnailUrl} alt="" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                                ) : (
                                  <div className="flex h-full items-center justify-center text-4xl">🎬</div>
                                )}
                                <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition-colors group-hover:bg-black/25">
                                  <span className="flex h-12 w-16 items-center justify-center rounded-xl bg-[#ff0000] text-xl text-white shadow-lg">▶</span>
                                </div>
                              </div>
                              <div className="p-4">
                                <h4 className="line-clamp-2 text-sm font-black text-black group-hover:underline">{m.title}</h4>
                                <p className="mt-1 text-xs text-gray-500">{m.author}{m.duration && ` · ${m.duration}`}</p>
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {mediaByType.pdf_game.length > 0 && (
                    <div>
                      <h3 className="font-black text-sm uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                        <span>🎮</span> {t('book.boardGames')}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {mediaByType.pdf_game.map((m) => (
                          <div key={m.id} className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between hover:border-black transition-colors group">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-xl">🎲</div>
                              <div>
                                <h4 className="font-black text-sm text-black group-hover:underline">{m.title}</h4>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mt-0.5">{t('dashboard.studentAuthor')}: {m.author}</p>
                              </div>
                            </div>
                            <a href={m.url} target="_blank" rel="noopener noreferrer" className="text-xs font-black text-gray-400 group-hover:text-black transition-colors pr-2">
                              PDF ↓
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {mediaByType.infographic.length > 0 && (
                    <div>
                      <h3 className="font-black text-sm uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
                        <span>🖼️</span> {t('book.infographics')}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {mediaByType.infographic.map((m) => (
                          <a key={m.id} href={m.url} target="_blank" rel="noopener noreferrer" className="bg-white border border-gray-200 rounded-xl rounded-b-none overflow-hidden block group">
                            <div className="aspect-[4/3] bg-gray-50 relative overflow-hidden border-b border-gray-100">
                                {/* User-provided external URLs intentionally bypass the server image optimizer. */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img 
                                  src={m.url} 
                                  alt={m.title} 
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                                />
                            </div>
                            <div className="p-4 bg-white border border-gray-200 group-hover:border-black transition-colors rounded-b-xl -mt-px relative z-10">
                              <h4 className="font-black text-sm text-black mb-1">{m.title}</h4>
                              <p className="text-xs text-gray-500">{t('dashboard.studentAuthor')}: {m.author}</p>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
}
