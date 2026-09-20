import { NextResponse } from 'next/server';
import { getBookById } from '@/lib/actions';
import { addCorsHeaders } from '@/lib/cors';

export async function OPTIONS() {
  return addCorsHeaders(new NextResponse(null, { status: 204 }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const book = await getBookById(id);
    if (!book) {
      return addCorsHeaders(NextResponse.json({ error: 'Book not found' }, { status: 404 }));
    }
    return addCorsHeaders(NextResponse.json({ book }));
  } catch (error: unknown) {
    console.error('Mobile book API failed:', error);
    return addCorsHeaders(
      NextResponse.json({ error: 'Unable to load book' }, { status: 500 }),
    );
  }
}
