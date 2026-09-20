import BookCard from '@/components/BookCard';
import { Link } from '@/i18n/routing';
import { getBooks } from '@/lib/actions';
import { getTranslations } from 'next-intl/server';

interface CatalogPageProps {
  searchParams: Promise<{ search?: string | string[]; page?: string | string[] }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const t = await getTranslations('catalog');
  const params = await searchParams;
  const search = typeof params.search === 'string' ? params.search : '';
  const requestedPage = typeof params.page === 'string' ? Number(params.page) : 1;
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const result = await getBooks({ search: search || undefined, page, perPage: 12 });

  const pageHref = (nextPage: number) => ({
    pathname: '/catalog' as const,
    query: {
      ...(search ? { search } : {}),
      ...(nextPage > 1 ? { page: nextPage.toString() } : {}),
    },
  });

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl sm:text-5xl font-black text-black">{t('title')}</h1>
          <p className="mt-2 text-base font-medium text-gray-500">
            {t('subtitle', { count: result.total })}
          </p>
        </div>

        <form
          action=""
          method="get"
          className="bg-gray-50 border border-gray-200 rounded-2xl p-4 sm:p-6 mb-8"
        >
          <label
            htmlFor="catalog-search"
            className="block text-xs font-black uppercase tracking-wider text-gray-500 mb-1.5"
          >
            {t('search')}
          </label>
          <div className="flex flex-col sm:flex-row gap-3 max-w-2xl">
            <input
              id="catalog-search"
              name="search"
              type="search"
              defaultValue={search}
              maxLength={100}
              placeholder="Titlu sau autor..."
              className="flex-1 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium text-black placeholder-gray-400 outline-none focus:border-black transition-colors"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-black text-white text-sm font-bold hover:bg-gray-800"
            >
              {t('search')}
            </button>
            {search && (
              <Link
                href="/catalog"
                className="px-4 py-2.5 text-center text-sm font-bold text-gray-500 hover:text-black"
              >
                {t('clearFilters')}
              </Link>
            )}
          </div>
        </form>

        {result.books.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {result.books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>

            {result.totalPages > 1 && (
              <nav className="flex items-center justify-center gap-3 mt-10" aria-label="Pagination">
                {page > 1 ? (
                  <Link
                    href={pageHref(page - 1)}
                    className="px-4 py-2 rounded-xl border-2 border-black text-sm font-bold hover:bg-black hover:text-white"
                  >
                    {t('previous')}
                  </Link>
                ) : (
                  <span className="px-4 py-2 rounded-xl border-2 border-black text-sm font-bold opacity-30">
                    {t('previous')}
                  </span>
                )}
                <span className="text-sm font-bold text-gray-500">
                  {t('page', { current: page, total: result.totalPages })}
                </span>
                {page < result.totalPages ? (
                  <Link
                    href={pageHref(page + 1)}
                    className="px-4 py-2 rounded-xl border-2 border-black text-sm font-bold hover:bg-black hover:text-white"
                  >
                    {t('next')}
                  </Link>
                ) : (
                  <span className="px-4 py-2 rounded-xl border-2 border-black text-sm font-bold opacity-30">
                    {t('next')}
                  </span>
                )}
              </nav>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-black text-black">{t('noResults')}</h3>
            <p className="text-sm font-medium text-gray-500 mt-2">{t('noResultsHint')}</p>
            <Link
              href="/catalog"
              className="inline-block mt-4 text-sm font-bold text-black border-2 border-black rounded-full px-5 py-2 hover:bg-black hover:text-white"
            >
              {t('clearFilters')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
