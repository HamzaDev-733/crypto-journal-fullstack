// News feed API calls. Expected backend endpoint:
//   GET /news -> { news: [{ title, source, url }] }
//
// Falls back to a small static sample if the backend isn't reachable
// yet, so the Dashboard never has to show a completely empty feed
// during local development.
import api from './api';

const FALLBACK_NEWS = [
  { title: 'Connect a /news endpoint to replace this feed', source: 'Crypto Journal', url: '#' },
  { title: 'Sample headline — Bitcoin volatility eases', source: 'Sample Source', url: '#' },
  { title: 'Sample headline — Ethereum network upgrade', source: 'Sample Source', url: '#' },
];

export async function fetchNews() {
  try {
    const { data } = await api.get('/news');
    return data.news ?? data;
  } catch {
    return FALLBACK_NEWS;
  }
}
