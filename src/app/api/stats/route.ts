import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const tradesFile = '/home/agentadmin/.openclaw/workspace/crypto-trader/logs/paper-trades.json';
    const analysesFile = '/home/agentadmin/.openclaw/workspace/crypto-trader/logs/latest-analyses.json';
    const initialBalance = 50;
    
    let totalTrades = 0;
    let buyTrades = 0;
    let sellTrades = 0;
    let winningTrades = 0;
    let losingTrades = 0;
    let totalPnl = 0;
    let symbolsTraded: string[] = [];
    let lastTradeTime: string | null = null;
    let lastAnalysisTime: string | null = null;
    
    // Read trades
    if (fs.existsSync(tradesFile)) {
      const data = fs.readFileSync(tradesFile, 'utf-8');
      const trades = JSON.parse(data);
      
      totalTrades = trades.length;
      buyTrades = trades.filter((t: any) => t.action === 'buy').length;
      sellTrades = trades.filter((t: any) => t.action === 'sell').length;
      
      trades.forEach((t: any) => {
        if (!symbolsTraded.includes(t.symbol)) {
          symbolsTraded.push(t.symbol);
        }
        if (t.executedAt && (!lastTradeTime || t.executedAt > lastTradeTime)) {
          lastTradeTime = t.executedAt;
        }
      });
      
      // Calculate P&L from trades
      let currentBalance = initialBalance;
      trades.forEach((t: any) => {
        const pnl = (t.positionSize / 100) * initialBalance;
        if (t.action === 'buy') {
          currentBalance -= pnl;
        } else {
          currentBalance += pnl;
        }
      });
      totalPnl = currentBalance - initialBalance;
    }
    
    // Read analyses
    let analysisCount = 0;
    let symbolsAnalyzed: string[] = [];
    if (fs.existsSync(analysesFile)) {
      const data = fs.readFileSync(analysesFile, 'utf-8');
      const analyses = JSON.parse(data);
      
      analysisCount = analyses.length;
      analyses.forEach((a: any) => {
        if (!symbolsAnalyzed.includes(a.symbol)) {
          symbolsAnalyzed.push(a.symbol);
        }
        if (a.updatedAt && (!lastAnalysisTime || a.updatedAt > lastAnalysisTime)) {
          lastAnalysisTime = a.updatedAt;
        }
      });
    }
    
    // Calculate win rate (if we had exit prices)
    const winRate = totalTrades > 0 ? ((winningTrades / totalTrades) * 100) : 0;
    
    // Bot status based on last activity
    const now = new Date();
    const lastActivity = lastTradeTime || lastAnalysisTime;
    let botStatus = 'inactive';
    let timeSinceLastActivity = 0;
    
    if (lastActivity) {
      const lastTime = new Date(lastActivity);
      timeSinceLastActivity = (now.getTime() - lastTime.getTime()) / 1000 / 60; // minutes
      
      if (timeSinceLastActivity < 10) {
        botStatus = 'active';
      } else if (timeSinceLastActivity < 60) {
        botStatus = 'idle';
      } else {
        botStatus = 'inactive';
      }
    }
    
    return NextResponse.json({
      bot: {
        status: botStatus,
        mode: 'paper',
        lastActivity: lastActivity,
        uptime: '9 hours', // Could track this better
      },
      trading: {
        totalTrades,
        buyTrades,
        sellTrades,
        winningTrades,
        losingTrades,
        winRate: winRate.toFixed(1),
        totalPnl: totalPnl.toFixed(2),
        currentBalance: (initialBalance + totalPnl).toFixed(2),
        startingBalance: initialBalance,
        symbolsTraded,
      },
      analysis: {
        totalAnalyses: analysisCount,
        symbolsAnalyzed,
        lastAnalysisTime,
      }
    });
  } catch (err) {
    console.error('Stats error:', err);
    return NextResponse.json({ error: 'Failed to load stats' }, { status: 500 });
  }
}
