import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function PUT(request) {
  const store = getStore();
  const user = store.getUserFromToken(request.headers.get('x-player-token'));
  if (!user) return NextResponse.json({ error: 'Please login first' }, { status: 401 });
  const { accountHolder, accountNo, ifsc, upiId } = await request.json();
  user.bank = {
    accountHolder: accountHolder || user.bank.accountHolder,
    accountNo: accountNo ?? user.bank.accountNo,
    ifsc: ifsc ?? user.bank.ifsc,
    upiId: upiId ?? user.bank.upiId,
  };
  return NextResponse.json({ user: store.sanitizeUser(user) });
}
