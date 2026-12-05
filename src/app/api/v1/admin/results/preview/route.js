import { NextResponse } from 'next/server';
import { getAnk, isValidPanna } from '@/lib/matka';

export async function POST(request) {
  const { panna } = await request.json();
  if (!isValidPanna(panna)) {
    return NextResponse.json({ valid: false, error: 'Not one of the 220 valid Matka pannas' }, { status: 400 });
  }
  return NextResponse.json({ valid: true, panna, ank: getAnk(panna) });
}
