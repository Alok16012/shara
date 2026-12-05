import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET(request) {
  const store = getStore();
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category');
  const status = searchParams.get('status');
  const q = searchParams.get('q');

  let list = store.markets;
  if (category && category !== 'ALL') list = list.filter((m) => m.category === category.toUpperCase());
  if (status && status !== 'ALL') list = list.filter((m) => m.status === status.toUpperCase());
  if (q) {
    const term = q.trim().toLowerCase();
    list = list.filter((m) => m.name.toLowerCase().includes(term));
  }
  return NextResponse.json({ markets: list, updatedAt: new Date().toISOString() });
}
