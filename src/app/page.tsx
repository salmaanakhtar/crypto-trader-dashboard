'use client';

import { useState, useEffect } from 'react';

interface Trade {
  symbol: string;
  action: string;
  positionSize: number;
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  confidence: number;
  executedAt: string;
}

interface Analysis {
  symbol: string;
  sentiment: string;
  confidence: number;
  sources: string[];
  keyFindings: string[];
  price: number;
  trend: string;
  rsi: number;
  recommendation: string;
}

export default function Dashboard() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [balance, setBalance] = useState(50);
  const [lastUpdate, setLastUpdate] = useState<string>('');

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  async function fetchData() {
    try {
      // Fetch trades
      const tradesRes = await fetch('/api/trades');
      const tradesData = await tradesRes.json();
      setTrades(tradesData.trades || []);
      
      // Fetch analyses
      const analysesRes = await fetch('/api/analyses');
      const analysesData = await analysesRes.json();
      setAnalyses(analysesData.analyses || []);
      
      // Calculate balance from trades
      const balanceRes = await fetch('/api/balance');
      const balanceData = await balanceRes.json();
      setBalance(balanceData.balance || 50);
      
      setLastUpdate(new Date().toLocaleString());
    } catch (err) {
      console.error('Failed to fetch data:', err);
    }
  }

  const totalPnL = trades.reduce((sum, t) => {
    if (t.action === 'buy') return sum - (t.positionSize / 100 * 50);
    return sum + (t.positionSize / 100 * 50);
  }, 0);

  return (
    <>
      <div className="container">
        <header className="header">
          <h1>🤖 Crypto Trader Dashboard</h1>
          <p className="subtitle">4-Agent Trading System | Mission: $50 → $100+</p>
        </header>

        <div className="stats-grid">
          <div className="stat-card balance">
            <h3>💰 Balance</h3>
            <div className="value">${balance.toFixed(2)}</div>
          </div>
          <div className="stat-card pnl">
            <h3>📈 P&L</h3>
            <div className="value">${totalPnL.toFixed(2)}</div>
          </div>
          <div className="stat-card trades">
            <h3>🔄 Trades</h3>
            <div className="value">{trades.length}</div>
          </div>
          <div className="stat-card pairs">
            <h3>📊 Pairs</h3>
            <div className="value">{analyses.length}</div>
          </div>
        </div>

        <section className="section">
          <h2>📊 Live Market Analysis</h2>
          <div className="analysis-grid">
            {analyses.map((a) => (
              <div key={a.symbol} className="analysis-card">
                <div className="analysis-header">
                  <span className="symbol">{a.symbol}</span>
                  <span className={`sentiment ${a.sentiment}`}>
                    {a.sentiment === 'bullish' ? '🐂' : a.sentiment === 'bearish' ? '🐻' : '⚪'} {a.sentiment}
                  </span>
                </div>
                <div className="analysis-body">
                  <div className="row">
                    <span>Price</span>
                    <span>${a.price?.toLocaleString() || 'N/A'}</span>
                  </div>
                  <div className="row">
                    <span>Trend</span>
                    <span>{a.trend}</span>
                  </div>
                  <div className="row">
                    <span>RSI</span>
                    <span>{a.rsi?.toFixed(1) || 'N/A'}</span>
                  </div>
                  <div className="row">
                    <span>Signal</span>
                    <span className={a.recommendation}>{a.recommendation}</span>
                  </div>
                  <div className="row">
                    <span>Confidence</span>
                    <span>{(a.confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
                {a.keyFindings?.[0] && (
                  <div className="finding">💡 {a.keyFindings[0]}</div>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="section">
          <h2>📜 Trade History</h2>
          {trades.length === 0 ? (
            <p className="empty">No trades yet</p>
          ) : (
            <table className="trades-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Pair</th>
                  <th>Action</th>
                  <th>Size</th>
                  <th>Entry</th>
                  <th>SL</th>
                  <th>TP</th>
                  <th>Conf.</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t, i) => (
                  <tr key={i}>
                    <td>{new Date(t.executedAt).toLocaleString()}</td>
                    <td>{t.symbol}</td>
                    <td className={t.action}>{t.action.toUpperCase()}</td>
                    <td>{t.positionSize}%</td>
                    <td>${t.entryPrice?.toFixed(2)}</td>
                    <td>${t.stopLoss?.toFixed(2)}</td>
                    <td>${t.takeProfit?.toFixed(2)}</td>
                    <td>{(t.confidence * 100).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <footer className="footer">
          Last updated: {lastUpdate || 'Loading...'}
        </footer>
      </div>

      <style jsx>{`
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: #0f0f0f;
          min-height: 100vh;
          color: #fff;
        }
        
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        
        .header h1 {
          margin: 0;
          font-size: 2rem;
          background: linear-gradient(135deg, #00d4ff, #7c3aed);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        
        .subtitle {
          color: #888;
          margin: 5px 0 0;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 30px;
        }
        
        .stat-card {
          background: #1a1a1a;
          border-radius: 12px;
          padding: 20px;
          text-align: center;
          border: 1px solid #333;
        }
        
        .stat-card h3 {
          margin: 0;
          font-size: 0.9rem;
          color: #888;
          font-weight: 500;
        }
        
        .stat-card .value {
          font-size: 2rem;
          font-weight: 700;
          margin-top: 10px;
        }
        
        .balance .value { color: #00d4ff; }
        .pnl .value { color: #10b981; }
        
        .section {
          margin-bottom: 30px;
        }
        
        .section h2 {
          font-size: 1.2rem;
          margin-bottom: 15px;
          color: #fff;
        }
        
        .analysis-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 15px;
        }
        
        .analysis-card {
          background: #1a1a1a;
          border-radius: 12px;
          padding: 15px;
          border: 1px solid #333;
        }
        
        .analysis-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 10px;
          border-bottom: 1px solid #333;
        }
        
        .symbol {
          font-weight: 700;
          font-size: 1.1rem;
        }
        
        .sentiment {
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 0.8rem;
          text-transform: capitalize;
        }
        
        .sentiment.bullish { background: #10b98122; color: #10b981; }
        .sentiment.bearish { background: #ef444422; color: #ef4444; }
        .sentiment.neutral { background: #6b728022; color: #6b7280; }
        
        .analysis-body .row {
          display: flex;
          justify-content: space-between;
          padding: 6px 0;
          font-size: 0.9rem;
        }
        
        .analysis-body .row span:first-child {
          color: #888;
        }
        
        .recommendation {
          font-weight: 600;
        }
        
        .recommendation.buy { color: #10b981; }
        .recommendation.sell { color: #ef4444; }
        .recommendation.hold { color: #6b7280; }
        
        .finding {
          margin-top: 10px;
          padding: 8px;
          background: #7c3aed22;
          border-radius: 6px;
          font-size: 0.8rem;
          color: #a78bfa;
        }
        
        .trades-table {
          width: 100%;
          background: #1a1a1a;
          border-radius: 12px;
          border-collapse: collapse;
          overflow: hidden;
        }
        
        .trades-table th,
        .trades-table td {
          padding: 12px 15px;
          text-align: left;
          border-bottom: 1px solid #333;
        }
        
        .trades-table th {
          background: #252525;
          font-weight: 600;
          font-size: 0.85rem;
          color: #888;
        }
        
        .trades-table td.action {
          font-weight: 600;
        }
        
        .trades-table td.buy { color: #10b981; }
        .trades-table td.sell { color: #ef4444; }
        
        .empty {
          text-align: center;
          color: #666;
          padding: 40px;
        }
        
        .footer {
          text-align: center;
          color: #666;
          font-size: 0.8rem;
          padding: 20px;
        }
      `}</style>
    </>
  );
}
