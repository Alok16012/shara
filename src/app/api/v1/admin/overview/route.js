import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET(request) {
  const store = getStore();
  if (!store.isValidAdminToken(request.headers.get('x-admin-token'))) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 });
  }
  const users = Array.from(store.users.values()).map((u) => ({
    ...store.sanitizeUser(u),
    wallet: store.getWalletSnapshot(u.id),
    bidCount: store.bets.filter((b) => b.userId === u.id).length,
  }));
  return NextResponse.json({
    summary: store.getExecutiveSummary(),
    users,
    bets: store.bets,
    deposits: store.deposits,
    withdrawals: store.withdrawals,
    auditLog: store.auditLog,
    markets: store.markets,
    settings: store.settings,
    gameRates: store.gameRates,
  });
}
