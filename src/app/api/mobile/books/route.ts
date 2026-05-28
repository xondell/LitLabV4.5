import { NextResponse } from 'next/server';
import { getBooks, getLatestBooks } from '@/lib/actions';
import { addCorsHeaders } from '@/lib/cors';

export async function OPTIONS(request: Request) {
  return addCorsHeaders(NextResponse.json({}));
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isLatest = searchParams.get('latest') === 'true';
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '4', 10);

    if (isLatest) {
      const books = await getLatestBooks(limit);
      return addCorsHeaders(NextResponse.json({ books }));
    }

    const filters = search ? { search } : {};
    const result = await getBooks(filters);
    return addCorsHeaders(NextResponse.json(result));
  } catch (error: any) {
    return addCorsHeaders(NextResponse.json({ error: error.message }, { status: 500 }));
  }
}

