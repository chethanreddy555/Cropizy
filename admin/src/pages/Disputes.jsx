import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';

export default function Disputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [resolution, setResolution] = useState('');
  const [refundAmount, setRefundAmount] = useState('');
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'disputes'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        setDisputes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleResolve = async (status) => {
    if (!selected) return;
    setResolving(true);
    try {
      await updateDoc(doc(db, 'disputes', selected.id), {
        status,
        resolution: resolution.trim(),
        refundAmount: refundAmount ? parseFloat(refundAmount) : null,
        resolvedAt: new Date(),
      });
      setDisputes(prev => prev.map(d =>
        d.id === selected.id ? { ...d, status, resolution: resolution.trim() } : d
      ));
      setSelected(null);
      setResolution('');
      setRefundAmount('');
    } catch (err) {
      alert(err.message);
    } finally {
      setResolving(false);
    }
  };

  const columns = [
    { key: 'caseId', label: 'Case ID', render: (v) => <span className="font-mono text-xs font-semibold text-gray-700">{v}</span> },
    { key: 'reason', label: 'Reason', render: (v) => <span className="max-w-[180px] truncate block">{v}</span> },
    { key: 'orderId', label: 'Order', render: (v) => <span className="font-mono text-xs">#{v?.slice(-6).toUpperCase()}</span> },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
    { key: 'createdAt', label: 'Raised', render: (v) => v?.toDate?.()?.toLocaleDateString('en-IN') || '—' },
    { key: 'id', label: 'Action', render: (id, row) => (
      row.status === 'open' || row.status === 'escalated' ? (
        <button
          className="text-xs bg-primary text-white px-3 py-1 rounded hover:opacity-80"
          onClick={() => setSelected(row)}
        >Resolve</button>
      ) : <span className="text-xs text-gray-400">Done</span>
    )},
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Disputes</h1>

      <DataTable columns={columns} data={disputes} loading={loading} emptyMessage="No disputes" />

      {/* Resolve modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-2">Resolve Dispute</h2>
            <p className="text-sm text-gray-500 mb-1"><span className="font-medium">Case:</span> {selected.caseId}</p>
            <p className="text-sm text-gray-500 mb-4"><span className="font-medium">Reason:</span> {selected.reason}</p>
            {selected.description && (
              <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3 mb-4">{selected.description}</p>
            )}

            <div className="mb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">Resolution Note</label>
              <textarea
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm h-24 focus:outline-none focus:border-primary resize-none"
                value={resolution}
                onChange={e => setResolution(e.target.value)}
                placeholder="Explain the resolution to both parties..."
              />
            </div>

            <div className="mb-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">Refund Amount (₹) — optional</label>
              <input
                type="number"
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                value={refundAmount}
                onChange={e => setRefundAmount(e.target.value)}
                placeholder="0"
              />
            </div>

            <div className="flex gap-3">
              <button
                className="flex-1 bg-green-600 text-white font-semibold py-2.5 rounded-lg hover:opacity-90 disabled:opacity-60 text-sm"
                disabled={resolving || !resolution.trim()}
                onClick={() => handleResolve('resolved')}
              >
                {resolving ? 'Saving...' : '✅ Resolve'}
              </button>
              <button
                className="flex-1 bg-orange-500 text-white font-semibold py-2.5 rounded-lg hover:opacity-90 disabled:opacity-60 text-sm"
                disabled={resolving}
                onClick={() => handleResolve('escalated')}
              >Escalate</button>
              <button
                className="px-4 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 text-sm"
                onClick={() => setSelected(null)}
              >Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
