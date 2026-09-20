import { NextResponse } from 'next/server';
import { getBooks, getLatestBooks } from '@/lib/actions';
import { addCorsHeaders } from '@/lib/cors';

export async function OPTIONS() {
  return addCorsHeaders(new NextResponse(null, { status: 204 }));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isLatest = searchParams.get('latest') === 'true';
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '4', 10);
    const page = parseInt(searchParams.get('page') || '1', 10);

    if (isLatest) {
      const books = await getLatestBooks(limit);
      return addCorsHeaders(NextResponse.json({ books }));
    }

    const filters = { search: search || undefined, page, perPage: 20 };
    const result = await getBooks(filters);
    return addCorsHeaders(NextResponse.json(result));
  } catch (error: unknown) {
    console.error('Mobile books API failed:', error);
    return addCorsHeaders(
      NextResponse.json({ error: 'Unable to load books' }, { status: 500 }),
    );
  }
}
