import { NextResponse } from 'next/server';
import { getStore } from '@/lib/store';

export async function GET(_request, context) {
  try {
    const { slug } = await context.params;
    return NextResponse.json(getStore().getRiskReport(slug));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 404 });
  }
}
