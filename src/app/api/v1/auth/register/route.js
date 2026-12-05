import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request) {
  try {
    const body = await request.json();
    const out = getStore().registerPlayer(body || {});
    return NextResponse.json(out, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
