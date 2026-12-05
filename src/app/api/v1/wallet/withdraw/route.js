import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request) {
  try {
    const store = getStore();
    const user = store.getUserFromToken(request.headers.get('x-player-token'));
    if (!user) return NextResponse.json({ error: 'Please login first' }, { status: 401 });
    const body = await request.json();
    const wd = store.createWithdrawal(user.id, body || {});
    return NextResponse.json({ withdrawal: wd, wallet: store.getWalletSnapshot(user.id) }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
