import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request) {
  const token = request.headers.get('x-player-token');
  if (token) getStore().sessions.delete(token);
  return NextResponse.json({ ok: true });
}
