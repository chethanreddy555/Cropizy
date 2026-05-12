import { useState, useEffect } from 'react';
import {
  collection, getDocs, query, orderBy, limit, doc, updateDoc, where,
} from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';

const PAGE_SIZE = 30;

export default function Listings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sectionFilter, setSectionFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        let q = query(collection(db, 'listings'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
        if (sectionFilter) q = query(collection(db, 'listings'), where('section', '==', sectionFilter), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
        if (statusFilter) q = query(collection(db, 'listings'), where('status', '==', statusFilter), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
        const snap = await getDocs(q);
        setListings(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sectionFilter, statusFilter]);

  const handleToggle = async (id, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    await updateDoc(doc(db, 'listings', id), { status: newStatus });
    setListings(prev => prev.map(l => l.id === id ? { ...l, status: newStatus } : l));
  };

  const handleRemove = async (id) => {
    if (!confirm('Remove this listing?')) return;
    await updateDoc(doc(db, 'listings', id), { status: 'removed' });
    setListings(prev => prev.filter(l => l.id !== id));
  };

  const fmt = (n) => n >= 1000 ? `₹${(n / 1000).toFixed(1)}K` : `₹${n}`;

  const filtered = listings.filter(l =>
    !search ||
    l.title?.toLowerCase().includes(search.toLowerCase()) ||
    l.sellerName?.toLowerCase().includes(search.toLowerCase()) ||
    l.category?.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: 'title', label: 'Title', sortable: true, render: (v, row) => (
      <div>
        <p className="font-medium text-gray-900 max-w-[200px] truncate">{v}</p>
        <p className="text-xs text-gray-400">{row.category} · {row.section}</p>
      </div>
    )},
    { key: 'pricePerUnit', label: 'Price', sortable: true, render: (v, row) => `${fmt(v)}/${row.unit}` },
    { key: 'availableQty', label: 'Stock', sortable: true, render: (v, row) => `${v} ${row.unit}` },
    { key: 'sellerName', label: 'Seller' },
    { key: 'state', label: 'State' },
    { key: 'viewCount', label: 'Views', sortable: true, render: (v) => v || 0 },
    { key: 'status', label: 'Status', render: (v) => <Badge status={v} /> },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <div className="flex gap-2">
        <button
          className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:opacity-80"
          onClick={() => handleToggle(id, row.status)}
        >
          {row.status === 'active' ? 'Pause' : 'Activate'}
        </button>
        <button
          className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded hover:opacity-80"
          onClick={() => handleRemove(id)}
        >Remove</button>
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Listings</h1>
        <span className="text-sm text-gray-500">{filtered.length} listings</span>
      </div>

      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm flex-1 min-w-[200px] focus:outline-none focus:border-primary"
          placeholder="Search by title, seller, category..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select className="border border-gray-200 rounded-lg px-4 py-2 text-sm" value={sectionFilter} onChange={e => setSectionFilter(e.target.value)}>
          <option value="">All Sections</option>
          <option value="crops">Crops</option>
          <option value="livestock">Livestock</option>
          <option value="organic">Organic</option>
          <option value="vendor">Vendor</option>
        </select>
        <select className="border border-gray-200 rounded-lg px-4 py-2 text-sm" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="sold">Sold</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} loading={loading} emptyMessage="No listings found" />
    </div>
  );
}
