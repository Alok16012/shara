import { NextResponse } from 'next/server';
import { PANNA_MASTER } from '@/lib/matka';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = String(searchParams.get('q') || '').trim();
  const type = String(searchParams.get('type') || '').toUpperCase();
  const matches = PANNA_MASTER.filter((item) => {
    if (type && item.type !== type) return false;
    return q ? item.panna.startsWith(q) : true;
  }).slice(0, 20);
  return NextResponse.json({ matches });
}
