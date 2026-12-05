import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request, context) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    return NextResponse.json({ withdrawal: getStore().markWithdrawalPaid(id, body?.payoutUtr) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
