import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET(request) {
  const store = getStore();
  const user = store.getUserFromToken(request.headers.get('x-player-token'));
  if (!user) return NextResponse.json({ error: 'Please login to view wallet' }, { status: 401 });
  return NextResponse.json({
    user: store.sanitizeUser(user),
    wallet: store.getWalletSnapshot(user.id),
    ledger: store.ledger.filter((l) => l.userId === user.id),
    deposits: store.deposits.filter((d) => d.userId === user.id),
    withdrawals: store.withdrawals.filter((w) => w.userId === user.id),
  });
}
