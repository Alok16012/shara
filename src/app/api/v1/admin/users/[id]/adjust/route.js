import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request, context) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const wallet = getStore().adminAdjustWallet({
      userId: id,
      amount: body?.amount,
      note: body?.note,
    });
    return NextResponse.json({ wallet });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
