import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import api from '../../services/api';

interface WatchlistItem { id: string; symbol: string; }
interface WatchlistGroup { id: string; name: string; items: WatchlistItem[]; }

export default function Watchlist() {
  const { t } = useTranslation();
  const [groups, setGroups] = useState<WatchlistGroup[]>([]);
  const [newSymbol, setNewSymbol] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  useEffect(() => {
    api.get('/watchlist/groups').then(r => {
      setGroups(r.data);
      if (r.data.length > 0) setSelectedGroup(r.data[0].id);
    }).catch(() => {});
  }, []);

  const addSymbol = async () => {
    if (!selectedGroup || !newSymbol.trim()) return;
    await api.post(`/watchlist/groups/${selectedGroup}/symbols`, { symbol: newSymbol.trim() });
    setNewSymbol('');
    const r = await api.get('/watchlist/groups');
    setGroups(r.data);
  };

  const removeSymbol = async (groupId: string, symbol: string) => {
    await api.delete(`/watchlist/groups/${groupId}/symbols/${symbol}`);
    const r = await api.get('/watchlist/groups');
    setGroups(r.data);
  };

  const activeGroup = groups.find(g => g.id === selectedGroup);

  return (
    <div className="mt-8">
      <h2 className="text-xl font-bold mb-4">{t('market.watchlist')}</h2>
      <div className="flex gap-2 mb-4">
        {groups.map(g => (
          <button key={g.id} onClick={() => setSelectedGroup(g.id)}
            className={`px-3 py-1 rounded ${g.id === selectedGroup ? 'bg-emerald-600' : 'bg-gray-800'}`}>
            {g.name}
          </button>
        ))}
      </div>
      {activeGroup && (
        <>
          <div className="flex gap-2 mb-4">
            <input value={newSymbol} onChange={e => setNewSymbol(e.target.value)}
              placeholder="AAPL" className="bg-gray-800 rounded px-3 py-1 text-white" onKeyDown={e => e.key === 'Enter' && addSymbol()} />
            <button onClick={addSymbol} className="bg-emerald-600 px-3 py-1 rounded">{t('market.addToWatchlist')}</button>
          </div>
          <div className="bg-gray-900 rounded-xl border border-gray-800">
            {activeGroup.items.map(item => (
              <div key={item.id} className="flex justify-between items-center px-4 py-3 border-b border-gray-800 last:border-b-0">
                <Link to={`/stock/${item.symbol}`} className="font-mono font-bold text-emerald-400 hover:text-emerald-300 transition-colors">{item.symbol}</Link>
                <button onClick={() => removeSymbol(activeGroup.id, item.symbol)} className="text-gray-500 hover:text-red-400">x</button>
              </div>
            ))}
            {activeGroup.items.length === 0 && <div className="text-gray-500 p-4 text-center">{t('market.emptyWatchlist')}</div>}
          </div>
        </>
      )}
    </div>
  );
}
