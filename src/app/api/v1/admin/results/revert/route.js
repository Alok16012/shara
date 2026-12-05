import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request) {
  try {
    const body = await request.json();
    return NextResponse.json(getStore().revertResult(body || {}));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
