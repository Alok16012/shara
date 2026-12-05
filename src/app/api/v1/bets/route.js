import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET(request) {
  const store = getStore();
  const user = store.getUserFromToken(request.headers.get('x-player-token'));
  if (!user) return NextResponse.json({ error: 'Please login to view your bids' }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status');
  let list = store.bets.filter((b) => b.userId === user.id);
  if (status && status !== 'ALL') list = list.filter((b) => b.status === status.toUpperCase());
  return NextResponse.json({ bets: list });
}

export async function POST(request) {
  try {
    const store = getStore();
    const user = store.getUserFromToken(request.headers.get('x-player-token'));
    if (!user) return NextResponse.json({ error: 'Please login to place a bet' }, { status: 401 });
    const body = await request.json();
    const result = store.placeBets(user.id, body || {});
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
