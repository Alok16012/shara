import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request) {
  const token = request.headers.get('x-admin-token');
  if (token) getStore().adminSessions.delete(token);
  return NextResponse.json({ ok: true });
}
