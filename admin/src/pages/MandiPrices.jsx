import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, doc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';

const CROPS = ['Wheat', 'Rice', 'Maize', 'Soybean', 'Cotton', 'Sugarcane', 'Tomato', 'Onion', 'Potato', 'Chana', 'Mustard', 'Groundnut'];
const MARKETS = ['Indore', 'Nagpur', 'Jaipur', 'Amritsar', 'Hyderabad', 'Bhopal', 'Lucknow', 'Patna', 'Ahmedabad', 'Chennai'];

export default function MandiPrices() {
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Form state
  const [crop, setCrop] = useState('Wheat');
  const [market, setMarket] = useState('Indore');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('quintal');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'mandiPrices'), orderBy('updatedAt', 'desc'));
        const snap = await getDocs(q);
        setPrices(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!price || isNaN(parseFloat(price))) { alert('Enter valid price'); return; }
    setSaving(true);
    try {
      const id = `${crop.toLowerCase().replace(/ /g, '_')}_${market.toLowerCase().replace(/ /g, '_')}`;
      const existing = prices.find(p => p.id === id);
      const data = {
        crop, market, unit,
        price: parseFloat(price),
        change: existing ? parseFloat(price) - existing.price : 0,
        updatedAt: Timestamp.now(),
      };
      await setDoc(doc(db, 'mandiPrices', id), data, { merge: true });
      setPrices(prev => {
        const idx = prev.findIndex(p => p.id === id);
        const newEntry = { id, ...data };
        return idx >= 0 ? prev.map((p, i) => i === idx ? newEntry : p) : [newEntry, ...prev];
      });
      setPrice('');
      setAdding(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'crop', label: 'Crop', sortable: true, render: (v) => <span className="font-semibold text-gray-900">{v}</span> },
    { key: 'market', label: 'Market', sortable: true },
    { key: 'price', label: 'Price', sortable: true, render: (v, row) => (
      <span className="font-bold text-green-700">₹{v?.toLocaleString()}/{row.unit}</span>
    )},
    { key: 'change', label: 'Change', render: (v) => (
      <span className={`font-semibold text-sm ${v >= 0 ? 'text-green-600' : 'text-red-500'}`}>
        {v >= 0 ? '▲' : '▼'} {Math.abs(v || 0).toFixed(0)}
      </span>
    )},
    { key: 'updatedAt', label: 'Updated', render: (v) => v?.toDate?.()?.toLocaleDateString('en-IN') || '—' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mandi Prices</h1>
        <button
          className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:opacity-90"
          onClick={() => setAdding(v => !v)}
        >
          {adding ? 'Cancel' : '+ Add / Update Price'}
        </button>
      </div>

      {adding && (
        <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Crop</label>
            <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={crop} onChange={e => setCrop(e.target.value)}>
              {CROPS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Market</label>
            <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={market} onChange={e => setMarket(e.target.value)}>
              {MARKETS.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Price (₹)</label>
            <input
              type="number"
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-28"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="2500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Per</label>
            <select className="border border-gray-200 rounded-lg px-3 py-2 text-sm" value={unit} onChange={e => setUnit(e.target.value)}>
              <option value="quintal">Quintal</option>
              <option value="kg">Kg</option>
              <option value="ton">Ton</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-primary text-white font-semibold px-5 py-2 rounded-lg hover:opacity-90 disabled:opacity-60 text-sm"
          >
            {saving ? 'Saving...' : 'Save Price'}
          </button>
        </form>
      )}

      <DataTable columns={columns} data={prices} loading={loading} emptyMessage="No mandi prices yet" />
    </div>
  );
}
