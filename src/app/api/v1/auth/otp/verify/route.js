import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request) {
  try {
    const body = await request.json();
    const out = await getStore().verifyLoginOtp(body || {});
    return NextResponse.json(out);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
