import { NextResponse } from 'next/server';
import fs from 'fs';

export async function GET() {
  try {
    const tradesFile = '/home/agentadmin/.openclaw/workspace/crypto-trader/logs/paper-trades.json';
    const initialBalance = 50;
    
    let balance = initialBalance;
    
    if (fs.existsSync(tradesFile)) {
      const data = fs.readFileSync(tradesFile, 'utf-8');
      const trades = JSON.parse(data);
      
      // Calculate current balance based on open positions
      // This is a simplified calculation
      const buyTrades = trades.filter((t: any) => t.action === 'buy');
      const sellTrades = trades.filter((t: any) => t.action === 'sell');
      
      // For paper trading, just track P&L
      let pnl = 0;
      trades.forEach((t: any) => {
        if (t.action === 'buy') {
          pnl -= (t.positionSize / 100) * initialBalance;
        } else if (t.action === 'sell') {
          pnl += (t.positionSize / 100) * initialBalance;
        }
      });
      
      balance = initialBalance + pnl;
    }
    
    return NextResponse.json({ balance });
  } catch (err) {
    return NextResponse.json({ balance: 50 }, { status: 200 });
  }
}
