import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(_request, context) {
  try {
    const { id } = await context.params;
    return NextResponse.json({ withdrawal: getStore().rejectWithdrawal(id) });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
