import { getBookById } from '@/lib/actions';
import { notFound } from 'next/navigation';
import BookDetailClient from './BookDetailClient';

export default async function BookPage({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id, locale } = await params;
  const book = await getBookById(id, locale);

  if (!book) {
    notFound();
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const pageUrl = new URL(`/${locale}/book/${book.id}`, siteUrl).toString();

  return <BookDetailClient book={book} pageUrl={pageUrl} />;
}
