import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET() {
  const store = getStore();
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
  });
}
