import React, { useEffect, useState } from 'react';
import AppShell from '../layouts/AppShell';
import TradeForm from '../components/TradeForm';
import TradeList from '../components/TradeList';
import NewsFeed from '../components/NewsFeed';
import { USER_NAV_SECTIONS } from '../config/nav';
import { fetchTrades, addTrade as addTradeApi, deleteTrade as deleteTradeApi } from '../services/TradeService';
import { fetchNews } from '../services/NewsService';
import './Trades.css';

function Trades() {
  const [trades, setTrades] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const data = await fetchTrades();
        if (!cancelled) setTrades(data);
      } catch {
        if (!cancelled) setBanner({ type: 'info', text: 'Could not reach the server — trades you add here will stay local until a backend is connected.' });
      } finally {
        if (!cancelled) setLoading(false);
      }
      const newsData = await fetchNews();
      if (!cancelled) setNews(newsData);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAddTrade = async (trade) => {
    try {
      const saved = await addTradeApi(trade);
      setTrades((prev) => [...prev, saved]);
      setBanner({ type: 'success', text: 'Trade saved.' });
    } catch {
      // Backend not reachable — still reflect the trade locally so the
      // UI stays usable during frontend-only development.
      setTrades((prev) => [...prev, { ...trade, id: `local-${Date.now()}` }]);
      setBanner({ type: 'info', text: 'Trade added locally (server unreachable — it will not persist).' });
    }
  };

  const handleDeleteTrade = async (trade, index) => {
    const previous = trades;
    setTrades((prev) => prev.filter((_, i) => i !== index));
    if (trade.id && !String(trade.id).startsWith('local-')) {
      try {
        await deleteTradeApi(trade.id);
      } catch {
        setTrades(previous);
        setBanner({ type: 'error', text: 'Could not delete that trade — please try again.' });
      }
    }
  };

  return (
    <AppShell
      brandName="Crypto Journal"
      brandTag="Trading Desk"
      sections={USER_NAV_SECTIONS}
      topbarProps={{
        statusLabel: 'PAPER TRADING',
        statusSub: 'Practice mode — no real money at risk',
        stats: `${trades.length} trade${trades.length === 1 ? '' : 's'} logged`,
      }}
    >
      <div className="cj-trades-header">
        <h1>Trades</h1>
        <p>Log a new trade and review your full history.</p>
      </div>

      {banner && (
        <div className={`alert-banner is-${banner.type}`}>
          <i className="bi bi-info-circle"></i> {banner.text}
        </div>
      )}

      <div className="row g-3">
        <div className="col-lg-4">
          <TradeForm onAddTrade={handleAddTrade} />
        </div>
        <div className="col-lg-8">
          {loading ? (
            <div className="glass-card panel-loading"><span className="spinner on-dark"></span> Loading trades…</div>
          ) : (
            <TradeList trades={trades} onDelete={handleDeleteTrade} />
          )}
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-12">
          <NewsFeed news={news} />
        </div>
      </div>
    </AppShell>
  );
}

export default Trades;
