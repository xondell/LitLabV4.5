import { getBookById } from '@/lib/actions';
import { notFound } from 'next/navigation';
import BookDetailClient from './BookDetailClient';

export default async function BookPage({ params }: { params: Promise<{ id: string; locale: string }> }) {
  const { id } = await params;
  const book = await getBookById(id);

  if (!book) {
    notFound();
  }

  return <BookDetailClient book={book} />;
}
