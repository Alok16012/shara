import { NextResponse } from 'next/server';
import { PANNA_MASTER } from '@/lib/matka';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    pannaMasterCount: PANNA_MASTER.length,
    timestamp: new Date().toISOString(),
  });
}
