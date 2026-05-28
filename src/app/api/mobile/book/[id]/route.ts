import { NextResponse } from 'next/server';
import { getBookById } from '@/lib/actions';
import { addCorsHeaders } from '@/lib/cors';

export async function OPTIONS(request: Request) {
  return addCorsHeaders(NextResponse.json({}));
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const book = await getBookById(id);
    if (!book) {
      return addCorsHeaders(NextResponse.json({ error: 'Book not found' }, { status: 404 }));
    }
    return addCorsHeaders(NextResponse.json({ book }));
  } catch (error: any) {
    return addCorsHeaders(NextResponse.json({ error: error.message }, { status: 500 }));
  }
}

