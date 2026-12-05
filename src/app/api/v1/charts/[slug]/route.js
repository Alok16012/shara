import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET(_request, context) {
  const { slug } = await context.params;
  const store = getStore();
  const market = store.markets.find((m) => m.slug === slug);
  if (!market) return NextResponse.json({ error: 'Market not found' }, { status: 404 });
  return NextResponse.json({ market, weeks: store.charts.get(market.slug) || [] });
}
