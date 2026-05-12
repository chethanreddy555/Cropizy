import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, where, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';

export default function Payouts() {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [selected, setSelected] = useState([]);
  const [processing, setProcessing] = useState(false);

  const fmt = (n) => `₹${(n || 0).toLocaleString()}`;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let q = query(collection(db, 'payouts'), orderBy('createdAt', 'desc'));
        if (statusFilter) q = query(collection(db, 'payouts'), where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        setPayouts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
        setSelected([]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [statusFilter]);

  const handleBatchPay = async () => {
    if (selected.length === 0) { alert('Select payouts to process'); return; }
    if (!confirm(`Mark ${selected.length} payout(s) as paid?`)) return;
    setProcessing(true);
    try {
      const batch = writeBatch(db);
      selected.forEach(id => {
        batch.update(doc(db, 'payouts', id), { status: 'paid', paidAt: new Date() });
      });
      await batch.commit();
      setPayouts(prev => prev.map(p => selected.includes(p.id) ? { ...p, status: 'paid' } : p));
      setSelected([]);
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  };

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const filteredPayouts = payouts;
  const totalSelected = payouts.filter(p => selected.includes(p.id)).reduce((s, p) => s + (p.amount || 0), 0);

  const columns = [
    { key: 'id', label: '', render: (id, row) => (
      row.status === 'pending' ? (
        <input type="checkbox" checked={selected.includes(id)} onChange={() => toggleSelect(id)} className="accent-primary" />
      ) : null
    )},
    { key: 'userName', label: 'Seller', render: (v, row) => (
      <div>
        <p className="font-medium text-gray-900">{v || '—'}</p>
        <p className="text-xs text-gray-400">{row.userPhone}</p>
      </div>
    )},
    { key: 'amount', label: 'Amount', sortable: true, render: (v) => <span className="font-bold text-green-700">{fmt(v)}</span> },
    { key: 'bankAccount', label: 'Bank Account', render: (v) => v || '—' },
    { key: 'ifsc', label: 'IFSC', render: (v) => v || '—' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
    { key: 'createdAt', label: 'Requested', render: (v) => v?.toDate?.()?.toLocaleDateString('en-IN') || '—' },
    { key: 'paidAt', label: 'Paid On', render: (v) => v?.toDate?.()?.toLocaleDateString('en-IN') || '—' },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payouts</h1>
          {selected.length > 0 && (
            <p className="text-sm text-gray-500 mt-0.5">
              {selected.length} selected · Total: <span className="font-semibold text-green-700">{fmt(totalSelected)}</span>
            </p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <select
            className="border border-gray-200 rounded-lg px-4 py-2 text-sm"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="">All</option>
          </select>
          {selected.length > 0 && (
            <button
              className="bg-green-600 text-white font-semibold px-4 py-2 rounded-lg text-sm hover:opacity-90 disabled:opacity-60"
              onClick={handleBatchPay}
              disabled={processing}
            >
              {processing ? 'Processing...' : `Pay ${selected.length} Payout(s)`}
            </button>
          )}
        </div>
      </div>

      <DataTable columns={columns} data={filteredPayouts} loading={loading} emptyMessage="No payouts" />
    </div>
  );
}
