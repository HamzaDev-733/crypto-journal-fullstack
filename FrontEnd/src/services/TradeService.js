// Trade-related API calls. Expected backend endpoints (all auth'd):
//   GET    /trades       -> { trades: [...] }
//   POST   /trades        { coin, entry, exit } -> { trade }
//   DELETE /trades/:id    -> 204
import api from './api';

export async function fetchTrades() {
  const { data } = await api.get('/trades');
  return data.trades ?? data;
}

export async function addTrade(trade) {
  const { data } = await api.post('/trades', trade);
  return data.trade ?? data;
}

export async function deleteTrade(id) {
  await api.delete(`/trades/${id}`);
}
