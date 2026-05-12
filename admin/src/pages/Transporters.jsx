import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, where, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';

const VEHICLE_LABELS = {
  mini_truck: '🚐 Mini Truck',
  pickup: '🛻 Pickup',
  tractor_trolley: '🚜 Tractor Trolley',
  large_truck: '🚛 Large Truck',
  tempo: '🚌 Tempo',
};

export default function Transporters() {
  const [transporters, setTransporters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifiedFilter, setVerifiedFilter] = useState('');
  const [actionId, setActionId] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let q = query(
          collection(db, 'users'),
          where('userType', '==', 'transporter'),
          orderBy('createdAt', 'desc'),
        );
        const snap = await getDocs(q);
        setTransporters(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleVerify = async (id) => {
    setActionId(id);
    try {
      await updateDoc(doc(db, 'users', id), { transporterVerified: true, kycVerified: true });
      setTransporters(prev => prev.map(t => t.id === id ? { ...t, transporterVerified: true } : t));
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId('');
    }
  };

  const filtered = verifiedFilter === 'verified'
    ? transporters.filter(t => t.transporterVerified)
    : verifiedFilter === 'unverified'
      ? transporters.filter(t => !t.transporterVerified)
      : transporters;

  const columns = [
    { key: 'name', label: 'Name', sortable: true, render: (v, row) => (
      <div>
        <p className="font-medium text-gray-900">{v || '—'}</p>
        <p className="text-xs text-gray-400">{row.phone}</p>
      </div>
    )},
    { key: 'state', label: 'State', sortable: true },
    { key: 'vehicleType', label: 'Vehicle', render: (v) => VEHICLE_LABELS[v] || v || '—' },
    { key: 'vehicleNumber', label: 'Vehicle No.', render: (v) => <span className="font-mono text-xs">{v || '—'}</span> },
    { key: 'transporterVerified', label: 'Verified', render: (v) => (
      <span className={`text-xs font-semibold ${v ? 'text-green-600' : 'text-yellow-600'}`}>
        {v ? '✅ Yes' : '⏳ Pending'}
      </span>
    )},
    { key: 'rating', label: 'Rating', render: (v) => (
      v ? <span>⭐ {v.average?.toFixed(1)} ({v.count})</span> : '—'
    )},
    { key: 'id', label: 'Actions', render: (id, row) => (
      !row.transporterVerified ? (
        <button
          disabled={actionId === id}
          className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:opacity-80 disabled:opacity-40"
          onClick={() => handleVerify(id)}
        >Verify</button>
      ) : <span className="text-xs text-green-600 font-medium">Verified ✓</span>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Transporters</h1>
        <div className="flex items-center gap-3">
          <select
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm"
            value={verifiedFilter}
            onChange={e => setVerifiedFilter(e.target.value)}
          >
            <option value="">All</option>
            <option value="verified">Verified</option>
            <option value="unverified">Pending Verification</option>
          </select>
        </div>
      </div>

      <DataTable columns={columns} data={filtered} loading={loading} emptyMessage="No transporters registered" />
    </div>
  );
}
