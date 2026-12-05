import { NextResponse } from 'next/server';
import {
  expandMotor,
  expandByAnk,
  expandOddEven,
  expandJodiFamily,
  expandCycleJodi,
} from '@/lib/matka';

export async function POST(request) {
  const { tool, input, subtype } = await request.json();
  let picks = [];
  if (tool === 'MOTOR') picks = expandMotor(input, subtype || 'SP');
  else if (tool === 'BY_ANK') picks = expandByAnk(input, subtype || 'SP');
  else if (tool === 'ODD_EVEN') picks = expandOddEven(input);
  else if (tool === 'JODI_FAMILY') picks = expandJodiFamily(input);
  else if (tool === 'CYCLE_JODI') picks = expandCycleJodi(input);
  else return NextResponse.json({ error: 'Unknown helper tool' }, { status: 400 });

  return NextResponse.json({ tool, picks, count: picks.length });
}
