import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function POST(request) {
  const store = getStore();
  if (!store.isValidAdminToken(request.headers.get('x-admin-token'))) {
    return NextResponse.json({ error: 'Admin authentication required' }, { status: 401 });
  }
  try {
    const body = await request.json();
    const market = store.adminUpdateMarket(body || {});
    return NextResponse.json({ market });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
