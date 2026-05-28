import { Link } from '@/i18n/routing';
import BookCard from '@/components/BookCard';
import SearchBar from '@/components/SearchBar';
import { getLatestBooks } from '@/lib/actions';
import { getTranslations } from 'next-intl/server';

export default async function HomePage() {
  const t = await getTranslations('home');
  const latestBooks = await getLatestBooks(4);

  const DIRECTIONS = [
    {
      icon: '🎧',
      title: t('listen'),
      description: t('listenDesc'),
    },
    {
      icon: '📺',
      title: t('watch'),
      description: t('watchDesc'),
    },
    {
      icon: '🎮',
      title: t('play'),
      description: t('playDesc'),
    },
    {
      icon: '🖼️',
      title: t('view'),
      description: t('viewDesc'),
    },
  ];

  return (
    <div className="bg-white min-h-screen pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <div className="text-center max-w-3xl mx-auto">
            <div className="flex justify-center mb-8">
              <div className="relative">
                <svg
                  width="120"
                  height="100"
                  viewBox="0 0 100 100"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="animate-pulse"
                  aria-hidden="true"
                >
                  <rect x="47" y="10" width="6" height="38" rx="2" fill="black" transform="rotate(0, 50, 48)" />
                  <rect x="47" y="10" width="6" height="35" rx="2" fill="black" transform="rotate(-25, 50, 48)" />
                  <rect x="47" y="10" width="6" height="30" rx="2" fill="black" transform="rotate(-50, 50, 48)" />
                  <rect x="47" y="10" width="6" height="25" rx="2" fill="black" transform="rotate(-75, 50, 48)" />
                  <rect x="47" y="10" width="6" height="35" rx="2" fill="black" transform="rotate(25, 50, 48)" />
                  <rect x="47" y="10" width="6" height="30" rx="2" fill="black" transform="rotate(50, 50, 48)" />
                  <rect x="47" y="10" width="6" height="25" rx="2" fill="black" transform="rotate(75, 50, 48)" />
                  <rect x="8" y="46" width="84" height="7" rx="1" fill="black" />
                </svg>
              </div>
            </div>

            <h1 className="text-5xl sm:text-7xl md:text-8xl font-black tracking-tight text-black leading-none">
              {t('heroTitle')}
            </h1>
            <p className="mt-6 text-lg sm:text-xl font-semibold text-gray-500 max-w-2xl mx-auto">
              {t('heroSubtitle')}
            </p>

            {/* Search */}
            <div className="mt-10 max-w-lg mx-auto">
              <SearchBar />
            </div>

            {/* CTA buttons */}
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/catalog"
                className="inline-flex items-center gap-2 bg-black text-white font-black text-sm px-8 py-4 rounded-full hover:bg-gray-800 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
              >
                {t('exploreCatalog')}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 bg-transparent border-2 border-black text-black font-black text-sm px-8 py-4 rounded-full hover:bg-black hover:text-white transition-all duration-300"
              >
                Conectare
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Four Directions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-black text-black">{t('fourDirections')}</h2>
          <p className="mt-3 text-base font-medium text-gray-500 max-w-xl mx-auto">
            {t('fourDirectionsSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DIRECTIONS.map((dir) => (
            <div
              key={dir.title}
              className="group bg-black text-white rounded-2xl p-6 hover:shadow-[0_0_30px_rgba(0,0,0,0.15)] hover:-translate-y-1 transition-all duration-300 cursor-pointer"
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition-transform duration-300">
                {dir.icon}
              </div>
              <h3 className="text-xl font-black mb-2">{dir.title}</h3>
              <p className="text-sm font-medium text-white/70">{dir.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Additions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl sm:text-4xl font-black text-black">{t('latestAdditions')}</h2>
            <p className="mt-2 text-base font-medium text-gray-500">{t('latestSubtitle')}</p>
          </div>
          <Link
            href="/catalog"
            className="hidden sm:inline-flex items-center gap-2 text-sm font-bold text-black border-2 border-black rounded-full px-5 py-2.5 hover:bg-black hover:text-white transition-all duration-300"
          >
            {t('viewAll')}
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {latestBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 pb-24">
        <div className="bg-black rounded-3xl p-8 sm:p-12 text-white border-4 border-[#C1FF00] shadow-[12px_12px_0px_0px_rgba(193,255,0,1)]">
          <h2 className="text-3xl sm:text-4xl font-black mb-12 text-center">{t('howItWorks')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[#C1FF00] text-black flex items-center justify-center text-2xl font-black mx-auto mb-4 border-2 border-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                1
              </div>
              <h3 className="font-bold text-lg mb-2">{t('step1Title')}</h3>
              <p className="text-sm text-white/70">{t('step1Desc')}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[#C1FF00] text-black flex items-center justify-center text-2xl font-black mx-auto mb-4 border-2 border-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                2
              </div>
              <h3 className="font-bold text-lg mb-2">{t('step2Title')}</h3>
              <p className="text-sm text-white/70">{t('step2Desc')}</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-[#C1FF00] text-black flex items-center justify-center text-2xl font-black mx-auto mb-4 border-2 border-white shadow-[4px_4px_0px_0px_rgba(255,255,255,1)]">
                3
              </div>
              <h3 className="font-bold text-lg mb-2">{t('step3Title')}</h3>
              <p className="text-sm text-white/70">{t('step3Desc')}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
