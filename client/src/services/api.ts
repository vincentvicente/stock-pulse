import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const marketApi = {
  getIndices: () => api.get('/market/indices').then(r => r.data),
  getQuote: (symbol: string) => api.get(`/market/quote/${encodeURIComponent(symbol)}`).then(r => r.data),
  getHistory: (symbol: string, range: string) => api.get(`/market/history/${encodeURIComponent(symbol)}`, { params: { range } }).then(r => r.data),
  getProfile: (symbol: string) => api.get(`/market/profile/${encodeURIComponent(symbol)}`).then(r => r.data),
};

export const analysisApi = {
  getTechnical: (symbol: string, indicators: string[]) =>
    api.get(`/analysis/technical/${encodeURIComponent(symbol)}`, {
      params: { indicators: indicators.join(',') },
    }).then(r => r.data),
  getFundamental: (symbol: string) =>
    api.get(`/analysis/fundamental/${encodeURIComponent(symbol)}`).then(r => r.data),
  getPeers: (symbol: string) =>
    api.get(`/analysis/peers/${encodeURIComponent(symbol)}`).then(r => r.data),
};

export const portfolioApi = {
  getAccounts: () => api.get('/portfolio/accounts').then(r => r.data),
  getAccount: (id: string) => api.get(`/portfolio/accounts/${id}`).then(r => r.data),
  createAccount: (name: string) => api.post('/portfolio/accounts', { name }).then(r => r.data),
  executeTrade: (accountId: string, trade: { symbol: string; direction: string; quantity: number; price: number; orderType?: string }) =>
    api.post(`/portfolio/accounts/${accountId}/trade`, trade).then(r => r.data),
  getOrders: (accountId: string, limit?: number, offset?: number) =>
    api.get(`/portfolio/accounts/${accountId}/orders`, { params: { limit, offset } }).then(r => r.data),
  resetAccount: (accountId: string) => api.post(`/portfolio/accounts/${accountId}/reset`).then(r => r.data),
  deleteAccount: (accountId: string) => api.delete(`/portfolio/accounts/${accountId}`),
  createSnapshot: (accountId: string) => api.post(`/portfolio/accounts/${accountId}/snapshot`).then(r => r.data),
  getPerformance: (accountId: string, range: string) => api.get(`/portfolio/accounts/${accountId}/performance`, { params: { range } }).then(r => r.data),
};

export default api;
