import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const tradesFile = '/home/agentadmin/.openclaw/workspace/crypto-trader/logs/paper-trades.json';
    
    if (!fs.existsSync(tradesFile)) {
      return NextResponse.json({ trades: [] });
    }
    
    const data = fs.readFileSync(tradesFile, 'utf-8');
    const trades = JSON.parse(data);
    
    return NextResponse.json({ trades: trades.reverse() });
  } catch (err) {
    return NextResponse.json({ trades: [], error: 'Failed to read trades' }, { status: 500 });
  }
}
