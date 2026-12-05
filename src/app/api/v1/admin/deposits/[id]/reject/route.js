import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(_request, context) {
  try {
    const { id } = await context.params;
    return NextResponse.json({ deposit: getStore().rejectDeposit(id) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
