import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';
import { PANNA_MASTER, RED_JODIS } from '@/lib/matka';

export async function GET(request) {
  const store = getStore();
  const token = request.headers.get('x-player-token');
  const user = store.getUserFromToken(token);
  return NextResponse.json({
    user: store.sanitizeUser(user),
    wallet: user ? store.getWalletSnapshot(user.id) : null,
    gameRates: store.gameRates,
    settings: store.settings,
    redJodis: Array.from(RED_JODIS),
    pannaMasterCount: PANNA_MASTER.length,
  });
}
