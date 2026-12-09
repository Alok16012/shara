import { NextResponse } from 'next/server';
import { PANNA_MASTER } from '@/lib/matka';
import { isSupabaseConfigured } from '@/lib/supabase';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    pannaMasterCount: PANNA_MASTER.length,
    supabaseConnected: isSupabaseConfigured(),
    timestamp: new Date().toISOString(),
  });
}
