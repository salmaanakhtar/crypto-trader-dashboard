'use client';
import { useState, useEffect } from 'react';

interface PriceData {
  price: number;
  change24h: number;
  volume: number;
}

interface Balance {
  balance: number;
  totalPnl: number;
  startingBalance: number;
  updatedAt: string;
}

interface Position {
  symbol: string;
  action: string;
  quantity: number;
  entryPrice: number;
  currentPrice: number;
  pnl: number;
}

interface Trade {
  symbol: string;
  action: string;
  quantity: number;
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  executedAt: string;
}

const API_BASE = ''; // Use relative paths - routes through Next.js API

export default function Home() {
  const [tab, setTab] = useState('dashboard');
  const [prices, setPrices] = useState<Record<string, PriceData>>({});
  const [lastUpdate, setLastUpdate] = useState('');
  const [balance, setBalance] = useState<Balance | null>(null);
  const [positions, setPositions] = useState<Position[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'positions', label: 'Positions' },
    { id: 'trades', label: 'Trades' },
    { id: 'stats', label: 'Stats' },
  ];

  useEffect(() => {
    const fetchPrices = async () => {
      const pairs = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'XRPUSDT', 'ADAUSDT', 'DOGEUSDT'];
      const newPrices: Record<string, PriceData> = {};
      
      await Promise.all(pairs.map(async (pair) => {
        try {
          const res = await fetch('https://testnet.binance.vision/api/v3/ticker/24hr?symbol=' + pair);
          const data = await res.json();
          const symbol = pair.replace('USDT', '');
          newPrices[symbol] = { price: parseFloat(data.lastPrice), change24h: parseFloat(data.priceChangePercent), volume: parseFloat(data.volume) };
        } catch (e) { }
      }));
      
      setPrices(newPrices);
      setLastUpdate(new Date().toLocaleTimeString());
    };

    const fetchTradingData = async () => {
      setLoading(true);
      try {
        const [balanceRes, positionsRes, tradesRes] = await Promise.all([
          fetch(`${API_BASE}/api/balance`),
          fetch(`${API_BASE}/api/positions`),
          fetch(`${API_BASE}/api/trades`)
        ]);

        const balanceData = await balanceRes.json();
        const positionsData = await positionsRes.json();
        const tradesData = await tradesRes.json();

        setBalance(balanceData);
        setPositions(positionsData);
        setTrades(tradesData);
      } catch (e) {
        console.error('Failed to fetch trading data:', e);
      }
      setLoading(false);
    };
    
    fetchPrices();
    fetchTradingData();
    const interval = setInterval(() => {
      fetchPrices();
      fetchTradingData();
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a0a', color: '#fff', fontFamily: 'system-ui' }}>
      <header style={{ padding: '15px 20px', borderBottom: '1px solid #222', display: 'flex', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0, fontSize: '1.2rem' }}>Crypto Trader</h1>
        <span style={{ color: '#666' }}>TESTNET</span>
      </header>

      <nav style={{ display: 'flex', gap: '5px', padding: '10px 20px', borderBottom: '1px solid #222' }}>
        {tabs.map(t => (
          <button key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              background: tab === t.id ? '#7c3aed' : 'transparent',
              color: tab === t.id ? '#fff' : '#888',
              border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer'
            }}>
            {t.label}
          </button>
        ))}
      </nav>

      <main style={{ padding: '20px' }}>
        {loading && <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>Loading trading data...</div>}
        {!loading && tab === 'dashboard' && <Dashboard balance={balance} positions={positions} prices={prices} />}
        {!loading && tab === 'positions' && <Positions positions={positions} prices={prices} />}
        {!loading && tab === 'trades' && <Trades trades={trades} />}
        {!loading && tab === 'stats' && <Stats />}
      </main>

      <footer style={{ padding: '15px', textAlign: 'center', color: '#444', fontSize: '0.75rem' }}>
        Updated: {lastUpdate}
      </footer>
    </div>
  );
}

function Dashboard({ balance, positions, prices }: { balance: Balance | null, positions: Position[], prices: Record<string, PriceData> }) {
  const bal = balance ?? { balance: 0, totalPnl: 0, startingBalance: 0, updatedAt: '' };
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '30px' }}>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888' }}>BALANCE</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#00d4ff' }}>${bal.balance.toFixed(2)}</div>
        </div>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888' }}>TOTAL P&L</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: bal.totalPnl >= 0 ? '#10b981' : '#ef4444' }}>
            {bal.totalPnl >= 0 ? '+' : ''}${bal.totalPnl.toFixed(2)}
          </div>
        </div>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888' }}>POSITIONS</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#fbbf24' }}>{positions.length}</div>
        </div>
      </div>

      <h3 style={{ color: '#888', marginBottom: '15px' }}>Live Prices</h3>
      <div style={{ background: '#111', borderRadius: '12px' }}>
        {Object.entries(prices).map(([symbol, data]) => (
          <div key={symbol} style={{ padding: '15px', borderBottom: '1px solid #1a1a1a', display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ fontWeight: 'bold' }}>{symbol}</div>
            <div style={{ textAlign: 'right' }}>
              <div>${data.price?.toLocaleString()}</div>
              <div style={{ color: data.change24h >= 0 ? '#10b981' : '#ef4444', fontSize: '0.8rem' }}>
                {data.change24h >= 0 ? '▲' : '▼'} {data.change24h?.toFixed(2)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Positions({ positions, prices }: { positions: Position[], prices: Record<string, PriceData> }) {
  if (positions.length === 0) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#666' }}>No open positions</div>;
  }

  return (
    <div style={{ background: '#111', borderRadius: '12px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #222' }}>
            <th style={{ textAlign: 'left', padding: '12px', color: '#666' }}>Symbol</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Action</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Quantity</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Entry</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Current</th>
            <th style={{ textAlign: 'right', color: '#666' }}>P&L</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((pos, i) => (
            <tr key={i} style={{ borderBottom: '1px solid #1a1a1a' }}>
              <td style={{ padding: '12px', fontWeight: 'bold' }}>{pos.symbol}</td>
              <td style={{ textAlign: 'right', color: pos.action === 'BUY' ? '#10b981' : '#ef4444' }}>{pos.action}</td>
              <td style={{ textAlign: 'right' }}>{pos.quantity}</td>
              <td style={{ textAlign: 'right' }}>${pos.entryPrice.toFixed(2)}</td>
              <td style={{ textAlign: 'right' }}>${pos.currentPrice.toFixed(2)}</td>
              <td style={{ textAlign: 'right', color: pos.pnl >= 0 ? '#10b981' : '#ef4444' }}>
                {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Trades({ trades }: { trades: Trade[] }) {
  if (trades.length === 0) {
    return <div style={{ textAlign: 'center', padding: '60px', color: '#666' }}>No executed trades</div>;
  }

  return (
    <div style={{ background: '#111', borderRadius: '12px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #222' }}>
            <th style={{ textAlign: 'left', padding: '12px', color: '#666' }}>Time</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Symbol</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Action</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Quantity</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Entry</th>
            <th style={{ textAlign: 'right', color: '#666' }}>Exit</th>
            <th style={{ textAlign: 'right', color: '#666' }}>P&L</th>
          </tr>
        </thead>
        <tbody>
          {trades.map((trade, i) => {
            const time = new Date(trade.executedAt).toLocaleTimeString();
            return (
              <tr key={i} style={{ borderBottom: '1px solid #1a1a1a' }}>
                <td style={{ padding: '12px', color: '#888' }}>{time}</td>
                <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{trade.symbol}</td>
                <td style={{ textAlign: 'right', color: trade.action === 'BUY' ? '#10b981' : '#ef4444' }}>{trade.action}</td>
                <td style={{ textAlign: 'right' }}>{trade.quantity}</td>
                <td style={{ textAlign: 'right' }}>${trade.entryPrice.toFixed(2)}</td>
                <td style={{ textAlign: 'right' }}>${trade.exitPrice.toFixed(2)}</td>
                <td style={{ textAlign: 'right', color: trade.pnl >= 0 ? '#10b981' : '#ef4444' }}>
                  {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

interface BotStats {
  bot: {
    status: string;
    mode: string;
    lastActivity: string | null;
    uptime: string;
  };
  trading: {
    totalTrades: number;
    buyTrades: number;
    sellTrades: number;
    winningTrades: number;
    losingTrades: number;
    winRate: string;
    totalPnl: string;
    currentBalance: string;
    startingBalance: number;
    symbolsTraded: string[];
  };
  analysis: {
    totalAnalyses: number;
    symbolsAnalyzed: string[];
    lastAnalysisTime: string | null;
  };
}

function Stats() {
  const [stats, setStats] = useState<BotStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>Loading stats...</div>;
  }

  if (!stats) {
    return <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>No stats available</div>;
  }

  const { bot, trading, analysis } = stats;
  const statusColor = bot.status === 'active' ? '#10b981' : bot.status === 'idle' ? '#fbbf24' : '#ef4444';

  return (
    <div>
      {/* Bot Status */}
      <div style={{ background: '#111', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ color: '#888', fontSize: '0.8rem' }}>BOT STATUS</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: statusColor, textTransform: 'uppercase' }}>
              {bot.status}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: '#888', fontSize: '0.8rem' }}>MODE</div>
            <div style={{ fontSize: '1rem', color: '#00d4ff' }}>{bot.mode.toUpperCase()}</div>
          </div>
        </div>
        <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #222', color: '#666', fontSize: '0.8rem' }}>
          Last activity: {bot.lastActivity ? new Date(bot.lastActivity).toLocaleString() : 'Never'}
        </div>
      </div>

      {/* Trading Stats */}
      <h3 style={{ color: '#888', marginBottom: '15px' }}>Trading Performance</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' }}>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888', fontSize: '0.8rem' }}>TOTAL TRADES</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{trading.totalTrades}</div>
        </div>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888', fontSize: '0.8rem' }}>WIN RATE</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{trading.winRate}%</div>
        </div>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888', fontSize: '0.8rem' }}>TOTAL P&L</div>
          <div style={{ fontSize: '2rem', fontWeight: 'bold', color: parseFloat(trading.totalPnl) >= 0 ? '#10b981' : '#ef4444' }}>
            {parseFloat(trading.totalPnl) >= 0 ? '+' : ''}{trading.totalPnl}%
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px', marginBottom: '20px' }}>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888', fontSize: '0.8rem' }}>BUY TRADES</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#10b981' }}>{trading.buyTrades}</div>
        </div>
        <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
          <div style={{ color: '#888', fontSize: '0.8rem' }}>SELL TRADES</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ef4444' }}>{trading.sellTrades}</div>
        </div>
      </div>

      <div style={{ background: '#111', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ color: '#888' }}>Current Balance</span>
          <span style={{ fontWeight: 'bold' }}>${trading.currentBalance}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#888' }}>Starting Balance</span>
          <span>${trading.startingBalance}</span>
        </div>
      </div>

      {/* Analysis Stats */}
      <h3 style={{ color: '#888', marginBottom: '15px' }}>Analysis</h3>
      <div style={{ background: '#111', padding: '20px', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ color: '#888' }}>Total Analyses</span>
          <span style={{ fontWeight: 'bold' }}>{analysis.totalAnalyses}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <span style={{ color: '#888' }}>Symbols Analyzed</span>
          <span>{analysis.symbolsAnalyzed.join(', ') || 'None'}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: '#888' }}>Last Analysis</span>
          <span>{analysis.lastAnalysisTime ? new Date(analysis.lastAnalysisTime).toLocaleString() : 'Never'}</span>
        </div>
      </div>
    </div>
  );
}
