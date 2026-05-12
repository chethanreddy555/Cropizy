import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, limit, where } from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50));
        if (statusFilter) q = query(collection(db, 'orders'), where('status', '==', statusFilter), orderBy('createdAt', 'desc'), limit(50));
        const snap = await getDocs(q);
        setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [statusFilter]);

  const fmt = (n) => n >= 1_00_000 ? `₹${(n / 1_00_000).toFixed(1)}L` : `₹${(n || 0).toLocaleString()}`;

  const filtered = orders.filter(o =>
    !search || o.id?.includes(search) ||
    o.listingTitle?.toLowerCase().includes(search.toLowerCase()) ||
    o.sellerName?.toLowerCase().includes(search.toLowerCase()) ||
    o.buyerName?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'id', label: 'Order ID', render: (v) => <span className="font-mono text-xs text-gray-500">#{v?.slice(-6).toUpperCase()}</span> },
    { key: 'listingTitle', label: 'Item', render: (v) => <span className="max-w-[180px] truncate block font-medium text-gray-800">{v || '—'}</span> },
    { key: 'sellerName', label: 'Seller' },
    { key: 'buyerName', label: 'Buyer' },
    { key: 'totalAmount', label: 'Amount', sortable: true, render: (v) => <span className="font-semibold text-green-700">{fmt(v)}</span> },
    { key: 'platformFee', label: 'Fee (2%)', render: (v) => fmt(v) },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
    { key: 'createdAt', label: 'Date', render: (v) => v?.toDate?.()?.toLocaleDateString('en-IN') || '—' },
  ];

  const totalRevenue = filtered.reduce((s, o) => s + (o.platformFee || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500 mt-0.5">Platform fees: <span className="font-semibold text-green-700">{fmt(totalRevenue)}</span></p>
        </div>
        <span className="text-sm text-gray-500">{filtered.length} orders</span>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm flex-1 min-w-[200px] focus:outline-none focus:border-primary"
          placeholder="Search order ID, item, seller, buyer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="border border-gray-200 rounded-lg px-4 py-2 text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="in_transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
          <option value="disputed">Disputed</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} loading={loading} emptyMessage="No orders found" />
    </div>
  );
}
