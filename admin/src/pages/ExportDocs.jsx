import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';

export default function ExportDocs() {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [actionId, setActionId] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'exportDocs'), orderBy('createdAt', 'desc'));
        const snap = await getDocs(q);
        setDocs(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleAction = async (id, action) => {
    setActionId(id);
    try {
      await updateDoc(doc(db, 'exportDocs', id), {
        status: action,
        reviewedAt: new Date(),
      });
      setDocs(prev => prev.map(d => d.id === id ? { ...d, status: action } : d));
    } catch (err) {
      alert(err.message);
    } finally {
      setActionId('');
    }
  };

  const filtered = statusFilter ? docs.filter(d => d.status === statusFilter) : docs;

  const columns = [
    { key: 'docType', label: 'Document Type', render: (v) => <span className="font-medium text-gray-900">{v || '—'}</span> },
    { key: 'userName', label: 'Applicant' },
    { key: 'orderId', label: 'Order', render: (v) => v ? <span className="font-mono text-xs">#{v?.slice(-6).toUpperCase()}</span> : '—' },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
    { key: 'createdAt', label: 'Requested', render: (v) => v?.toDate?.()?.toLocaleDateString('en-IN') || '—' },
    { key: 'id', label: 'Actions', render: (id, row) => (
      row.status === 'pending' ? (
        <div className="flex gap-2">
          <button
            disabled={actionId === id}
            className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:opacity-80 disabled:opacity-40"
            onClick={() => handleAction(id, 'approved')}
          >Approve</button>
          <button
            disabled={actionId === id}
            className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:opacity-80 disabled:opacity-40"
            onClick={() => handleAction(id, 'rejected')}
          >Reject</button>
        </div>
      ) : <span className="text-xs text-gray-400 capitalize">{row.status}</span>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Export Documents</h1>
        <select
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} loading={loading} emptyMessage="No export document requests" />
    </div>
  );
}
